"use strict";
// بيحاكي Upstash Redis REST API (POST بـ ["COMMAND", ...args]) ويختبر الباك اند عليه،
// بما فيه سيناريو Vercel: أكتر من نسخة (instance) شغالة مع بعض وإعادة تشغيل (cold start).
const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("http");
const path = require("path");

/* ------------ Redis REST مزيّف ------------ */
const TOKEN = "secret-token";
const hashes = new Map();
const strings = new Map();
let objectShape = false;
let requests = 0;

function runCommand([name, ...args]) {
  switch (String(name).toUpperCase()) {
    case "EXISTS":
      return args.filter((k) => strings.has(k) || hashes.has(k)).length;
    case "SET":
      strings.set(args[0], args[1]);
      return "OK";
    case "HSET": {
      const h = hashes.get(args[0]) || new Map();
      let added = 0;
      for (let i = 1; i < args.length; i += 2) {
        if (!h.has(args[i])) added++;
        h.set(args[i], args[i + 1]);
      }
      hashes.set(args[0], h);
      return added;
    }
    case "HGET":
      return (hashes.get(args[0]) || new Map()).get(args[1]) ?? null;
    case "HGETALL": {
      const h = hashes.get(args[0]) || new Map();
      if (objectShape) return Object.fromEntries(h);
      return [...h.entries()].flat();
    }
    case "HDEL": {
      const h = hashes.get(args[0]);
      return h && h.delete(args[1]) ? 1 : 0;
    }
    default:
      throw new Error(`ERR unknown command '${name}'`);
  }
}

const fake = http.createServer((req, res) => {
  requests++;
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    res.setHeader("Content-Type", "application/json");
    if (req.headers.authorization !== `Bearer ${TOKEN}`) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: "Unauthorized" }));
    }
    try {
      res.end(JSON.stringify({ result: runCommand(JSON.parse(body)) }));
    } catch (e) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: e.message }));
    }
  });
});

let fakeUrl;
test.before(async () => {
  await new Promise((r) => fake.listen(0, "127.0.0.1", r));
  fakeUrl = `http://127.0.0.1:${fake.address().port}`;
  process.env.UPSTASH_REDIS_REST_URL = fakeUrl;
  process.env.UPSTASH_REDIS_REST_TOKEN = TOKEN;
});
test.after(() => fake.close());

/* ------------ "نسخة" جديدة من الباك اند (زي cold start) ------------ */
async function newInstance() {
  for (const key of Object.keys(require.cache)) {
    if (key.includes(`${path.sep}backend${path.sep}src${path.sep}`)) delete require.cache[key];
  }
  const handler = require("../src/handler");
  const server = http.createServer(handler);
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (p, opts) => {
    const res = await fetch(base + p, opts);
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  return { base, call, close: () => new Promise((r) => server.close(r)) };
}
const post = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

let A;
let B;

test("health reports redis storage", async () => {
  A = await newInstance();
  const r = await A.call("/");
  assert.equal(r.status, 200);
  assert.equal(r.body.storage, "redis");
});

test("first request seeds the 5 original transactions once", async () => {
  const r = await A.call("/mydata");
  assert.equal(r.status, 200);
  assert.equal(r.body.length, 5);
  assert.ok(r.body.every((t) => t.id && !("_seq" in t)), "internal _seq must not leak");
});

test("POST on instance A is visible on a brand-new instance B (the Vercel bug)", async () => {
  const created = await A.call("/mydata", post({ Nametranszction: "Coffee", Price: "45", type: "expense", Category: "Food" }));
  assert.equal(created.status, 201);
  B = await newInstance(); // cold start: ذاكرة جديدة تماماً
  const list = await B.call("/mydata");
  assert.equal(list.body.length, 6);
  const found = list.body.find((t) => t.id === created.body.id);
  assert.equal(found.Nametranszction, "Coffee");
  assert.equal(list.body[list.body.length - 1].id, created.body.id, "new items come last (insertion order)");
});

test("DELETE persists across instances and seeding does not bring the item back", async () => {
  const list = (await A.call("/mydata")).body;
  const victim = list[0];
  assert.equal((await A.call(`/mydata/${victim.id}`, { method: "DELETE" })).status, 200);
  const C = await newInstance();
  const after = (await C.call("/mydata")).body;
  assert.equal(after.length, 5);
  assert.ok(!after.some((t) => t.id === victim.id));
  assert.equal((await C.call(`/mydata/${victim.id}`)).status, 404);
  assert.equal((await C.call(`/mydata/${victim.id}`, { method: "DELETE" })).status, 404);
  await C.close();
});

test("PATCH / PUT keep id and ordering", async () => {
  const before = (await A.call("/mydata")).body;
  const target = before[1];
  const p = await A.call(`/mydata/${target.id}`, { ...post({ Notes: "patched" }), method: "PATCH" });
  assert.equal(p.body.Notes, "patched");
  assert.equal(p.body.Price, target.Price);
  const u = await B.call(`/mydata/${target.id}`, { ...post({ Nametranszction: "Replaced" }), method: "PUT" });
  assert.equal(u.body.Nametranszction, "Replaced");
  assert.equal(u.body.id, target.id);
  const after = (await A.call("/mydata")).body;
  assert.equal(after[1].id, target.id, "position is unchanged after update");
  assert.equal(after[1].Nametranszction, "Replaced");
});

test("parallel writes from two instances are all kept (no lost updates)", async () => {
  const startCount = (await A.call("/mydata")).body.length;
  await Promise.all(
    Array.from({ length: 20 }, (_, i) =>
      (i % 2 ? A : B).call("/mydata", post({ Nametranszction: `p${i}`, Price: i, type: "income" })),
    ),
  );
  const list = (await A.call("/mydata")).body;
  assert.equal(list.length, startCount + 20);
  assert.equal(new Set(list.map((t) => t.id)).size, list.length, "ids are unique");
});

test("filtering and 404/409 still work on redis storage", async () => {
  const income = (await A.call("/mydata?type=income")).body;
  assert.ok(income.length > 0 && income.every((t) => t.type === "income"));
  assert.equal((await A.call("/mydata/nope")).status, 404);
  const existing = (await A.call("/mydata")).body[0];
  assert.equal((await A.call("/mydata", post({ id: existing.id }))).status, 409);
});

test("works when HGETALL answers with an object instead of an array", async () => {
  objectShape = true;
  const list = (await A.call("/mydata")).body;
  assert.ok(list.length > 5);
  objectShape = false;
});

test("a wrong token gives a clean 500 JSON error (no crash)", async () => {
  process.env.UPSTASH_REDIS_REST_TOKEN = "wrong";
  const bad = await newInstance();
  const r = await bad.call("/mydata");
  assert.equal(r.status, 500);
  assert.deepEqual(r.body, { error: "Internal server error" });
  await bad.close();
  process.env.UPSTASH_REDIS_REST_TOKEN = TOKEN;
});

test("seeding happens only once (flag stored in redis)", async () => {
  assert.equal(strings.get("fintrack:seeded"), "1");
  await A.close();
  await B.close();
  assert.ok(requests > 0);
});
