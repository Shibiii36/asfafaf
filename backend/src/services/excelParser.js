import xlsx from 'xlsx';
import fs from 'fs';
import { insertCompaniesBatch, logWorkerEvent } from '../database/queries.js';

// Non-target industries and keywords to instantly exclude in Stage 1 Fast Filter
const EXCLUDE_KEYWORDS = [
  'restaurant', 'cafe', 'bakery', 'food service', 'salon', 'spa', 'beauty', 'hair', 'retail store',
  'boutique', 'fashion apparel', 'clothing store', 'law firm', 'attorney', 'legal services',
  'dental', 'clinic', 'hospital', 'doctor', 'chiropractor', 'veterinary', 'real estate agent',
  'property management', 'insurance agency', 'mortgage', 'accounting', 'cpa firm', 'tax prep',
  'daycare', 'preschool', 'elementary school', 'gym', 'fitness center', 'personal trainer',
  'dry cleaner', 'laundromat', 'car wash', 'auto repair shop', 'plumbing residential', 'roofing residential',
  'renting and leasing', 'leasing of motor vehicles', 'household goods', 'cleaning of textile',
  'cyber cafe', 'cyber caf', 'construction of buildings', 'wholesale of clothing', 'retail sale not in stores',
  'cafeterias', 'fast-food', 'market stalls', 'food preparation'
];

const TARGET_KEYWORDS = [
  'manufacturing', 'manufacturer', 'industrial', 'automation', 'machinery', 'equipment',
  'robotics', 'iot', 'embedded', 'electronics', 'pcb', 'hardware', 'substation', 'power',
  'energy', 'solar', 'battery', 'water treatment', 'utility', 'logistics', 'warehouse',
  'supply chain', 'forklift', 'material handling', 'chemical', 'steel', 'mining', 'textile mill',
  'cement', 'scada', 'telemetry', 'modbus', '3d print', 'prototyping', 'engineering', 'factory',
  'computer consultancy', 'manufacture of other articles', 'fabrication', 'electrical', 'system integration'
];

/**
 * Parse Excel file in streaming chunks and run Stage 1 Fast Filter
 * Supports Udyam / MSME / Government schemas (Enterprise, Communication Address, NIC Activities JSON)
 */
