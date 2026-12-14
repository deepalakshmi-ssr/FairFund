const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || 'Request failed. Please try again.');
  return payload.data ?? payload;
}

export const api = {
  getCampaigns: () => request('/campaigns'),
  getCampaign: (id) => request(`/campaigns/${encodeURIComponent(id)}`),
  createCampaign: (data) => request('/campaigns', { method: 'POST', body: JSON.stringify(data) }),
  getTransactions: () => request('/transactions'),
  donateDemo: (data) => request('/transactions/demo', { method: 'POST', body: JSON.stringify(data) })
};
