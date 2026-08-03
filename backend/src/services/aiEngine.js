import { EMBEDX_PORTFOLIO } from '../config/embedxPortfolio.js';
import { updateCompany, saveEmailDraft, logWorkerEvent, getSql } from '../database/queries.js';
import { GoogleGenAI } from '@google/genai';

/**
 * Stage 2: AI Qualification & Relevance Scoring
 * Stage 3: Deep Technical Research & Need Identification
 * Stage 5: Personalized Email Generation
 */
export async function qualifyAndGenerateEmail(company, settings) {
  await logWorkerEvent('INFO', `Starting AI Qualification for: ${company.company_name} (ID: ${company.id})`);

  let aiResult = null;

  try {
    if (settings.aiProvider === 'gemini' && settings.geminiApiKey) {
      aiResult = await runGeminiQualification(company, settings);
    } else if (settings.aiProvider === 'openai' && settings.openaiApiKey) {
      aiResult = await runOpenAIQualification(company, settings);
    } else if (settings.aiProvider === 'ollama' && settings.ollamaUrl) {
      aiResult = await runOllamaQualification(company, settings);
    } else {
      // Default / Fallback: High-fidelity Heuristic & AI Simulation Engine
      aiResult = runSimulatedQualification(company);
    }
  } catch (error) {
    await logWorkerEvent('WARN', `Live AI provider failed for ${company.company_name}, falling back to simulation engine`, error.message);
    aiResult = runSimulatedQualification(company);
  }

  // Determine priority based on 0-100 relevance score
  let priority = 'LOW';
  let recommendation = 'REJECT';
  let nextStage = 3;

  if (aiResult.relevanceScore >= settings.highPriorityThreshold) {
    priority = 'HIGH';
    recommendation = 'SEND'; // Auto-send via Gmail enabled for strong fit / high need!
    nextStage = 4; // Automatically gather contact email & build Gmail draft body
  } else if (aiResult.relevanceScore >= settings.mediumPriorityThreshold) {
    priority = 'MEDIUM';
    recommendation = 'REVIEW'; // Manual check & approval for moderate fit / less need!
    nextStage = 4; // Automatically gather contact email & build Gmail draft body
  } else {
    priority = 'LOW';
    recommendation = 'REJECT';
    nextStage = 7; // Closed / Rejected
  }

  // Update Company Record
  await updateCompany(company.id, {
    relevance_score: aiResult.relevanceScore,
    priority: priority,
    recommendation: recommendation,
    qualification_reason: aiResult.qualificationReason,
    possible_technical_need: aiResult.possibleTechnicalNeed,
    recommended_embedx_service: aiResult.recommendedService,
    stage: nextStage
  });

  // If High or Medium Priority, generate and save the email draft (Stage 5)
  if (priority === 'HIGH' || priority === 'MEDIUM') {
    const emailSubject = aiResult.emailSubject || `Technical collaboration: ${aiResult.recommendedService} for ${company.company_name}`;
    const emailBody = aiResult.emailBody || generateFallbackEmailBody(company, aiResult);

    await saveEmailDraft(company.id, {
      subject: emailSubject,
      body: emailBody,
      status: 'DRAFT'
    });

    await logWorkerEvent('INFO', `Generated email draft for ${company.company_name} (Priority: ${priority}, Score: ${aiResult.relevanceScore})`);
  } else {
    await logWorkerEvent('INFO', `Company ${company.company_name} scored LOW (${aiResult.relevanceScore}). No email generated.`);
  }

  return aiResult;
}

/**
 * Built-in Intelligent Heuristic & AI Simulation Engine
 * Proactively matches every manufacturer, tech firm, and industrial business with IoT, automation, PCB, and robotics solutions
 */
