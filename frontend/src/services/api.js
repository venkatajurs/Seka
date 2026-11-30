const API_BASE = '/api/v1';

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data?.error?.message || `Request failed with status ${res.status}`);
    error.code = data?.error?.code || 'REQUEST_FAILED';
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  // Session operations
  async createSession() {
    const res = await fetch(`${API_BASE}/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    return handleResponse(res);
  },

  async getSession(sessionId) {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}`);
    return handleResponse(res);
  },

  async sendMessage(sessionId, text, inputMethod = 'text') {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, inputMethod }),
    });
    return handleResponse(res);
  },

  async finishSession(sessionId) {
    const res = await fetch(`${API_BASE}/sessions/${sessionId}/finish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    return handleResponse(res);
  },

  // Pending recap operations
  async getPendingRecap(pendingRecapId) {
    const res = await fetch(`${API_BASE}/pending-recaps/${pendingRecapId}`);
    return handleResponse(res);
  },

  async updatePendingRecap(pendingRecapId, updateData) {
    const res = await fetch(`${API_BASE}/pending-recaps/${pendingRecapId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });
    return handleResponse(res);
  },

  async confirmPendingRecap(pendingRecapId) {
    const res = await fetch(`${API_BASE}/pending-recaps/${pendingRecapId}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    return handleResponse(res);
  },

  // Confirmed check-in operations
  async getCheckIns(limit = 20, offset = 0) {
    const res = await fetch(`${API_BASE}/check-ins?limit=${limit}&offset=${offset}`);
    return handleResponse(res);
  },

  async getLatestCheckIn() {
    const res = await fetch(`${API_BASE}/check-ins/latest`);
    return handleResponse(res);
  },

  async getCheckInById(id) {
    const res = await fetch(`${API_BASE}/check-ins/${id}`);
    return handleResponse(res);
  },

  async updateCheckIn(id, updateData) {
    const res = await fetch(`${API_BASE}/check-ins/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });
    return handleResponse(res);
  },

  // Data purge
  async purgeAllData() {
    const res = await fetch(`${API_BASE}/data/all`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: true }),
    });
    return handleResponse(res);
  },
};
