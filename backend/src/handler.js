"use strict";
/**
 * FinTrack API — خادم REST صغير بدون أي مكتبات خارجية.
 *   GET    /mydata            -> كل العمليات (فلترة ?type=income ، ترتيب ?_sort=date&_order=desc ، ?_limit=)
 *   GET    /mydata/:id        -> عملية واحدة
 *   POST   /mydata            -> إضافة عملية
 *   PUT    /mydata/:id        -> استبدال عملية
 *   PATCH  /mydata/:id        -> تعديل جزء من عملية
 *   DELETE /mydata/:id        -> حذف عملية
 * التخزين: ملف db.json افتراضياً، أو Upstash Redis لو متغيرات البيئة موجودة (شوف store.js).
 */
const crypto = require("crypto");
const createStore = require("./store");

const RESOURCE = "mydata";
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const MAX_BODY_BYTES = 100 * 1024;

const store = createStore();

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
      if (Buffer.isBuffer(req.body)) {
        try {
          return resolve(parseJsonString(req.body.toString("utf8")));
        } catch (e) {
          return reject(e);
        }
      }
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

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

async function newId() {
  for (let attempt = 0; attempt < 20; attempt++) {
    const id = crypto.randomBytes(attempt < 10 ? 2 : 4).toString("hex");
    if (!(await store.get(id))) return id;
  }
  return crypto.randomUUID();
}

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

/* ---------------------------- المسارات ---------------------------- */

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

    // نقبل المسار بالبادئة /api كمان (بعض إعدادات الاستضافة بتضيفها): /api/mydata = /mydata
    if (parts[0] === "api") parts.shift();

    // فحص الحالة (بيظهر نوع التخزين المستخدم)
    if (parts.length === 0 || (parts.length === 1 && parts[0] === "health")) {
      return send(res, 200, { status: "ok", resource: `/${RESOURCE}`, storage: store.name });
    }
    if (parts[0] !== RESOURCE || parts.length > 2) throw httpError(404, "Not found");

    const id = parts[1];

    switch (req.method) {
      case "GET": {
        if (id === undefined) return send(res, 200, listItems(await store.list(), url.searchParams));
        const item = await store.get(id);
        if (!item) throw httpError(404, "Not found");
        return send(res, 200, item);
      }
      case "POST": {
        if (id !== undefined) throw httpError(405, "Method not allowed");
        const body = await readJson(req);
        if (!isPlainObject(body)) throw httpError(400, "Body must be a JSON object");
        const hasId = body.id !== undefined && body.id !== null && body.id !== "";
        if (hasId && (await store.get(body.id))) {
          throw httpError(409, "An item with this id already exists");
        }
        const item = { ...body, id: hasId ? body.id : await newId() };
        await store.create(item);
        return send(res, 201, item);
      }
      case "PUT":
      case "PATCH": {
        if (id === undefined) throw httpError(405, "Method not allowed");
        const body = await readJson(req);
        if (!isPlainObject(body)) throw httpError(400, "Body must be a JSON object");
        const existing = await store.get(id);
        if (!existing) throw httpError(404, "Not found");
        const { id: ignored, ...fields } = body; // eslint-disable-line no-unused-vars
        const updated =
          req.method === "PUT"
            ? { ...fields, id: existing.id }
            : { ...existing, ...fields, id: existing.id };
        await store.update(id, updated);
        return send(res, 200, updated);
      }
      case "DELETE": {
        if (id === undefined) throw httpError(405, "Method not allowed");
        if (!(await store.remove(id))) throw httpError(404, "Not found");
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
