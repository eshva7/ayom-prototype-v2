// API Client utility for fetching backend integrations

const baseEnvUrl = (import.meta as any).env?.VITE_API_BASE_URL || '';
const API_BASE = baseEnvUrl ? `${baseEnvUrl.replace(/\/$/, '')}/api/v1` : '/api/v1';

export function getToken(): string | null {
  return localStorage.getItem('vyom_token');
}

export function setToken(token: string) {
  localStorage.setItem('vyom_token', token);
}

export function clearToken() {
  localStorage.removeItem('vyom_token');
}

async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as any),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  // Auth Operations
  async login(email: string, password: string) {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) setToken(res.token);
    return res;
  },

  async signup(name: string, email: string, password: string) {
    const res = await apiFetch('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (res.token) setToken(res.token);
    return res;
  },

  async getMe() {
    return apiFetch('/auth/me');
  },

  // File Upload
  async uploadFile(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const token = getToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `HTTP error! Status: ${response.status}`);
    }

    return response.json();
  },

  // Workspace Stats
  async getWorkspaceStats() {
    return apiFetch('/workspaces/stats');
  },

  // Products
  async getProducts() {
    return apiFetch('/products');
  },

  async addProduct(name: string, category: string, flatlayUrl: string) {
    return apiFetch('/products', {
      method: 'POST',
      body: JSON.stringify({ name, category, flatlayUrl }),
    });
  },

  // History & Generations
  async getHistory() {
    return apiFetch('/generations/history');
  },

  async generateB2b(params: {
    category: string;
    productImageUrl?: string;
    productName: string;
    pose: string;
    bodyType: string;
    environment: string;
    lighting: string;
    prompt: string;
    cameraStyle: string;
    frontViewUrl: string;
    backViewUrl: string;
    sideViewUrl?: string;
    detailViewUrl?: string;
  }) {
    return apiFetch('/generations/b2b', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  async generateB2c(params: {
    customerImageUrl?: string;
    customerImageName: string;
    height: number;
    bust: number;
    waist: number;
    hips: number;
    skinTone: string;
    hairStyle: string;
    garmentName: string;
    garmentImageUrl?: string;
  }) {
    return apiFetch('/generations/b2c', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  async deleteGeneration(id: string) {
    return apiFetch(`/generations/${id}`, {
      method: 'DELETE',
    });
  },

  // Health
  async getHealth() {
    return apiFetch('/health');
  }
};
