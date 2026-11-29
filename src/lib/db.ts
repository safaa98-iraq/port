import 'server-only';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from './password';
import { seed } from './seed';

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

const MIGRATIONS: string[] = [
  `CREATE TABLE users (
     id INTEGER PRIMARY KEY,
     email TEXT NOT NULL UNIQUE,
     password_hash TEXT NOT NULL,
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   );
   CREATE TABLE sessions (
     id TEXT PRIMARY KEY,
     user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     expires_at INTEGER NOT NULL
   );
   CREATE TABLE media (
     id INTEGER PRIMARY KEY,
     kind TEXT NOT NULL CHECK (kind IN ('image','video')),
     path TEXT NOT NULL,
     original_name TEXT NOT NULL DEFAULT '',
     mime TEXT NOT NULL,
     size INTEGER NOT NULL DEFAULT 0,
     width INTEGER,
     height INTEGER,
     alt TEXT NOT NULL DEFAULT '',
     variants TEXT NOT NULL DEFAULT '[]',
     created_at TEXT NOT NULL DEFAULT (datetime('now'))
   );
   CREATE TABLE projects (
     id INTEGER PRIMARY KEY,
     slug TEXT NOT NULL UNIQUE,
     title TEXT NOT NULL,
     kind TEXT NOT NULL DEFAULT '',
     summary TEXT NOT NULL DEFAULT '',
     body TEXT NOT NULL DEFAULT '',
     client TEXT NOT NULL DEFAULT '',
     year TEXT NOT NULL DEFAULT '',
     url TEXT NOT NULL DEFAULT '',
     tags TEXT NOT NULL DEFAULT '',
     cover_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
     color1 TEXT NOT NULL DEFAULT '#2E6CC4',
     color2 TEXT NOT NULL DEFAULT '#4E8CF0',
     status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
     featured INTEGER NOT NULL DEFAULT 1,
     concept INTEGER NOT NULL DEFAULT 0,
     sort_order INTEGER NOT NULL DEFAULT 0,
     seo_title TEXT NOT NULL DEFAULT '',
     seo_description TEXT NOT NULL DEFAULT '',
     focus_keyword TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL DEFAULT (datetime('now')),
     updated_at TEXT NOT NULL DEFAULT (datetime('now'))
   );
   CREATE TABLE project_media (
     project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
     media_id INTEGER NOT NULL REFERENCES media(id) ON DELETE CASCADE,
     sort_order INTEGER NOT NULL DEFAULT 0,
     caption TEXT NOT NULL DEFAULT '',
     PRIMARY KEY (project_id, media_id)
   );
   CREATE TABLE posts (
     id INTEGER PRIMARY KEY,
     slug TEXT NOT NULL UNIQUE,
     title TEXT NOT NULL,
     excerpt TEXT NOT NULL DEFAULT '',
     body TEXT NOT NULL DEFAULT '',
     cover_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
     tags TEXT NOT NULL DEFAULT '',
     status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
     published_at TEXT,
     seo_title TEXT NOT NULL DEFAULT '',
     seo_description TEXT NOT NULL DEFAULT '',
     focus_keyword TEXT NOT NULL DEFAULT '',
     canonical_url TEXT NOT NULL DEFAULT '',
     noindex INTEGER NOT NULL DEFAULT 0,
     created_at TEXT NOT NULL DEFAULT (datetime('now')),
     updated_at TEXT NOT NULL DEFAULT (datetime('now'))
   );
   CREATE TABLE settings (
     key TEXT PRIMARY KEY,
     value TEXT NOT NULL DEFAULT ''
   );
   CREATE INDEX posts_status_date ON posts(status, published_at);
   CREATE INDEX projects_status_sort ON projects(status, sort_order);`,
];

function migrate(db: Database.Database) {
  const version = db.pragma('user_version', { simple: true }) as number;
  for (let i = version; i < MIGRATIONS.length; i++) {
    db.transaction(() => {
      db.exec(MIGRATIONS[i]);
      db.pragma(`user_version = ${i + 1}`);
    })();
  }
  return version;
}

function open() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const db = new Database(path.join(DATA_DIR, 'site.db'));
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  const before = migrate(db);
  if (before === 0) seed(db);
  ensureAdminFromEnv(db);
  return db;
}

function ensureAdminFromEnv(db: Database.Database) {
  const count = (db.prepare('SELECT COUNT(*) c FROM users').get() as { c: number }).c;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (count === 0 && email && password && password.length >= 8) {
    db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, hashPassword(password));
  }
}

const g = globalThis as unknown as { __bsdb?: Database.Database };
export function db(): Database.Database {
  if (!g.__bsdb) g.__bsdb = open();
  return g.__bsdb;
}
