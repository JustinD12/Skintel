// ============================================================
//  Skintel — Backend API Service
//  Connects to SkintelWeb ASP.NET Core backend
//  All data (products, brands, ingredients) comes from here
// ============================================================

// 👇 Change this to your deployed backend URL after hosting
// For local development/testing: 'http://localhost:5000'
// For Fly.io deployment: 'https://your-app-name.fly.dev'
let BASE_URL = localStorage.getItem('skintel_api_url') || 'http://localhost:5000';

export function getApiBaseUrl(): string {
  return BASE_URL;
}

export function setApiBaseUrl(url: string): void {
  BASE_URL = url.replace(/\/$/, '');
  localStorage.setItem('skintel_api_url', BASE_URL);
}

async function apiFetch(path: string, options?: RequestInit): Promise<any> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: `HTTP ${res.status}` })) as any;
    throw new Error(err.message || `API error ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

// ─── PRODUCTS ───────────────────────────────────────────────

export interface ApiProduct {
  id: number;
  name: string;
  brand: string;
  barcode: string;
  category: string;
  ingredients: string;
  status: 'authentic' | 'flagged' | 'counterfeit';
  safetyRating: 'safe' | 'caution' | 'avoid';
  imageUrl?: string;
  notes: string;
  createdAt: string;
}

export async function getProducts(search?: string, status?: string): Promise<ApiProduct[]> {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  const q = params.toString();
  return apiFetch(`/api/products${q ? `?${q}` : ''}`);
}

export async function getProductByBarcode(barcode: string): Promise<ApiProduct | null> {
  try {
    return await apiFetch(`/api/products/barcode/${encodeURIComponent(barcode)}`);
  } catch {
    return null;
  }
}

export async function createProduct(product: Omit<ApiProduct, 'id' | 'createdAt'>): Promise<ApiProduct> {
  return apiFetch('/api/products', { method: 'POST', body: JSON.stringify(product) });
}

export async function updateProduct(id: number, product: Partial<ApiProduct>): Promise<ApiProduct> {
  return apiFetch(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(product) });
}

export async function deleteProduct(id: number): Promise<void> {
  return apiFetch(`/api/products/${id}`, { method: 'DELETE' });
}

export async function getProductStats(): Promise<{ total: number; authentic: number; flagged: number; counterfeit: number }> {
  return apiFetch('/api/products/stats');
}

// ─── INGREDIENTS ────────────────────────────────────────────

export interface ApiIngredient {
  id: number;
  name: string;
  inciName: string;
  function: string;
  rating: 'safe' | 'caution' | 'avoid';
  notes: string;
  createdAt: string;
}

export async function getIngredients(search?: string, rating?: string): Promise<ApiIngredient[]> {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (rating) params.set('rating', rating);
  const q = params.toString();
  return apiFetch(`/api/ingredients${q ? `?${q}` : ''}`);
}

export async function getIngredientStats(): Promise<{ total: number; safe: number; caution: number; avoid: number }> {
  return apiFetch('/api/ingredients/stats');
}

export async function createIngredient(ingredient: Omit<ApiIngredient, 'id' | 'createdAt'>): Promise<ApiIngredient> {
  return apiFetch('/api/ingredients', { method: 'POST', body: JSON.stringify(ingredient) });
}

export async function deleteIngredient(id: number): Promise<void> {
  return apiFetch(`/api/ingredients/${id}`, { method: 'DELETE' });
}

// ─── BRANDS ─────────────────────────────────────────────────

export interface ApiBrand {
  id: number;
  name: string;
  country: string;
  parentCompany: string;
  officialWebsite: string;
  phDistributor: string;
  batchCodeFormat: string;
  batchCodeRegex: string;
  barcodePrefixes: string;
  authenticIndicators: string;
  counterfeitWarnings: string;
  priceMin: number;
  priceMax: number;
  authorizedSellers: string;
  createdAt: string;
}

export interface BrandValidationResult {
  found: boolean;
  message?: string;
  brand?: { name: string; country: string; parentCompany: string; phDistributor: string; officialWebsite: string };
  authorizedSellers?: string[];
  authenticIndicators?: string[];
  counterfeitWarnings?: string[];
  priceRange?: { min: number; max: number };
  validationResults?: { check: string; valid: boolean; message: string }[];
}

export async function getBrands(search?: string): Promise<ApiBrand[]> {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  const q = params.toString();
  return apiFetch(`/api/brands${q ? `?${q}` : ''}`);
}

export async function validateBrand(brandName: string, batchCode?: string, price?: string): Promise<BrandValidationResult> {
  const params = new URLSearchParams({ brandName });
  if (batchCode) params.set('batchCode', batchCode);
  if (price) params.set('price', price);
  return apiFetch(`/api/brands/validate?${params.toString()}`);
}

export async function createBrand(brand: Omit<ApiBrand, 'id' | 'createdAt'>): Promise<ApiBrand> {
  return apiFetch('/api/brands', { method: 'POST', body: JSON.stringify(brand) });
}

export async function deleteBrand(id: number): Promise<void> {
  return apiFetch(`/api/brands/${id}`, { method: 'DELETE' });
}

// ─── HEALTH CHECK ────────────────────────────────────────────

export async function checkBackendConnection(): Promise<boolean> {
  try {
    await apiFetch('/api/products/stats');
    return true;
  } catch {
    return false;
  }
}
