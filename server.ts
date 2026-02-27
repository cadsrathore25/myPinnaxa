import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("pinnaxa.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT,
    role TEXT CHECK(role IN ('Admin', 'Partner', 'Manager', 'Executive')) DEFAULT 'Executive'
  );

  CREATE TABLE IF NOT EXISTS ideas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT,
    description TEXT,
    website_link TEXT,
    presentation_url TEXT,
    financial_details TEXT,
    profitability_analysis TEXT,
    competition_analysis TEXT,
    investment_required REAL,
    regulatory_details TEXT,
    priority TEXT DEFAULT 'Medium',
    status TEXT DEFAULT 'Backlog',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS idea_thoughts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idea_id INTEGER,
    user_id INTEGER,
    section TEXT,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(idea_id) REFERENCES ideas(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS action_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idea_id INTEGER,
    assigned_to INTEGER,
    title TEXT,
    description TEXT,
    status TEXT DEFAULT 'Pending',
    due_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(idea_id) REFERENCES ideas(id),
    FOREIGN KEY(assigned_to) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT,
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS idea_documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    idea_id INTEGER,
    name TEXT,
    type TEXT, -- 'file', 'screenshot'
    data TEXT, -- base64 data
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(idea_id) REFERENCES ideas(id)
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    budget REAL,
    status TEXT DEFAULT 'Active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS shipments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product TEXT,
    quantity INTEGER,
    container_size TEXT,
    fob_price REAL,
    cif_price REAL,
    buyer TEXT,
    country TEXT,
    status TEXT DEFAULT 'Pending',
    eta DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS partners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    country TEXT,
    credit_limit REAL,
    balance REAL,
    rating INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed Admin if not exists
const admin = db.prepare("SELECT * FROM users WHERE role = 'Admin'").get();
if (!admin) {
  db.prepare("INSERT INTO users (email, name, role) VALUES (?, ?, ?)").run(
    "admin@pinnaxa.com",
    "Admin User",
    "Admin"
  );

  // Seed some initial data
  db.prepare("INSERT INTO ideas (title, category, description, roi) VALUES (?, ?, ?, ?)").run(
    "Rice Distribution in Cotonou", "Distribution", "Establishing a direct warehouse-to-retailer network for premium Indian Basmati rice in Benin.", 18.5
  );
  db.prepare("INSERT INTO projects (name, description, budget) VALUES (?, ?, ?)").run(
    "Benin Logistics Hub", "Construction of a 5000 sqft cold storage facility near Cotonou Port.", 150000
  );
  db.prepare("INSERT INTO shipments (product, quantity, container_size, fob_price, cif_price, buyer, country, eta, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").run(
    "Agrochemicals (NPK)", 2400, "20ft", 45000, 52000, "AgroBenin SARL", "Benin", "2026-03-15", "Pending"
  );
  db.prepare("INSERT INTO partners (name, country, credit_limit, balance, rating) VALUES (?, ?, ?, ?, ?)").run(
    "Global Trade Benin", "Benin", 50000, 12000, 5
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  // Auth & User Routes
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    // In a real app, use bcrypt. For demo, we'll just return the user.
    res.json(user);
  });

  app.get("/api/users", (req, res) => {
    const users = db.prepare("SELECT id, email, name, role FROM users").all();
    res.json(users);
  });

  app.post("/api/users", (req, res) => {
    const { email, name, role, password } = req.body;
    try {
      const result = db.prepare("INSERT INTO users (email, name, role, password) VALUES (?, ?, ?, ?)").run(
        email, name, role, password || 'password123'
      );
      res.json({ id: result.lastInsertRowid });
    } catch (e) {
      res.status(400).json({ error: "User already exists" });
    }
  });

  app.get("/api/activity-logs", (req, res) => {
    const logs = db.prepare(`
      SELECT l.*, u.name as user_name 
      FROM activity_logs l 
      JOIN users u ON l.user_id = u.id 
      ORDER BY l.created_at DESC LIMIT 50
    `).all();
    res.json(logs);
  });

  function logActivity(userId, action, details) {
    db.prepare("INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)").run(
      userId, action, JSON.stringify(details)
    );
  }

  // Idea Document Routes
  app.post("/api/ideas/:id/documents", (req, res) => {
    const { name, type, data } = req.body;
    const result = db.prepare("INSERT INTO idea_documents (idea_id, name, type, data) VALUES (?, ?, ?, ?)").run(
      req.params.id, name, type, data
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/ideas/:id/documents", (req, res) => {
    const docs = db.prepare("SELECT id, name, type, created_at FROM idea_documents WHERE idea_id = ?").all(req.params.id);
    res.json(docs);
  });

  app.get("/api/tasks/pending", (req, res) => {
    const tasks = db.prepare(`
      SELECT a.*, i.title as idea_title, u.name as assigned_name 
      FROM action_items a 
      JOIN ideas i ON a.idea_id = i.id
      LEFT JOIN users u ON a.assigned_to = u.id
      WHERE a.status = 'Pending'
      ORDER BY a.due_date ASC
    `).all();
    res.json(tasks);
  });
  app.get("/api/dashboard", (req, res) => {
    const stats = {
      activeProjects: db.prepare("SELECT COUNT(*) as count FROM projects WHERE status = 'Active'").get().count,
      pendingShipments: db.prepare("SELECT COUNT(*) as count FROM shipments WHERE status = 'Pending'").get().count,
      totalRevenue: db.prepare("SELECT SUM(cif_price) as total FROM shipments").get().total || 0,
      ideasCount: db.prepare("SELECT COUNT(*) as count FROM ideas").get().count,
    };
    
    const recentShipments = db.prepare("SELECT * FROM shipments ORDER BY created_at DESC LIMIT 5").all();
    const projectStats = db.prepare("SELECT status, COUNT(*) as count FROM projects GROUP BY status").all();

    res.json({ stats, recentShipments, projectStats });
  });

  app.get("/api/ideas", (req, res) => {
    const ideas = db.prepare("SELECT * FROM ideas ORDER BY created_at DESC").all();
    res.json(ideas);
  });

  app.get("/api/ideas/:id", (req, res) => {
    const idea = db.prepare("SELECT * FROM ideas WHERE id = ?").get(req.params.id);
    if (!idea) return res.status(404).json({ error: "Idea not found" });
    
    const thoughts = db.prepare(`
      SELECT t.*, u.name as user_name 
      FROM idea_thoughts t 
      JOIN users u ON t.user_id = u.id 
      WHERE t.idea_id = ?
    `).all(req.params.id);
    
    const actions = db.prepare(`
      SELECT a.*, u.name as assigned_name 
      FROM action_items a 
      LEFT JOIN users u ON a.assigned_to = u.id 
      WHERE a.idea_id = ?
    `).all(req.params.id);
    
    res.json({ ...idea, thoughts, actions });
  });

  app.post("/api/ideas", (req, res) => {
    const { 
      title, category, description, website_link, presentation_url, 
      financial_details, profitability_analysis, competition_analysis, 
      investment_required, regulatory_details, priority 
    } = req.body;
    
    const result = db.prepare(`
      INSERT INTO ideas (
        title, category, description, website_link, presentation_url, 
        financial_details, profitability_analysis, competition_analysis, 
        investment_required, regulatory_details, priority
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      title, category, description, website_link, presentation_url, 
      financial_details, profitability_analysis, competition_analysis, 
      investment_required, regulatory_details, priority || 'Medium'
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.post("/api/ideas/:id/thoughts", (req, res) => {
    const { user_id, section, content } = req.body;
    const result = db.prepare("INSERT INTO idea_thoughts (idea_id, user_id, section, content) VALUES (?, ?, ?, ?)").run(
      req.params.id, user_id, section, content
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.post("/api/ideas/:id/actions", (req, res) => {
    const { title, description, assigned_to, due_date } = req.body;
    const result = db.prepare("INSERT INTO action_items (idea_id, title, description, assigned_to, due_date) VALUES (?, ?, ?, ?, ?)").run(
      req.params.id, title, description, assigned_to, due_date
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.patch("/api/actions/:id", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE action_items SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/shipments", (req, res) => {
    const shipments = db.prepare("SELECT * FROM shipments ORDER BY created_at DESC").all();
    res.json(shipments);
  });

  app.post("/api/shipments", (req, res) => {
    const { product, quantity, container_size, fob_price, cif_price, buyer, country, eta } = req.body;
    const result = db.prepare("INSERT INTO shipments (product, quantity, container_size, fob_price, cif_price, buyer, country, eta) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
      product, quantity, container_size, fob_price, cif_price, buyer, country, eta
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/projects", (req, res) => {
    const projects = db.prepare("SELECT * FROM projects ORDER BY created_at DESC").all();
    res.json(projects);
  });

  app.post("/api/projects", (req, res) => {
    const { name, description, budget } = req.body;
    const result = db.prepare("INSERT INTO projects (name, description, budget) VALUES (?, ?, ?)").run(
      name, description, budget
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/reports/generate", async (req, res) => {
    // In a real app, we'd pull all relevant data
    const data = {
      shipments: db.prepare("SELECT * FROM shipments").all(),
      projects: db.prepare("SELECT * FROM projects").all(),
      ideas: db.prepare("SELECT * FROM ideas").all()
    };
    res.json({ status: "success", message: "Report generation triggered" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  // Seed Data
  const existingUsers = db.prepare("SELECT COUNT(*) as count FROM users").get().count;
  if (existingUsers === 0) {
    db.prepare("INSERT INTO users (email, name, role, password) VALUES (?, ?, ?, ?)").run(
      'admin@pinnaxa.com', 'System Admin', 'Admin', 'admin123'
    );
    db.prepare("INSERT INTO users (email, name, role, password) VALUES (?, ?, ?, ?)").run(
      'partner@pinnaxa.com', 'Strategic Partner', 'Partner', 'partner123'
    );
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PinnaxaOS Server running on http://localhost:${PORT}`);
  });
}

startServer();
