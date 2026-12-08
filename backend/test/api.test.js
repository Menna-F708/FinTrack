"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const { EventEmitter } = require("events");

// نشتغل على نسخة مؤقتة من الداتا عشان الاختبار ما يلمسش db.json الأصلي
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fintrack-test-"));
const tmpDb = path.join(tmpDir, "db.json");
fs.copyFileSync(path.join(__dirname, "..", "db.json"), tmpDb);
process.env.DB_FILE = tmpDb;

const handler = require("../src/handler");

let server;
let base;
test.before(async () => {
  server = http.createServer(handler);
  await new Promise((r) => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => {
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const json = async (res) => ({ status: res.status, body: await res.json().catch(() => null), headers: res.headers });

test("health check", async () => {
  const r = await json(await fetch(`${base}/health`));
  assert.equal(r.status, 200);
  assert.equal(r.body.status, "ok");
});

test("GET /mydata returns the seeded transactions as an array", async () => {
  const r = await json(await fetch(`${base}/mydata`));
  assert.equal(r.status, 200);
  assert.ok(Array.isArray(r.body));
  assert.equal(r.body.length, 5);
  assert.ok(r.body.every((t) => t.id && t.type));
});

test("the /api prefix is accepted too (hosting rewrites)", async () => {
  const list = await json(await fetch(`${base}/api/mydata`));
  assert.equal(list.status, 200);
  assert.ok(Array.isArray(list.body));
  const root = await json(await fetch(`${base}/api`));
  assert.equal(root.body.status, "ok");
  const created = await json(
    await fetch(`${base}/api/mydata`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Nametranszction: "via-api-prefix", Price: 1, type: "income" }),
    }),
  );
  assert.equal(created.status, 201);
  await fetch(`${base}/api/mydata/${created.body.id}`, { method: "DELETE" });
});

test("CORS headers are present", async () => {
  const r = await fetch(`${base}/mydata`);
  assert.equal(r.headers.get("access-control-allow-origin"), "*");
  const pre = await fetch(`${base}/mydata`, { method: "OPTIONS" });
  assert.equal(pre.status, 204);
  assert.match(pre.headers.get("access-control-allow-methods"), /DELETE/);
  assert.match(pre.headers.get("access-control-allow-headers"), /Content-Type/);
});

test("filtering, sorting and limit", async () => {
  const all = (await json(await fetch(`${base}/mydata`))).body;
  const incomeCount = all.filter((t) => t.type === "income").length;
  const f = await json(await fetch(`${base}/mydata?type=income`));
  assert.equal(f.body.length, incomeCount);
  assert.ok(f.body.every((t) => t.type === "income"));

  const s = await json(await fetch(`${base}/mydata?_sort=Price&_order=desc&_limit=2`));
  assert.equal(s.body.length, 2);
  assert.ok(Number(s.body[0].Price) >= Number(s.body[1].Price));
});

test("POST creates a transaction exactly like the frontend sends it", async () => {
  const payload = {
    date: "2026-12-07",
    Nametranszction: "Coffee",
    Price: "45",
    Category: "Food",
    Notes: "test",
    type: "expense",
  };
  const created = await json(
    await fetch(`${base}/mydata`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),
  );
  assert.equal(created.status, 201);
  assert.match(String(created.body.id), /^[0-9a-f]{4,}$/);
  assert.equal(created.body.Nametranszction, "Coffee");

  const again = await json(await fetch(`${base}/mydata/${created.body.id}`));
  assert.equal(again.status, 200);
  assert.deepEqual(again.body, created.body);

  const all = (await json(await fetch(`${base}/mydata`))).body;
  assert.equal(all.length, 6);
});

test("data is really persisted to the file", () => {
  const onDisk = JSON.parse(fs.readFileSync(tmpDb, "utf8"));
  assert.equal(onDisk.mydata.length, 6);
});

test("PATCH merges and PUT replaces", async () => {
  const all = (await json(await fetch(`${base}/mydata`))).body;
  const target = all[0];
  const patched = await json(
    await fetch(`${base}/mydata/${target.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Notes: "patched", id: "ignored" }),
    }),
  );
  assert.equal(patched.status, 200);
  assert.equal(patched.body.Notes, "patched");
  assert.equal(patched.body.id, target.id);
  assert.equal(patched.body.Price, target.Price);

  const put = await json(
    await fetch(`${base}/mydata/${target.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Nametranszction: "Replaced" }),
    }),
  );
  assert.equal(put.body.Nametranszction, "Replaced");
  assert.equal(put.body.Price, undefined);
  assert.equal(put.body.id, target.id);
});

test("DELETE removes the item, then 404", async () => {
  const all = (await json(await fetch(`${base}/mydata`))).body;
  const target = all[all.length - 1];
  const del = await json(await fetch(`${base}/mydata/${target.id}`, { method: "DELETE" }));
  assert.equal(del.status, 200);
  const after = await json(await fetch(`${base}/mydata/${target.id}`));
  assert.equal(after.status, 404);
  const delAgain = await json(await fetch(`${base}/mydata/${target.id}`, { method: "DELETE" }));
  assert.equal(delAgain.status, 404);
  const left = (await json(await fetch(`${base}/mydata`))).body;
  assert.equal(left.length, all.length - 1);
});

test("error handling: bad JSON, non-object body, duplicate id, unknown route, wrong method", async () => {
  const bad = await json(
    await fetch(`${base}/mydata`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" }),
  );
  assert.equal(bad.status, 400);

  const arr = await json(
    await fetch(`${base}/mydata`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "[1,2]" }),
  );
  assert.equal(arr.status, 400);

  const existing = (await json(await fetch(`${base}/mydata`))).body[0];
  const dup = await json(
    await fetch(`${base}/mydata`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: existing.id }),
    }),
  );
  assert.equal(dup.status, 409);

  assert.equal((await json(await fetch(`${base}/nope`))).status, 404);
  assert.equal((await json(await fetch(`${base}/mydata/a/b`))).status, 404);
  assert.equal((await json(await fetch(`${base}/mydata`, { method: "DELETE" }))).status, 405);
  assert.equal((await json(await fetch(`${base}/mydata/${existing.id}`, { method: "POST" }))).status, 405);
});

test("oversized body is rejected with 413", async () => {
  const big = JSON.stringify({ blob: "x".repeat(200 * 1024) });
  const r = await json(
    await fetch(`${base}/mydata`, { method: "POST", headers: { "Content-Type": "application/json" }, body: big }),
  );
  assert.equal(r.status, 413);
});

test("works with a pre-parsed body (Vercel style: req.body already set)", async () => {
  const req = Object.assign(new EventEmitter(), {
    method: "POST",
    url: "/mydata",
    headers: {},
    body: { Nametranszction: "Vercel", Price: 10, type: "income" },
  });
  const chunks = [];
  const res = {
    headers: {},
    statusCode: 0,
    setHeader(k, v) {
      this.headers[k] = v;
    },
    end(data) {
      chunks.push(data);
      this.done();
    },
  };
  await new Promise((resolve) => {
    res.done = resolve;
    handler(req, res);
  });
  assert.equal(res.statusCode, 201);
  const body = JSON.parse(chunks.join(""));
  assert.equal(body.Nametranszction, "Vercel");
  assert.ok(body.id);
});