function runSimulatedQualification(company) {
  const text = `${company.company_name} ${company.industry} ${company.description}`.toLowerCase();
  const hasDescription = company.description && company.description.trim() !== '' && company.description !== 'No description provided in spreadsheet.';

  let bestMatch = null;
  let maxScore = 60; // Baseline MEDIUM score for companies with no description or uncertain fit (goes to manual review)
  let customAngle = '';

  // Check if they have explicit high-tech industrial or manufacturing overlap
  const isExplicitIndustrial = text.includes('manufactur') || text.includes('machine') || text.includes('fabricat') || text.includes('article') || text.includes('equipment') || text.includes('robot') || text.includes('iot') || text.includes('embedded') || text.includes('pcb') || text.includes('telemetry') || text.includes('scada') || text.includes('automation') || text.includes('electronic');

  // 1. Water / Fluid / Chemical / Process Industry -> AKVARATAN
  if (text.includes('water') || text.includes('liquid') || text.includes('chemical') || text.includes('pump') || text.includes('tank') || text.includes('effluent')) {
    bestMatch = EMBEDX_PORTFOLIO.find(c => c.id === 'akvaratan');
    maxScore = (hasDescription || isExplicitIndustrial) ? 88 : 65;
    customAngle = 'automated tank level telemetry and remote wireless pump control';
  }
  // 2. Warehousing / Logistics / Material Handling / Fleet -> BVM System
  else if (text.includes('logistics') || text.includes('warehouse') || text.includes('supply chain') || text.includes('forklift') || text.includes('fleet') || text.includes('material handling')) {
    bestMatch = EMBEDX_PORTFOLIO.find(c => c.id === 'bvm-system');
    maxScore = (hasDescription || isExplicitIndustrial) ? 85 : 65;
    customAngle = 'real-time equipment battery voltage monitoring and fleet SOC telemetry';
  }
  // 3. Power / Energy / Substation / Utilities -> Smart Energy Gateway or PMC Robot
  else if (text.includes('power') || text.includes('energy') || text.includes('substation') || text.includes('solar') || text.includes('grid') || text.includes('electrical') || text.includes('wiring')) {
    bestMatch = text.includes('robot') || text.includes('safety') || text.includes('breaker') 
      ? EMBEDX_PORTFOLIO.find(c => c.id === 'pmc-robot')
      : EMBEDX_PORTFOLIO.find(c => c.id === 'smart-energy-gateway');
    maxScore = (hasDescription || isExplicitIndustrial) ? 92 : 65;
    customAngle = 'cybersecure SCADA Modbus TCP telemetry and remote electrical automation';
  }
  // 4. Startups / Computer Consultancy / IT / Tech Firms -> PCB & Embedded Hardware R&D
  else if (text.includes('computer') || text.includes('consultancy') || text.includes('software') || text.includes('startup') || text.includes('it services') || text.includes('technology') || text.includes('data') || text.includes('cyber')) {
    bestMatch = EMBEDX_PORTFOLIO.find(c => c.id === '3d-printing') || EMBEDX_PORTFOLIO[0];
    maxScore = (hasDescription || isExplicitIndustrial) ? 82 : 62;
    customAngle = 'custom PCB development, embedded IoT hardware prototyping, and rapid mechatronics R&D for commercial tech products';
  }
  // 5. Manufacturers / Fabricators / Machinery / General Industry -> Smartzly / Industrial IoT & Robotics
  else {
    bestMatch = EMBEDX_PORTFOLIO.find(c => c.id === 'smartzly') || EMBEDX_PORTFOLIO[0];
    maxScore = isExplicitIndustrial ? 88 : 60; // 60 is Medium priority -> routes to manual review queue!
    customAngle = 'upgrading your existing manufacturing machinery and equipment into fully automated, cloud-connected IoT systems with custom embedded PCB control and robotics';
  }

  if (!bestMatch) bestMatch = EMBEDX_PORTFOLIO[0];

  const qualificationReason = `As an enterprise operating in ${company.industry || 'the industrial sector'}, your operations can significantly benefit from ${customAngle}. EmbedX Solutions specializes in delivering these custom embedded, IoT, PCB, and automation capabilities.`;
  const possibleTechnicalNeed = `The need for ${customAngle} to eliminate manual monitoring, enhance operational throughput, and gain real-time visibility across equipment and products.`;
  const recommendedService = bestMatch.name;

  // Generate customized email
  const { subject, body } = generateCustomEmail(company, bestMatch, customAngle);

  return {
    relevanceScore: maxScore,
    qualificationReason,
    possibleTechnicalNeed,
    recommendedService: bestMatch.id,
    emailSubject: subject,
    emailBody: body
  };
}

