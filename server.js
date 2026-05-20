const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const db = new Database("database.db");

// ---------------- CREATE TABLES ----------------
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS availability (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    day TEXT NOT NULL,
    start TEXT NOT NULL,
    end TEXT NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL
  )
`).run();


// ---------------- USERS ----------------
app.get("/users", (req, res) => {
  const rows = db.prepare("SELECT * FROM users").all();
  res.json(rows);
});

// FIXED: This now ONLY saves the name you typed
app.post("/users", (req, res) => {
  const { name } = req.body;

  if (!name || name.trim() === "") {
    return res.status(400).send("Name required");
  }

  db.prepare("INSERT INTO users (name) VALUES (?)").run(name.trim());
  res.sendStatus(200);
});


// ---------------- AVAILABILITY ----------------
app.get("/availability", (req, res) => {
  const rows = db.prepare("SELECT * FROM availability").all();
  res.json(rows);
});

app.post("/availability", (req, res) => {
  const { user_id, day, start, end } = req.body;

  db.prepare(`
    INSERT INTO availability (user_id, day, start, end)
    VALUES (?, ?, ?, ?)
  `).run(user_id, day, start, end);

  res.sendStatus(200);
});


// ---------------- EVENTS ----------------
app.get("/events", (req, res) => {
  const rows = db.prepare("SELECT * FROM events").all();
  res.json(rows);
});

app.post("/events", (req, res) => {
  const { title, date, time } = req.body;

  db.prepare(`
    INSERT INTO events (title, date, time)
    VALUES (?, ?, ?)
  `).run(title, date, time);

  res.sendStatus(200);
});


// ---------------- START SERVER ----------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
