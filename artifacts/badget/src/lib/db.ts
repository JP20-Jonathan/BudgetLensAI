import type { Registro } from './constants';

const DB_NAME = 'BadgetV4';
const DB_VER = 1;
let db: IDBDatabase | null = null;

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e) => {
      const d = (e.target as IDBOpenDBRequest).result;
      if (!d.objectStoreNames.contains('registros')) {
        const s = d.createObjectStore('registros', { keyPath: 'id' });
        s.createIndex('type', 'type', { unique: false });
        s.createIndex('month', 'month', { unique: false });
      }
    };
    req.onsuccess = (e) => { db = (e.target as IDBOpenDBRequest).result; res(db!); };
    req.onerror = (e) => rej((e.target as IDBOpenDBRequest).error);
  });
}

function p<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((res, rej) => {
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

function tx(store: string, mode: IDBTransactionMode = 'readonly') {
  return db!.transaction([store], mode).objectStore(store);
}

async function ensureDb() {
  if (!db) await open();
}

export const DB = {
  async init() {
    await open();
  },
  async add(data: Omit<Registro, 'id' | 'createdAt'> & { id?: number; createdAt?: string }): Promise<number> {
    await ensureDb();
    const record = {
      ...data,
      id: data.id || Date.now() + Math.floor(Math.random() * 999),
      createdAt: data.createdAt || new Date().toISOString(),
    };
    await p(tx('registros', 'readwrite').add(record));
    return record.id;
  },
  async put(data: Registro): Promise<void> {
    await ensureDb();
    const record = { ...data, updatedAt: new Date().toISOString() };
    await p(tx('registros', 'readwrite').put(record));
  },
  async del(id: number): Promise<void> {
    await ensureDb();
    await p(tx('registros', 'readwrite').delete(id));
  },
  async get(id: number): Promise<Registro | undefined> {
    await ensureDb();
    return p(tx('registros', 'readonly').get(id));
  },
  async all(): Promise<Registro[]> {
    await ensureDb();
    return p(tx('registros', 'readonly').getAll());
  },
  async exportData(): Promise<void> {
    const registros = await this.all();
    const blob = new Blob([JSON.stringify({ registros, ts: new Date().toISOString() }, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `badget-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  },
};
