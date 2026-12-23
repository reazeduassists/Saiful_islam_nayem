import type {
  BlogPost,
  GalleryItem,
  InquiryItem,
  PortfolioPayload,
  ProjectItem,
  UpdateItem,
} from '../types';

async function request<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && 'error' in data && String(data.error)) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  getPortfolio: () => request<PortfolioPayload>('/api/portfolio'),
  submitContact: (body: {
    name: string;
    email: string;
    organization: string;
    topic: string;
    message: string;
  }) =>
    request<{
      id: string;
      emailNotification: 'sent' | 'queued_no_smtp' | 'failed';
      message: string;
    }>('/api/contact', { method: 'POST', body: JSON.stringify(body) }),

  getAuthStatus: () =>
    request<{
      configured: boolean;
      source: 'env' | 'claimed' | 'unclaimed';
      smtpConfigured: boolean;
    }>('/api/auth/status'),
  setupAdmin: (password: string) =>
    request<{ token: string; message: string }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  loginAdmin: (password: string) =>
    request<{ token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  logoutAdmin: (token: string | null) =>
    request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, token),

  createProject: (body: Omit<ProjectItem, 'id' | 'slug'>, token: string) =>
    request<ProjectItem>('/api/projects', { method: 'POST', body: JSON.stringify(body) }, token),
  deleteProject: (id: string, token: string) =>
    request<{ ok: boolean }>(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  createPost: (body: Omit<BlogPost, 'id' | 'slug'>, token: string) =>
    request<BlogPost>('/api/posts', { method: 'POST', body: JSON.stringify(body) }, token),
  deletePost: (id: string, token: string) =>
    request<{ ok: boolean }>(`/api/posts/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  createUpdate: (body: Omit<UpdateItem, 'id'>, token: string) =>
    request<UpdateItem>('/api/updates', { method: 'POST', body: JSON.stringify(body) }, token),
  deleteUpdate: (id: string, token: string) =>
    request<{ ok: boolean }>(`/api/updates/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  createGalleryItem: (body: Omit<GalleryItem, 'id'>, token: string) =>
    request<GalleryItem>('/api/gallery', { method: 'POST', body: JSON.stringify(body) }, token),
  deleteGalleryItem: (id: string, token: string) =>
    request<{ ok: boolean }>(`/api/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  getInquiries: (token: string) => request<InquiryItem[]>('/api/inquiries', {}, token),
  updateInquiryStatus: (id: string, status: InquiryItem['status'], token: string) =>
    request<InquiryItem>(
      `/api/inquiries/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    ),
  deleteInquiry: (id: string, token: string) =>
    request<{ ok: boolean }>(`/api/inquiries/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),
};