export async function parseAndIngestExcel(filePath, columnMapping = {}) {
  await logWorkerEvent('INFO', 'Starting Excel Ingestion & Stage 1 Filter', { filePath });

  try {
    const workbook = xlsx.readFile(filePath, { cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rawRows = xlsx.utils.sheet_to_json(worksheet, { defval: '' });

    await logWorkerEvent('INFO', `Read ${rawRows.length} raw rows from Excel sheet "${sheetName}"`);

    const BATCH_SIZE = 1000;
    let processedCount = 0;
    let passedCount = 0;
    let rejectedCount = 0;

    for (let i = 0; i < rawRows.length; i += BATCH_SIZE) {
      const batchRows = rawRows.slice(i, i + BATCH_SIZE);
      const batchCompanies = batchRows.map(row => {
        const { name, address, industry, description, website } = extractRowFields(row, columnMapping);

        // Run Stage 1 Fast Filter
        const filterResult = applyStage1FastFilter({ name, industry, description });

        if (filterResult.pass) {
          passedCount++;
          return {
            company_name: String(name).trim(),
            address: String(address).trim(),
            industry: String(industry).trim(),
            description: String(description).trim(),
            website: String(website).trim(),
            stage: 2, // Proceed to Stage 2: AI Qualification
            priority: 'PENDING',
            recommendation: 'REVIEW'
          };
        } else {
          rejectedCount++;
          return {
            company_name: String(name).trim(),
            address: String(address).trim(),
            industry: String(industry).trim(),
            description: String(description).trim(),
            website: String(website).trim(),
            stage: 1, // Stay at Stage 1 (Filtered out)
            priority: 'LOW',
            recommendation: 'REJECT'
          };
        }
      });

      await insertCompaniesBatch(batchCompanies);
      processedCount += batchCompanies.length;
    }

    await logWorkerEvent('INFO', `Excel processing complete. Total: ${processedCount}, Passed Stage 1: ${passedCount}, Rejected: ${rejectedCount}`);

    // Clean up temporary uploaded file if desired
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (e) { /* ignore */ }
    }

    return { total: processedCount, passed: passedCount, rejected: rejectedCount };
  } catch (error) {
    await logWorkerEvent('ERROR', 'Excel parsing failed', error.message);
    throw error;
  }
}

/**
 * Robust Field Extractor handling Udyam/MSME NIC schemas with fuzzy column matching
 */
function extractRowFields(row, columnMapping) {
  // 1. Company / Enterprise Name (Fuzzy search across all headers)
  let name = findValueByKeywords(row, [
    columnMapping.company_name, 'Enterprise Name', 'Enterprise', 'Enterprise_Name', 'Company Name', 
    'Company', 'Firm Name', 'Unit Name', 'Applicant Name', 'Name', 'Firm', 'Unit'
  ]) || 'Unknown Enterprise';
  
  // 2. Address (Communication Address / District / State / Pincode)
  let address = findValueByKeywords(row, [
    columnMapping.address, 'Communication Address', 'Communication_Address', 'Communication', 
    'Address', 'Location', 'Registered Office'
  ]) || '';
  if (!address && (row['District'] || row['State'] || row['Pincode'])) {
    address = [row['District'], row['State'], row['Pincode']].filter(Boolean).join(', ');
  }

  // 3. Industry and Description from Activities / NIC codes
  let industry = findValueByKeywords(row, [columnMapping.industry, 'Industry', 'Sector', 'Category']) || '';
  let description = findValueByKeywords(row, [columnMapping.description, 'Description', 'About', 'Overview', 'Details']) || '';
  
  // Handle Udyam / MSME NIC 'Activities' JSON column
  const activitiesRaw = findValueByKeywords(row, ['Activities', 'Activity', 'NIC Activities', 'NIC Code', 'NIC']);
  if (activitiesRaw) {
    let activitiesText = String(activitiesRaw).trim();
    if (activitiesText.startsWith('[') || activitiesText.startsWith('{')) {
      try {
        const parsed = JSON.parse(activitiesText);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const descriptions = arr.map(item => item.Description || item.description || item.NIC5DigitId || '').filter(Boolean);
        if (descriptions.length > 0) {
          if (!description) description = descriptions.join('; ');
          if (!industry) industry = descriptions[0].length > 40 ? `${descriptions[0].slice(0, 40)}...` : descriptions[0];
        }
      } catch {
        if (!description) description = activitiesText;
      }
    } else {
      if (!description) description = activitiesText;
    }
  }

  if (!industry) industry = 'General Industrial / Commercial';
  if (!description) description = `${industry} operations located in ${address || 'India'}.`;

  // 4. Website
  let website = findValueByKeywords(row, [columnMapping.website, 'Website', 'URL', 'Web', 'Email']) || '';

  return { name, address, industry, description, website };
}

/**
 * Fuzzy keyword finder across all object keys (handles trailing spaces, casing, underscores)
 */
function findValueByKeywords(row, keywords) {
  const keys = Object.keys(row);
  for (const kw of keywords) {
    if (!kw) continue;
    if (row[kw] !== undefined && row[kw] !== '' && row[kw] !== null) return row[kw];
  }
  for (const kw of keywords) {
    if (!kw) continue;
    const normalizedKw = String(kw).toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!normalizedKw) continue;
    for (const key of keys) {
      const normalizedKey = key.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normalizedKey === normalizedKw || normalizedKey.includes(normalizedKw)) {
        const val = row[key];
        if (val !== undefined && val !== '' && val !== null) {
          return val;
        }
      }
    }
  }
  return null;
}

/**
 * Stage 1 Fast Filter Heuristics
 */
function applyStage1FastFilter({ name = '', industry = '', description = '' }) {
  const combinedText = `${name} ${industry} ${description}`.toLowerCase();

  // If description matches non-technical B2C keywords, instantly reject
  const isExcluded = EXCLUDE_KEYWORDS.some(kw => combinedText.includes(kw));
  if (isExcluded) {
    return { pass: false, reason: 'Excluded by non-technical B2C keyword match' };
  }

  const isTarget = TARGET_KEYWORDS.some(kw => combinedText.includes(kw));
  if (isTarget) {
    return { pass: true, reason: 'Matched high-potential industrial/technical keyword' };
  }

  // Default: if not explicitly excluded, pass to Stage 2 AI for deeper analysis
  return { pass: true, reason: 'No obvious exclusions, passing to Stage 2 AI Qualification' };
}
