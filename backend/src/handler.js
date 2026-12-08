"use strict";
/**
 * FinTrack API — خادم REST صغير بدون أي مكتبات خارجية.
 * بيدعم نفس شكل json-server اللي الفرونت كان بيستخدمه:
 *   GET    /mydata            -> كل العمليات (فلترة بـ ?type=income ، وترتيب بـ ?_sort=date&_order=desc)
 *   GET    /mydata/:id        -> عملية واحدة
 *   POST   /mydata            -> إضافة عملية
 *   PUT    /mydata/:id        -> استبدال عملية
 *   PATCH  /mydata/:id        -> تعديل جزء من عملية
 *   DELETE /mydata/:id        -> حذف عملية
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");

const RESOURCE = "mydata";
const SEED_FILE = path.join(__dirname, "..", "db.json");
// على Vercel الملفات للقراءة فقط ما عدا /tmp، فبننسخ الداتا الأولية هناك.
const DB_FILE =
  process.env.DB_FILE ||
  (process.env.VERCEL ? path.join(os.tmpdir(), "fintrack-db.json") : SEED_FILE);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const MAX_BODY_BYTES = 100 * 1024;

/* ---------------------------- التخزين ---------------------------- */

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
  // كتابة آمنة: ملف مؤقت ثم إعادة تسمية، عشان الملف ما يتبوظش لو العملية اتقطعت
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function newId(items) {
  const used = new Set(items.map((i) => String(i.id)));
  for (let attempt = 0; attempt < 20; attempt++) {
    const id = crypto.randomBytes(attempt < 10 ? 2 : 4).toString("hex");
    if (!used.has(id)) return id;
  }
  return crypto.randomUUID();
}

/* ---------------------------- أدوات HTTP ---------------------------- */

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  if (ALLOWED_ORIGIN !== "*") res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Max-Age", "86400");
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function parseJsonString(raw) {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw httpError(400, "Invalid JSON body");
  }
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    // Vercel بيقرأ الـ body لوحده ويحطه في req.body
    if (req.body !== undefined && req.body !== null) {
      if (Buffer.isBuffer(req.body)) return resolve(parseJsonString(req.body.toString("utf8")));
      if (typeof req.body === "string") {
        try {
          return resolve(parseJsonString(req.body));
        } catch (e) {
          return reject(e);
        }
      }
      return resolve(req.body);
    }
    const chunks = [];
    let size = 0;
    let failed = false;
    req.on("data", (chunk) => {
      if (failed) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        failed = true;
        return reject(httpError(413, "Request body too large"));
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (failed) return;
      try {
        resolve(parseJsonString(Buffer.concat(chunks).toString("utf8")));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/* ---------------------------- المسارات ---------------------------- */

function listItems(items, params) {
  let result = items.slice();
  for (const [key, value] of params.entries()) {
    if (key.startsWith("_")) continue;
    result = result.filter((item) => String(item[key]) === value);
  }
  const sortKey = params.get("_sort");
  if (sortKey) {
    const dir = params.get("_order") === "desc" ? -1 : 1;
    result.sort((a, b) => {
      const x = a[sortKey];
      const y = b[sortKey];
      if (x === y) return 0;
      if (x === undefined) return 1;
      if (y === undefined) return -1;
      return (x > y ? 1 : -1) * dir;
    });
  }
  const limit = Number(params.get("_limit"));
  if (Number.isInteger(limit) && limit > 0) result = result.slice(0, limit);
  return result;
}

async function handler(req, res) {
  setCors(res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }

  try {
    const url = new URL(req.url, "http://localhost");
    let parts;
    try {
      parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    } catch (e) {
      throw httpError(400, "Bad request path");
    }

    // فحص الحالة
    if (parts.length === 0 || (parts.length === 1 && parts[0] === "health")) {
      return send(res, 200, { status: "ok", resource: `/${RESOURCE}` });
    }
    if (parts[0] !== RESOURCE || parts.length > 2) throw httpError(404, "Not found");

    const id = parts[1];
    const db = readDb();
    const items = db[RESOURCE];
    const index = id === undefined ? -1 : items.findIndex((i) => String(i.id) === id);

    switch (req.method) {
      case "GET": {
        if (id === undefined) return send(res, 200, listItems(items, url.searchParams));
        if (index === -1) throw httpError(404, "Not found");
        return send(res, 200, items[index]);
      }
      case "POST": {
        if (id !== undefined) throw httpError(405, "Method not allowed");
        const body = await readJson(req);
        if (!isPlainObject(body)) throw httpError(400, "Body must be a JSON object");
        const hasId = body.id !== undefined && body.id !== null && body.id !== "";
        if (hasId && items.some((i) => String(i.id) === String(body.id))) {
          throw httpError(409, "An item with this id already exists");
        }
        const item = { ...body, id: hasId ? body.id : newId(items) };
        items.push(item);
        writeDb(db);
        return send(res, 201, item);
      }
      case "PUT":
      case "PATCH": {
        if (id === undefined) throw httpError(405, "Method not allowed");
        const body = await readJson(req);
        if (!isPlainObject(body)) throw httpError(400, "Body must be a JSON object");
        if (index === -1) throw httpError(404, "Not found");
        const { id: _ignored, ...fields } = body;
        items[index] =
          req.method === "PUT"
            ? { ...fields, id: items[index].id }
            : { ...items[index], ...fields, id: items[index].id };
        writeDb(db);
        return send(res, 200, items[index]);
      }
      case "DELETE": {
        if (id === undefined) throw httpError(405, "Method not allowed");
        if (index === -1) throw httpError(404, "Not found");
        items.splice(index, 1);
        writeDb(db);
        return send(res, 200, {});
      }
      default:
        throw httpError(405, "Method not allowed");
    }
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    return send(res, status, { error: status === 500 ? "Internal server error" : err.message });
  }
}

module.exports = handler;
