import express from 'express';
import path from 'path';
import { getDatabase, saveDatabase } from './server/db.js';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Database initialization
  const db = await getDatabase();

  // --- API Endpoints ---
  
  // Auth Endpoint
  app.post('/api/login', async (req, res) => {
    const { name, it_code } = req.body;
    try {
      const user = db.users.find((u: any) => 
        u.name.toLowerCase() === name.toLowerCase() && 
        u.it_code === it_code
      );
      if (user) {
        res.json({ success: true, user });
      } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
    } catch (err) {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  });

  // Get all cases
  app.get('/api/cases', async (req, res) => {
    try {
      const cases = [...db.cases].reverse();
      res.json(cases);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch cases' });
    }
  });

  // Get single case
  app.get('/api/cases/:id', async (req, res) => {
    try {
      const caseRecord = db.cases.find((c: any) => c.id === Number(req.params.id));
      if (caseRecord) {
        res.json(caseRecord);
      } else {
        res.status(404).json({ error: 'Case not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch case' });
    }
  });

  // Create case
  app.post('/api/cases', async (req, res) => {
    const data = req.body;
    const added_on = new Date().toISOString();
    
    try {
      const newId = db.cases.length > 0 ? Math.max(...db.cases.map((c: any) => c.id)) + 1 : 1;
      
      const newCase = {
        id: newId,
        ...data,
        added_on,
        last_modified: added_on,
        version: data.version || 1,
        parent_case_id: data.parent_case_id || null
      };

      db.cases.push(newCase);
      saveDatabase();
      
      res.status(201).json(newCase);
    } catch (err) {
      res.status(500).json({ error: 'Failed to create case' });
    }
  });

  // Bulk create cases
  app.post('/api/cases/bulk', async (req, res) => {
    const data = req.body; // Array of cases
    const added_on = new Date().toISOString();
    
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: 'Expected an array of cases' });
    }

    try {
      let currentId = db.cases.length > 0 ? Math.max(...db.cases.map((c: any) => c.id)) : 0;
      
      const newCases = data.map((item: any) => {
        currentId++;
        return {
          id: currentId,
          ...item,
          added_on,
          last_modified: added_on,
          version: item.version || 1,
          parent_case_id: item.parent_case_id || null
        };
      });

      db.cases.push(...newCases);
      saveDatabase();
      
      res.status(201).json({ success: true, count: newCases.length });
    } catch (err) {
      res.status(500).json({ error: 'Failed to insert bulk cases' });
    }
  });

  // Add new user
  app.post('/api/users', async (req, res) => {
    const data = req.body;
    try {
      const existingUser = db.users.find((u: any) => u.it_code === data.it_code);
      if (existingUser) {
        return res.status(400).json({ error: 'User with this IT Code / Password already exists' });
      }

      const newId = db.users.length > 0 ? Math.max(...db.users.map((u: any) => u.id)) + 1 : 1;
      const newUser = {
        id: newId,
        name: data.name,
        it_code: data.it_code,
        role: data.role || 'viewer'
      };

      db.users.push(newUser);
      saveDatabase();
      
      res.status(201).json(newUser);
    } catch (err) {
      res.status(500).json({ error: 'Failed to create user' });
    }
  });

  // Update case
  app.put('/api/cases/:id', async (req, res) => {
    const data = req.body;
    const last_modified = new Date().toISOString();
    const id = Number(req.params.id);
    
    try {
      const caseIndex = db.cases.findIndex((c: any) => c.id === id);
      if (caseIndex === -1) {
        return res.status(404).json({ error: 'Case not found' });
      }

      db.cases[caseIndex] = {
        ...db.cases[caseIndex],
        ...data,
        last_modified
      };
      saveDatabase();
      
      res.json(db.cases[caseIndex]);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update case' });
    }
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
