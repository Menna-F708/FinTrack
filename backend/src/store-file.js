"use strict";
// تخزين في ملف JSON — للتشغيل المحلي وللسيرفرات العادية.
// على Vercel الملفات مؤقتة (بتتمسح وبتختلف من نسخة للتانية)، فاستخدم Redis (store-redis.js).
const fs = require("fs");
const os = require("os");
const path = require("path");

const RESOURCE = "mydata";
const SEED_FILE = path.join(__dirname, "..", "db.json");
const DB_FILE =
  process.env.DB_FILE ||
  (process.env.VERCEL ? path.join(os.tmpdir(), "fintrack-db.json") : SEED_FILE);

function ensureDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    if (fs.existsSync(SEED_FILE)) fs.copyFileSync(SEED_FILE, DB_FILE);
    else fs.writeFileSync(DB_FILE, JSON.stringify({ [RESOURCE]: [] }, null, 2));
  }
}

function readDb() {
  ensureDb();
  let db;
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch (e) {
    db = {};
  }
  if (!db || typeof db !== "object" || Array.isArray(db)) db = {};
  if (!Array.isArray(db[RESOURCE])) db[RESOURCE] = [];
  return db;
}

function writeDb(db) {
  // كتابة آمنة: ملف مؤقت ثم إعادة تسمية
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

module.exports = function createFileStore() {
  const find = (items, id) => items.findIndex((i) => String(i.id) === String(id));
  return {
    name: "file",
    async list() {
      return readDb()[RESOURCE];
    },
    async get(id) {
      const items = readDb()[RESOURCE];
      const index = find(items, id);
      return index === -1 ? null : items[index];
    },
    async create(item) {
      const db = readDb();
      db[RESOURCE].push(item);
      writeDb(db);
      return item;
    },
    async update(id, item) {
      const db = readDb();
      const index = find(db[RESOURCE], id);
      if (index === -1) return null;
      db[RESOURCE][index] = item;
      writeDb(db);
      return item;
    },
    async remove(id) {
      const db = readDb();
      const index = find(db[RESOURCE], id);
      if (index === -1) return false;
      db[RESOURCE].splice(index, 1);
      writeDb(db);
      return true;
    },
  };
};
