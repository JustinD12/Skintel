// ============================================================
//  Skintel — IndexedDB Database Layer
//  Tables: users, scan_history, routines, products
// ============================================================

const DB_NAME = 'SkintelDB';
const DB_VERSION = 1;

let db: IDBDatabase | null = null;

export async function initDB(): Promise<IDBDatabase> {
  if (db) return db;
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      // Users table
      if (!database.objectStoreNames.contains('users')) {
        const users = database.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
        users.createIndex('email', 'email', { unique: true });
        users.createIndex('created_at', 'created_at');
      }

      // Scan history table
      if (!database.objectStoreNames.contains('scan_history')) {
        const history = database.createObjectStore('scan_history', { keyPath: 'id', autoIncrement: true });
        history.createIndex('user_email', 'user_email');
        history.createIndex('type', 'type');
        history.createIndex('created_at', 'created_at');
      }

      // Routines table
      if (!database.objectStoreNames.contains('routines')) {
        const routines = database.createObjectStore('routines', { keyPath: 'id', autoIncrement: true });
        routines.createIndex('user_email', 'user_email');
        routines.createIndex('created_at', 'created_at');
      }

      // Products table
      if (!database.objectStoreNames.contains('products')) {
        const products = database.createObjectStore('products', { keyPath: 'id', autoIncrement: true });
        products.createIndex('barcode', 'barcode', { unique: false });
        products.createIndex('user_email', 'user_email');
        products.createIndex('created_at', 'created_at');
      }

      // Skin analyses table
      if (!database.objectStoreNames.contains('skin_analyses')) {
        const analyses = database.createObjectStore('skin_analyses', { keyPath: 'id', autoIncrement: true });
        analyses.createIndex('user_email', 'user_email');
        analyses.createIndex('created_at', 'created_at');
      }
    };

    request.onsuccess = (event) => {
      db = (event.target as IDBOpenDBRequest).result;
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  });
}

function getStore(storeName: string, mode: IDBTransactionMode = 'readonly') {
  if (!db) throw new Error('Database not initialized');
  return db.transaction(storeName, mode).objectStore(storeName);
}

function promisify<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ==================== USERS ====================
export interface User {
  id?: number;
  name: string;
  email: string;
  password: string;
  skin_type?: string;
  created_at: string;
}

export async function createUser(user: Omit<User, 'id' | 'created_at'>): Promise<User> {
  await initDB();
  const newUser = { ...user, created_at: new Date().toISOString() };
  const store = getStore('users', 'readwrite');
  const id = await promisify(store.add(newUser));
  return { ...newUser, id: id as number };
}

export async function getUserByEmail(email: string): Promise<User | null> {
  await initDB();
  const store = getStore('users');
  const index = store.index('email');
  const result = await promisify(index.get(email));
  return result || null;
}

export async function updateUser(email: string, updates: Partial<User>): Promise<void> {
  await initDB();
  const store = getStore('users', 'readwrite');
  const index = store.index('email');
  const user = await promisify(index.get(email));
  if (user) await promisify(store.put({ ...user, ...updates }));
}

export async function getAllUsers(): Promise<User[]> {
  await initDB();
  const store = getStore('users');
  return promisify(store.getAll());
}

// ==================== SCAN HISTORY ====================
export interface ScanRecord {
  id?: number;
  user_email: string;
  type: 'scan' | 'ingredient' | 'skin' | 'ocr' | 'authenticity' | 'health';
  title: string;
  subtitle: string;
  result_data?: string;
  created_at: string;
}

export async function saveScan(scan: Omit<ScanRecord, 'id' | 'created_at'>): Promise<ScanRecord> {
  await initDB();
  const newScan = { ...scan, created_at: new Date().toISOString() };
  const store = getStore('scan_history', 'readwrite');
  const id = await promisify(store.add(newScan));
  return { ...newScan, id: id as number };
}

