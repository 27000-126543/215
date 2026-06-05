
import { useAuthStore } from '../stores/authStore';
import { ApiResponse } from '../../shared';

const API_BASE = '/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = useAuthStore.getState().token;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });
    
    const data = await response.json();
    return data as ApiResponse<T>;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    return {
      success: false,
      error: '网络请求失败'
    };
  }
}

export const api = {
  auth: {
    login: (credentials: { username: string; password: string }) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
      }),
    logout: () =>
      request('/auth/logout', { method: 'POST' }),
    me: () => request('/auth/me')
  },
  
  tasks: {
    list: (params?: { status?: string; page?: number; limit?: number }) => {
      const query = new URLSearchParams();
      if (params?.status) query.set('status', params.status);
      if (params?.page) query.set('page', String(params.page));
      if (params?.limit) query.set('limit', String(params.limit));
      return request(`/tasks?${query.toString()}`);
    },
    get: (id: string) => request(`/tasks/${id}`),
    create: (data: any) =>
      request('/tasks', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    updateStatus: (id: string, status: string, remark?: string) =>
      request(`/tasks/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, remark })
      }),
    uploadLayout: (id: string, file: File) => {
      const formData = new FormData();
      formData.append('layout', file);
      return request(`/tasks/${id}/upload`, {
        method: 'POST',
        body: formData,
        headers: {}
      });
    },
    startSimulation: (id: string) =>
      request(`/tasks/${id}/simulate`, { method: 'POST' })
  },
  
  simulation: {
    results: (taskId: string) => request(`/simulation/${taskId}/results`),
    monitor: (taskId: string) => request(`/monitor/${taskId}`)
  },
  
  alerts: {
    acknowledge: (alertId: string) =>
      request(`/alerts/${alertId}/acknowledge`, { method: 'POST' })
  },
  
  hardening: {
    recommendations: (params?: { deviceType?: string; radiationSource?: string }) => {
      const query = new URLSearchParams();
      if (params?.deviceType) query.set('deviceType', params.deviceType);
      if (params?.radiationSource) query.set('radiationSource', params.radiationSource);
      return request(`/recommendations?${query.toString()}`);
    },
    apply: (taskId: string, measures: any[], reviewed: boolean = false) =>
      request(`/hardening/${taskId}`, {
        method: 'POST',
        body: JSON.stringify({ measures, reviewed })
      }),
    history: (taskId: string) => request(`/hardening/${taskId}/history`)
  },
  
  approvals: {
    pending: () => request('/approvals/pending'),
    submit: (taskId: string, level: 1 | 2, status: string, comments?: string) =>
      request(`/approvals/${taskId}`, {
        method: 'POST',
        body: JSON.stringify({ level, status, comments })
      }),
    history: (taskId: string) => request(`/approvals/${taskId}/history`)
  },
  
  statistics: {
    daily: () => request('/statistics/daily'),
    radar: () => request('/statistics/radar'),
    overview: () => request('/statistics/overview')
  },
  
  reports: {
    generate: (taskId: string) =>
      `${API_BASE}/reports/${taskId}?token=${useAuthStore.getState().token}`,
    export: (taskId: string, format: 'json' | 'csv' = 'json') =>
      `${API_BASE}/reports/${taskId}/export?format=${format}&token=${useAuthStore.getState().token}`
  }
};

