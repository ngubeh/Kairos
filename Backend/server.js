require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const bcrypt     = require("bcryptjs");
const jwt        = require("jsonwebtoken");
const sqlite3    = require("sqlite3").verbose();
const cron       = require("node-cron");
const { Resend } = require("resend");
const path       = require("path");

// ── App & Config ──────────────────────────────────────────────
const app    = express();
const PORT   = process.env.PORT || 5000;
const SECRET = process.env.JWT_SECRET;
const resend = new Resend(process.env.RESEND_API_KEY);

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// ── Database ──────────────────────────────────────────────────
const db = new sqlite3.Database(path.join(__dirname, "kairos.db"), (err) => {
  if (err) console.error("DB Error:", err.message);
  else console.log("✅ Database connected");
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL UNIQUE,
    password   TEXT    NOT NULL,
    created_at TEXT    DEFAULT (datetime('now'))
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id        INTEGER NOT NULL,
    title          TEXT    NOT NULL,
    description    TEXT    DEFAULT '',
    priority       TEXT    DEFAULT 'medium',
    due_date       TEXT    DEFAULT NULL,
    reminder_at    TEXT    DEFAULT NULL,
    completed      INTEGER DEFAULT 0,
    reminder_sent  INTEGER DEFAULT 0,
    created_at     TEXT    DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);
});

// ── DB Helpers ────────────────────────────────────────────────
const dbGet = (sql, params) => new Promise((res, rej) =>
  db.get(sql, params, (err, row) => err ? rej(err) : res(row))
);
const dbAll = (sql, params) => new Promise((res, rej) =>
  db.all(sql, params, (err, rows) => err ? rej(err) : res(rows))
);
const dbRun = (sql, params) => new Promise((res, rej) =>
  db.run(sql, params, function(err) { err ? rej(err) : res(this); })
);

// ── Auth Middleware ───────────────────────────────────────────
function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ success: false, error: "No token provided" });
  const token = header.split(" ")[1];
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ success: false, error: "Invalid or expired token" });
  }
}

// ── Auth Routes ───────────────────────────────────────────────

// POST /auth/signup
app.post("/auth/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, error: "All fields are required" });

    const existing = await dbGet("SELECT id FROM users WHERE email = ?", [email]);
    if (existing)
      return res.status(409).json({ success: false, error: "Email already registered" });

    const hashed = await bcrypt.hash(password, 12);
    const result = await dbRun(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashed]
    );
    const user  = await dbGet("SELECT * FROM users WHERE id = ?", [result.lastID]);
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, SECRET, { expiresIn: "7d" });
    res.status(201).json({ success: true, token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /auth/login
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, error: "Email and password required" });

    const user = await dbGet("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) return res.status(401).json({ success: false, error: "Invalid email or password" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, error: "Invalid email or password" });

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, SECRET, { expiresIn: "7d" });
    res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Task Routes ───────────────────────────────────────────────