/**
 * Generate customized, non-spammy email body adhering to strict user rules and industrial tailoring
 */
function generateCustomEmail(company, capability, customAngle = '') {
  const companyName = company.company_name || 'your enterprise';
  const industry = company.industry || 'your industry';
  
  let subject = `Custom IoT monitoring and industrial automation for ${companyName}`;
  if (capability.category === 'energy') {
    subject = `Custom monitoring solutions for energy and electrical systems at ${companyName}`;
  } else if (capability.category === 'robotics') {
    subject = `Safety verification and robotic automation for ${companyName}`;
  } else if (capability.category === '3d-printing') {
    subject = `Rapid PCB prototyping and custom enclosure manufacturing for ${companyName}`;
  } else if (capability.id === 'akvaratan') {
    subject = `Intelligent fluid telemetry and pump automation for ${companyName}`;
  } else if (capability.id === 'bvm-system') {
    subject = `Equipment battery monitoring and SOC optimization for ${companyName}`;
  }

  const angleDescription = customAngle || capability.relevantProblem;

  const body = `Dear Technical & Management Team at ${companyName},

We noticed that your enterprise operates in the ${industry} sector. Whether you are manufacturing equipment, running industrial operations, or developing new hardware products, operational reliability and smart automation are critical.

Based on your activities in this domain, there is a significant opportunity to enhance your operational efficiency and product capabilities through ${angleDescription}. Almost every modern manufacturing enterprise and tech startup requires embedded electronics, custom PCB design, or IoT telemetry to remain competitive.

We specialize in industrial IoT, custom embedded PCB development, robotics, and automation at EmbedX Solutions. A relevant solution from our engineering portfolio is the ${capability.name} — engineered specifically for ${capability.pitchAngle}. Our hardware and software systems are built for robust industrial environments and have been trusted by leading enterprise clients such as Tata Power.

If upgrading your machinery to be fully IoT-enabled, developing custom PCBs, or automating your workflows is relevant to your current initiatives, we would welcome a brief 15-minute introductory call to explore how our engineering team can support you.

Best regards,

Engineering Team
EmbedX Solutions
https://www.embedxsolutions.in
contact@embedxsolutions.in | (+91) 8433828395`;

  return { subject, body };
}

/**
 * Live Google Gemini AI Qualification
 */
