const fs = require('fs');
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Full database snapshot
app.get('/api/db', (req, res) => {
  res.json(db.readAll());
});

app.post('/api/db', (req, res) => {
  const payload = req.body;
  for (const table of db.tables) {
    if (Array.isArray(payload[table])) {
      db.writeTable(table, payload[table]);
    }
  }
  res.json(db.readAll());
});

// Entity routes
for (const table of db.tables) {
  // List
  app.get(`/api/${table}`, (req, res) => {
    res.json(db.readTable(table));
  });

  // Get by id
  app.get(`/api/${table}/:id`, (req, res) => {
    const items = db.readTable(table);
    const item = items.find((x) => x.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  });

  // Create
  app.post(`/api/${table}`, (req, res) => {
    const newItem = db.createEntity(table, req.body);
    res.status(201).json(newItem);
  });

  // Update
  app.patch(`/api/${table}/:id`, (req, res) => {
    const updated = db.updateEntity(table, req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  });

  // Replace
  app.put(`/api/${table}/:id`, (req, res) => {
    const items = db.readTable(table);
    const index = items.findIndex((x) => x.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Not found' });
    const updated = { ...req.body, id: req.params.id, updatedAt: db.isoNow() };
    items[index] = updated;
    db.writeTable(table, items);
    res.json(updated);
  });

  // Delete
  app.delete(`/api/${table}/:id`, (req, res) => {
    const deleted = db.deleteEntity(table, req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  });
}

// Static fallback for dist build (production)
const distPath = path.join(__dirname, '..', '..', 'dist', 'trade-master-pro');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`TradeMaster Pro API running on http://localhost:${PORT}`);
});