export async function getScansByUser(email: string): Promise<ScanRecord[]> {
  await initDB();
  const store = getStore('scan_history');
  const index = store.index('user_email');
  const results = await promisify(index.getAll(email));
  return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function deleteScan(id: number): Promise<void> {
  await initDB();
  const store = getStore('scan_history', 'readwrite');
  await promisify(store.delete(id));
}

export async function clearUserScans(email: string): Promise<void> {
  await initDB();
  const scans = await getScansByUser(email);
  const store = getStore('scan_history', 'readwrite');
  for (const scan of scans) if (scan.id) await promisify(store.delete(scan.id));
}

// ==================== ROUTINES ====================
export interface RoutineRecord {
  id?: number;
  user_email: string;
  skin_type: string;
  concerns: string[];
  routine_data: string;
  created_at: string;
}

export async function saveRoutine(routine: Omit<RoutineRecord, 'id' | 'created_at'>): Promise<RoutineRecord> {
  await initDB();
  const newRoutine = { ...routine, created_at: new Date().toISOString() };
  const store = getStore('routines', 'readwrite');
  const id = await promisify(store.add(newRoutine));
  return { ...newRoutine, id: id as number };
}

export async function getRoutinesByUser(email: string): Promise<RoutineRecord[]> {
  await initDB();
  const store = getStore('routines');
  const index = store.index('user_email');
  const results = await promisify(index.getAll(email));
  return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function deleteRoutine(id: number): Promise<void> {
  await initDB();
  const store = getStore('routines', 'readwrite');
  await promisify(store.delete(id));
}

// ==================== PRODUCTS ====================
export interface ProductRecord {
  id?: number;
  user_email: string;
  barcode?: string;
  name: string;
  brand: string;
  ingredients?: string;
  safety_rating?: string;
  created_at: string;
}

export async function saveProduct(product: Omit<ProductRecord, 'id' | 'created_at'>): Promise<ProductRecord> {
  await initDB();
  const newProduct = { ...product, created_at: new Date().toISOString() };
  const store = getStore('products', 'readwrite');
  const id = await promisify(store.add(newProduct));
  return { ...newProduct, id: id as number };
}

export async function getProductsByUser(email: string): Promise<ProductRecord[]> {
  await initDB();
  const store = getStore('products');
  const index = store.index('user_email');
  const results = await promisify(index.getAll(email));
  return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function deleteProduct(id: number): Promise<void> {
  await initDB();
  const store = getStore('products', 'readwrite');
  await promisify(store.delete(id));
}

// ==================== SKIN ANALYSES ====================
export interface SkinAnalysisRecord {
  id?: number;
  user_email: string;
  skin_type: string;
  hydration: number;
  oiliness: number;
  acne_severity: string;
  summary: string;
  analysis_data: string;
  created_at: string;
}

export async function saveSkinAnalysis(analysis: Omit<SkinAnalysisRecord, 'id' | 'created_at'>): Promise<SkinAnalysisRecord> {
  await initDB();
  const newAnalysis = { ...analysis, created_at: new Date().toISOString() };
  const store = getStore('skin_analyses', 'readwrite');
  const id = await promisify(store.add(newAnalysis));
  return { ...newAnalysis, id: id as number };
}

export async function getSkinAnalysesByUser(email: string): Promise<SkinAnalysisRecord[]> {
  await initDB();
  const store = getStore('skin_analyses');
  const index = store.index('user_email');
  const results = await promisify(index.getAll(email));
  return results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

// ==================== DB STATS ====================
export async function getDBStats(): Promise<{ users: number; scans: number; routines: number; products: number; analyses: number }> {
  await initDB();
  const [users, scans, routines, products, analyses] = await Promise.all([
    promisify(getStore('users').count()),
    promisify(getStore('scan_history').count()),
    promisify(getStore('routines').count()),
    promisify(getStore('products').count()),
    promisify(getStore('skin_analyses').count()),
  ]);
  return { users, scans, routines, products, analyses };
}
