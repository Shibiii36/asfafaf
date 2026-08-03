const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function fetchDashboard() {
  const res = await fetch(`${BASE_URL}/dashboard`);
  return await res.json();
}

export async function fetchCompanies(params = {}) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${BASE_URL}/companies?${query}`);
  return await res.json();
}

export async function fetchCompanyById(id) {
  const res = await fetch(`${BASE_URL}/companies/${id}`);
  return await res.json();
}

export async function uploadExcelFile(file, mapping = {}) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('mapping', JSON.stringify(mapping));

  const res = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    body: formData
  });
  return await res.json();
}

export async function triggerAIQualify(id) {
  const res = await fetch(`${BASE_URL}/companies/${id}/qualify`, { method: 'POST' });
  return await res.json();
}

export async function triggerContactDiscover(id) {
  const res = await fetch(`${BASE_URL}/companies/${id}/discover-contact`, { method: 'POST' });
  return await res.json();
}

export async function updateEmailDraft(companyId, data) {
  const res = await fetch(`${BASE_URL}/emails/${companyId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await res.json();
}

export async function approveEmail(companyId) {
  const res = await fetch(`${BASE_URL}/emails/${companyId}/approve`, {
    method: 'PUT'
  });
  return await res.json();
}

export async function sendEmailNow(companyId) {
  const res = await fetch(`${BASE_URL}/emails/${companyId}/send-now`, {
    method: 'POST'
  });
  return await res.json();
}

export async function simulateReply(companyId, replyType) {
  const res = await fetch(`${BASE_URL}/replies/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ companyId, replyType })
  });
  return await res.json();
}

export async function fetchSettings() {
  const res = await fetch(`${BASE_URL}/settings`);
  return await res.json();
}

export async function updateSettings(data) {
  const res = await fetch(`${BASE_URL}/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await res.json();
}

export async function testGmailSMTP(data) {
  const res = await fetch(`${BASE_URL}/settings/test-smtp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return await res.json();
}

export async function toggleWorker(running) {
  const res = await fetch(`${BASE_URL}/worker/toggle`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ running })
  });
  return await res.json();
}

export async function fetchSuppression() {
  const res = await fetch(`${BASE_URL}/suppression`);
  return await res.json();
}

export async function addSuppression(emailOrDomain, reason) {
  const res = await fetch(`${BASE_URL}/suppression`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrDomain, reason })
  });
  return await res.json();
}
