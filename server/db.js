const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "dishes.db");

let db = null;

/**
 * Initialise (or re-open) the database.
 * Call once at startup; after that use getDb().
 */
async function initDb() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Create table if not exists
  db.run(`
    CREATE TABLE IF NOT EXISTS dishes (
      dishId   TEXT PRIMARY KEY,
      dishName TEXT NOT NULL,
      imageUrl TEXT NOT NULL,
      isPublished INTEGER NOT NULL DEFAULT 1
    );
  `);

  save(); // persist the schema
  return db;
}

function getDb() {
  if (!db) throw new Error("Database not initialised – call initDb() first");
  return db;
}

/** Persist the in-memory database to disk */
function save() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

/** Reload database from disk (picks up external changes) */
async function reloadFromDisk() {
  if (!fs.existsSync(DB_PATH)) return;
  const SQL = await initSqlJs();
  const buffer = fs.readFileSync(DB_PATH);
  db = new SQL.Database(buffer);
}

// ── Helper functions ──────────────────────────────────────────

function getAllDishes() {
  const stmt = getDb().prepare("SELECT * FROM dishes");
  const rows = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    rows.push({ ...row, isPublished: Boolean(row.isPublished) });
  }
  stmt.free();
  return rows;
}

function getDishById(dishId) {
  const stmt = getDb().prepare("SELECT * FROM dishes WHERE dishId = ?");
  stmt.bind([dishId]);
  if (!stmt.step()) {
    stmt.free();
    return null;
  }
  const row = stmt.getAsObject();
  stmt.free();
  return { ...row, isPublished: Boolean(row.isPublished) };
}

function togglePublished(dishId) {
  getDb().run(
    "UPDATE dishes SET isPublished = CASE WHEN isPublished = 1 THEN 0 ELSE 1 END WHERE dishId = ?",
    [dishId]
  );
  const changes = getDb().getRowsModified();
  if (changes === 0) return null;
  save(); // persist to disk
  return getDishById(dishId);
}

/**
 * Lightweight snapshot: dishId → isPublished
 * Used by the background poller to detect direct-DB changes.
 */
function getPublishedSnapshot() {
  const stmt = getDb().prepare("SELECT dishId, isPublished FROM dishes");
  const map = {};
  while (stmt.step()) {
    const row = stmt.getAsObject();
    map[row.dishId] = Boolean(row.isPublished);
  }
  stmt.free();
  return map;
}

module.exports = {
  initDb,
  getDb,
  save,
  reloadFromDisk,
  getAllDishes,
  getDishById,
  togglePublished,
  getPublishedSnapshot,
};