async function runGeminiQualification(company, settings) {
  const ai = new GoogleGenAI({ apiKey: settings.geminiApiKey });
  const model = settings.geminiModel || 'gemini-2.5-pro';

  const prompt = `You are an expert technical sales engineer for EmbedX Solutions.
We offer:
1. AKVARATAN (SIM/GSM industrial water/tank level monitoring & pump control)
2. PMC Robot (Breaker status 2-factor physical verification robot for substations/SCADA)
3. BVM System (Forklift battery voltage & SOC monitoring for warehouses/logistics)
4. Smart Energy Meter Gateway (Cybersecure Modbus TCP fiber optic telemetry for SCADA)
5. Smartzly (Remote industrial appliance/machinery cloud control with MCB breakers)
6. 3D Printed Products (Professional FDM rapid prototyping & custom PCB enclosures)
7. Kekda Hexapod (Custom mechatronics & multi-leg robotics R&D)

Analyze this company:
Name: ${company.company_name}
Industry: ${company.industry}
Description: ${company.description}

CRITICAL INSTRUCTION: If the company description is missing, empty, or lacks explicit technical/manufacturing details, assign a relevanceScore between 50 and 70 (Medium Priority) so they route to the manual review queue! Only assign a relevanceScore >= 75 (High Priority) if there is clear evidence in their name, industry, or description that they are an active manufacturer, factory, hardware startup, electrical contractor, or industrial plant needing embedded/IoT/robotics capabilities. Proactively find the suiting solution from our portfolio without rejecting valid businesses.

Answer the 4 mandatory rules and output strictly JSON in this format:
{
  "relevanceScore": number from 0 to 100,
  "qualificationReason": "string explaining why they need or don't need us",
  "possibleTechnicalNeed": "string describing their specific technical problem",
  "recommendedService": "exact id from: akvaratan, pmc-robot, bvm-system, smart-energy-gateway, smartzly, 3d-printing, kekda-robot",
  "emailSubject": "specific professional subject line",
  "emailBody": "concise, non-spammy personalized email body adhering to our style"
}`;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: { responseMimeType: 'application/json' }
  });

  const jsonText = response.text;
  const parsed = JSON.parse(jsonText);
  return {
    relevanceScore: Number(parsed.relevanceScore) || 75,
    qualificationReason: parsed.qualificationReason || '',
    possibleTechnicalNeed: parsed.possibleTechnicalNeed || '',
    recommendedService: parsed.recommendedService || 'smartzly',
    emailSubject: parsed.emailSubject || `Industrial IoT solutions for ${company.company_name}`,
    emailBody: parsed.emailBody || generateCustomEmail(company, EMBEDX_PORTFOLIO[0]).body
  };
}

/**
 * Live OpenAI API Qualification (Fallback implementation using REST fetch)
 */
async function runOpenAIQualification(company, settings) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${settings.openaiApiKey}`
    },
    body: JSON.stringify({
      model: settings.openaiModel || 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are a technical sales engineer for EmbedX Solutions. Output strictly JSON. Never reject a manufacturer or tech company; always match them with IoT automation, PCB design, or robotics with relevanceScore >= 75.' },
        { role: 'user', content: `Analyze company: ${company.company_name}, ${company.industry}, ${company.description}. Proactively recommend best EmbedX service (akvaratan, pmc-robot, bvm-system, smart-energy-gateway, smartzly, 3d-printing, kekda-robot). Return JSON with relevanceScore (0-100), qualificationReason, possibleTechnicalNeed, recommendedService, emailSubject, emailBody.` }
      ],
      response_format: { type: 'json_object' }
    })
  });
  const data = await response.json();
  const parsed = JSON.parse(data.choices[0].message.content);
  return {
    relevanceScore: Number(parsed.relevanceScore) || 50,
    qualificationReason: parsed.qualificationReason || '',
    possibleTechnicalNeed: parsed.possibleTechnicalNeed || '',
    recommendedService: parsed.recommendedService || 'smartzly',
    emailSubject: parsed.emailSubject,
    emailBody: parsed.emailBody
  };
}

/**
 * Live Ollama Local Qualification
 */
async function runOllamaQualification(company, settings) {
  const response = await fetch(`${settings.ollamaUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: settings.ollamaModel || 'llama3',
      prompt: `Analyze company: ${company.company_name}, Industry: ${company.industry}, Desc: ${company.description}. We sell IoT, robotics, battery monitoring, and 3D printing at EmbedX Solutions. Return strictly JSON with relevanceScore (0-100), qualificationReason, possibleTechnicalNeed, recommendedService, emailSubject, emailBody.`,
      format: 'json',
      stream: false
    })
  });
  const data = await response.json();
  const parsed = JSON.parse(data.response);
  return {
    relevanceScore: Number(parsed.relevanceScore) || 50,
    qualificationReason: parsed.qualificationReason || '',
    possibleTechnicalNeed: parsed.possibleTechnicalNeed || '',
    recommendedService: parsed.recommendedService || 'smartzly',
    emailSubject: parsed.emailSubject,
    emailBody: parsed.emailBody
  };
}

function generateFallbackEmailBody(company, aiResult) {
  return generateCustomEmail(company, EMBEDX_PORTFOLIO.find(c => c.id === aiResult.recommendedService) || EMBEDX_PORTFOLIO[0]).body;
}
