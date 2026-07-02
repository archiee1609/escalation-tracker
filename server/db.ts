import path from 'path';
import fs from 'fs';

const DB_PATH = path.resolve(process.cwd(), 'data', 'database.json');

export interface Database {
  users: any[];
  cases: any[];
}

let db: Database | null = null;

export async function getDatabase() {
  if (db) return db;

  const dataDir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (fs.existsSync(DB_PATH)) {
    try {
      db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    } catch (err) {
      db = { users: [], cases: [] };
    }
  } else {
    db = {
      users: [
        { id: 1, name: 'Admin User', it_code: 'ADMIN001', role: 'admin' },
        { id: 2, name: 'Agent One', it_code: 'AGENT001', role: 'agent' },
        { id: 3, name: 'Viewer User', it_code: 'VIEW001', role: 'viewer' },
        { id: 4, name: 'Chandan', it_code: 'IT001', role: 'admin' },
        { id: 5, name: 'Admin', it_code: 'ADMIN123', role: 'admin' }
      ],
      cases: []
    };
    saveDatabase();
  }

  return db;
}

export function saveDatabase() {
  if (db) {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  }
}