// GET /tasks
app.get("/tasks", authenticate, async (req, res) => {
  try {
    const tasks = await dbAll("SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC", [req.user.id]);
    res.json({ success: true, data: tasks });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /tasks
app.post("/tasks", authenticate, async (req, res) => {
  try {
    const { title, description = "", priority = "medium", due_date = null, reminder_at = null } = req.body;
    if (!title || !title.trim())
      return res.status(400).json({ success: false, error: "Title is required" });

    const result = await dbRun(
      "INSERT INTO tasks (user_id, title, description, priority, due_date, reminder_at) VALUES (?, ?, ?, ?, ?, ?)",
      [req.user.id, title.trim(), description, priority, due_date, reminder_at]
    );
    const task = await dbGet("SELECT * FROM tasks WHERE id = ?", [result.lastID]);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PATCH /tasks/:id
app.patch("/tasks/:id", authenticate, async (req, res) => {
  try {
    const task = await dbGet("SELECT * FROM tasks WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!task) return res.status(404).json({ success: false, error: "Task not found" });

    const { title, description, priority, due_date, reminder_at, completed } = req.body;
    await dbRun(
      `UPDATE tasks SET
        title       = COALESCE(?, title),
        description = COALESCE(?, description),
        priority    = COALESCE(?, priority),
        due_date    = COALESCE(?, due_date),
        reminder_at = COALESCE(?, reminder_at),
        completed   = COALESCE(?, completed)
      WHERE id = ? AND user_id = ?`,
      [
        title       ?? null,
        description ?? null,
        priority    ?? null,
        due_date    ?? null,
        reminder_at ?? null,
        completed !== undefined ? (completed ? 1 : 0) : null,
        req.params.id,
        req.user.id,
      ]
    );
    const updated = await dbGet("SELECT * FROM tasks WHERE id = ?", [req.params.id]);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /tasks/:id
app.delete("/tasks/:id", authenticate, async (req, res) => {
  try {
    const task = await dbGet("SELECT * FROM tasks WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    if (!task) return res.status(404).json({ success: false, error: "Task not found" });
    await dbRun("DELETE FROM tasks WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
    res.json({ success: true, message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── Email Template ────────────────────────────────────────────
function buildEmailHTML(task) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Georgia, serif; background: #0d0d0d; color: #e8d5a3; margin: 0; padding: 0; }
        .container { max-width: 560px; margin: 40px auto; background: #1a1608; border: 1px solid #c9a84c; border-radius: 8px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #c9a84c, #f0c040); padding: 30px; text-align: center; }
        .header h1 { margin: 0; color: #0d0d0d; font-size: 28px; letter-spacing: 4px; font-weight: 700; }
        .header p  { margin: 4px 0 0; color: #3a2e00; font-size: 12px; letter-spacing: 2px; }
        .body { padding: 32px; }
        .body h2 { color: #c9a84c; font-size: 20px; margin: 0 0 8px; }
        .body p  { color: #b8a07a; line-height: 1.6; margin: 0 0 16px; }
        .badge { display: inline-block; padding: 4px 14px; border-radius: 20px; font-size: 12px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; }
        .high   { background: #3d1515; color: #ff6b6b; border: 1px solid #ff6b6b; }
        .medium { background: #2e2200; color: #f0c040; border: 1px solid #f0c040; }
        .low    { background: #0e2a1a; color: #6fcf97; border: 1px solid #6fcf97; }
        .footer { text-align: center; padding: 20px; border-top: 1px solid #2a2200; color: #5a4a2a; font-size: 11px; letter-spacing: 1px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>KAIROS</h1>
          <p>The right moment is now</p>
        </div>
        <div class="body">
          <p>Hi <strong>${task.user_name}</strong> 👋</p>
          <p>⏰ This is your scheduled reminder:</p>
          <h2>${task.title}</h2>
          ${task.description ? `<p>${task.description}</p>` : ""}
          <p>Priority: <span class="badge ${task.priority}">${task.priority.toUpperCase()}</span></p>
          ${task.due_date ? `<p>📅 Due: <strong>${new Date(task.due_date).toDateString()}</strong></p>` : ""}
        </div>
        <div class="footer">KAIROS · καιρός · The Right Moment</div>
      </div>
    </body>
    </html>
  `;
}

// ── Email Scheduler ───────────────────────────────────────────
function startScheduler() {
  cron.schedule("* * * * *", async () => {
    try {
      const tasks = await dbAll(
        `SELECT tasks.*, users.email AS user_email, users.name AS user_name
         FROM tasks JOIN users ON tasks.user_id = users.id
         WHERE tasks.reminder_sent = 0
           AND tasks.completed = 0
           AND tasks.reminder_at IS NOT NULL
           AND tasks.reminder_at <= datetime('now')`,
        []
      );
      for (const task of tasks) {
        try {
          await resend.emails.send({
            from:    process.env.MAIL_FROM,
            to:      task.user_email,
            subject: `⏰ Kairos Reminder: ${task.title}`,
            html:    buildEmailHTML(task),
          });
          await dbRun("UPDATE tasks SET reminder_sent = 1 WHERE id = ?", [task.id]);
          console.log(`[Kairos] Reminder sent → ${task.user_email}`);
        } catch (err) {
          console.error(`[Kairos] Email failed:`, err.message);
        }
      }
    } catch (err) {
      console.error("[Kairos] Scheduler error:", err.message);
    }
  });
  console.log("[Kairos] Email scheduler running.");
}

// ── Start Server ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏛️  Kairos Backend → http://localhost:${PORT}`);
  startScheduler();
});