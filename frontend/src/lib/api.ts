const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function ensureCsrfCookie(): Promise<void> {
  if (getCookie('csrftoken')) return;
  await fetch(`${API_BASE_URL}/auth/csrf/`, { credentials: 'include' });
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === 'string') return obj.detail;
    const firstValue = Object.values(obj)[0];
    if (Array.isArray(firstValue) && typeof firstValue[0] === 'string') return firstValue[0];
    if (typeof firstValue === 'string') return firstValue;
  }
  return fallback;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (method !== 'GET' && method !== 'HEAD') {
    await ensureCsrfCookie();
    const csrfToken = getCookie('csrftoken');
    if (csrfToken) headers.set('X-CSRFToken', csrfToken);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : undefined;

  if (!response.ok) {
    throw new ApiError(extractErrorMessage(data, response.statusText), response.status, data);
  }

  return data as T;
}

export interface AuthUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_vip: boolean;
  preferred_categories: string[];
}

export interface RegisterPayload {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password2: string;
  preferred_categories?: string[];
}

export const authApi = {
  me: () => apiFetch<AuthUser>('/auth/me/'),
  register: (payload: RegisterPayload) =>
    apiFetch<AuthUser>('/auth/register/', { method: 'POST', body: JSON.stringify(payload) }),
  login: (email: string, password: string, remember = false) =>
    apiFetch<AuthUser>('/auth/login/', { method: 'POST', body: JSON.stringify({ email, password, remember }) }),
  logout: () => apiFetch<void>('/auth/logout/', { method: 'POST' }),
  updatePreferences: (categories: string[]) =>
    apiFetch<AuthUser>('/auth/me/', { method: 'PATCH', body: JSON.stringify({ preferred_categories: categories }) }),
};

export type Category =
  | 'Tech' | 'Finance' | 'World' | 'Health'
  | 'Culture' | 'Sports' | 'Environment' | 'Science';

export interface Newsletter {
  id: string;
  title: string;
  source: string;
  category: Category;
  tags: string[];
  image: string;
  excerpt: string;
  content: string;
  summary: string;
  readTime: number;
  link?: string;
  isSaved: boolean;
}

interface ArticleResponse {
  id: number;
  title: string;
  source: string;
  category: Category;
  tags: string[];
  image: string;
  excerpt: string;
  summary: string;
  readTime: number;
  content?: string;
  link?: string;
  isSaved: boolean;
}

interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

function toNewsletter(article: ArticleResponse): Newsletter {
  return {
    id: String(article.id),
    title: article.title,
    source: article.source,
    category: article.category,
    tags: article.tags,
    image: article.image,
    excerpt: article.excerpt,
    content: article.content ?? article.excerpt,
    summary: article.summary,
    readTime: article.readTime,
    link: article.link,
    isSaved: article.isSaved,
  };
}

export interface ListArticlesParams {
  category?: string | string[];
  search?: string;
  page?: number;
}

export const newsApi = {
  list: async (params: ListArticlesParams = {}): Promise<{ newsletters: Newsletter[]; count: number }> => {
    const query = new URLSearchParams();
    const category = Array.isArray(params.category) ? params.category.join(',') : params.category;
    if (category && category !== 'All') query.set('category', category);
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', String(params.page));
    const qs = query.toString();
    const response = await apiFetch<PaginatedResponse<ArticleResponse>>(`/articles/${qs ? `?${qs}` : ''}`);
    return { newsletters: response.results.map(toNewsletter), count: response.count };
  },
  get: async (id: string): Promise<Newsletter> => toNewsletter(await apiFetch<ArticleResponse>(`/articles/${id}/`)),
  listSaved: async (): Promise<{ newsletters: Newsletter[]; count: number }> => {
    const response = await apiFetch<PaginatedResponse<ArticleResponse>>('/articles/saved/');
    return { newsletters: response.results.map(toNewsletter), count: response.count };
  },
  save: (id: string) => apiFetch<void>(`/articles/${id}/save/`, { method: 'POST' }),
  unsave: (id: string) => apiFetch<void>(`/articles/${id}/save/`, { method: 'DELETE' }),
};

export const chatApi = {
  send: (message: string) => apiFetch<{ content: string }>('/chat/', { method: 'POST', body: JSON.stringify({ message }) }),
};
