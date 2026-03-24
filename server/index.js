const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3001;

// Database setup
const db = new Database('ideavault.db');
db.exec(`
  CREATE TABLE IF NOT EXISTS ideas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

app.use(cors());
app.use(express.json());

// API Endpoints
app.get('/api/ideas', (req, res) => {
  const ideas = db.prepare('SELECT * FROM ideas ORDER BY created_at DESC').all();
  res.json(ideas);
});

app.post('/api/ideas', (req, res) => {
  const { title, content, category } = req.body;
  const info = db.prepare('INSERT INTO ideas (title, content, category) VALUES (?, ?, ?)').run(title, content, category);
  res.json({ id: info.lastInsertRowid, title, content, category });
});

app.delete('/api/ideas/:id', (req, res) => {
  db.prepare('DELETE FROM ideas WHERE id = ?').run(req.params.id);
  res.status(204).send();
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
