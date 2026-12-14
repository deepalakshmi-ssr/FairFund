const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
  } catch (error) {
    throw new Error(
      'Unable to connect to the server. Please check whether the backend is running.'
    );
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      payload.message || `Request failed with status ${response.status}.`
    );
  }

  return payload.data ?? payload;
}

export const api = {
  getCampaigns: () => request('/campaigns'),

  getCampaign: (id) =>
    request(`/campaigns/${encodeURIComponent(id)}`),

  createCampaign: (data) =>
    request('/campaigns', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  getTransactions: () => request('/transactions'),

  donateDemo: (data) =>
    request('/transactions/demo', {
      method: 'POST',
      body: JSON.stringify(data)
    })
};