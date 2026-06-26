const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, 'db');

const tables = [
  'users',
  'portfolios',
  'assets',
  'operations',
  'reviews',
  'strategies',
  'tasks',
  'calendar',
  'currencies',
  'attachments',
  'notifications',
  'settings',
];

function readTable(table) {
  const filePath = path.join(DB_DIR, `${table}.json`);
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Failed to read ${table}.json`, err);
    return [];
  }
}

function writeTable(table, data) {
  const filePath = path.join(DB_DIR, `${table}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function readAll() {
  const db = {};
  for (const table of tables) {
    db[table] = readTable(table);
  }
  return db;
}

function generateId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function isoNow() {
  return new Date().toISOString();
}

function createEntity(table, item) {
  const data = readTable(table);
  const now = isoNow();
  const newItem = { ...item, id: generateId(), createdAt: now, updatedAt: now };
  data.push(newItem);
  writeTable(table, data);
  return newItem;
}

function updateEntity(table, id, changes) {
  const data = readTable(table);
  const index = data.findIndex((x) => x.id === id);
  if (index === -1) return null;
  const updated = { ...data[index], ...changes, updatedAt: isoNow() };
  data[index] = updated;
  writeTable(table, data);
  return updated;
}

function deleteEntity(table, id) {
  const data = readTable(table);
  const next = data.filter((x) => x.id !== id);
  if (next.length === data.length) return false;
  writeTable(table, next);
  return true;
}

module.exports = {
  tables,
  readTable,
  writeTable,
  readAll,
  createEntity,
  updateEntity,
  deleteEntity,
  generateId,
  isoNow,
};
