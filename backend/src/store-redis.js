"use strict";
// تخزين دائم على Upstash Redis عن طريق REST API (بدون أي مكتبات).
// كل عملية بتتخزن كحقل في Hash، فالإضافة والحذف المتزامنين ما بيبوّظوش بعض.
const fs = require("fs");
const path = require("path");

const HASH_KEY = "fintrack:mydata";
const SEEDED_KEY = "fintrack:seeded";
const SEED_FILE = path.join(__dirname, "..", "db.json");

module.exports = function createRedisStore({ url, token }) {
  const endpoint = url.replace(/\/+$/, "");

  async function cmd(...args) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args.map(String)),
      signal: AbortSignal.timeout(8000),
    });
    let data = null;
    try {
      data = await res.json();
    } catch (e) {
      /* رد مش JSON */
    }
    if (!res.ok || !data || data.error) {
      throw new Error(`Redis request failed: ${(data && data.error) || res.status}`);
    }
    return data.result;
  }

  // أول مرة بس: نحط العمليات الأولية من db.json
  let seeding = null;
  function ensureSeeded() {
    if (!seeding) {
      seeding = (async () => {
        const already = await cmd("EXISTS", SEEDED_KEY);
        if (Number(already) === 0) {
          let items = [];
          try {
            items = JSON.parse(fs.readFileSync(SEED_FILE, "utf8")).mydata || [];
          } catch (e) {
            /* مفيش seed */
          }
          if (items.length) {
            const args = ["HSET", HASH_KEY];
            items.forEach((item, i) => args.push(String(item.id), JSON.stringify({ ...item, _seq: i })));
            await cmd(...args);
          }
          await cmd("SET", SEEDED_KEY, "1");
        }
      })().catch((err) => {
        seeding = null; // نحاول تاني في الطلب الجاي
        throw err;
      });
    }
    return seeding;
  }

  // HGETALL ممكن يرجع Array مسطّحة أو Object حسب الإعدادات
  function toEntries(result) {
    if (Array.isArray(result)) {
      const out = [];
      for (let i = 0; i + 1 < result.length; i += 2) out.push([result[i], result[i + 1]]);
      return out;
    }
    if (result && typeof result === "object") return Object.entries(result);
    return [];
  }

  function decode(raw) {
    try {
      const { _seq, ...item } = JSON.parse(raw);
      return { item, seq: typeof _seq === "number" ? _seq : 0 };
    } catch (e) {
      return null;
    }
  }

  return {
    name: "redis",
    async list() {
      await ensureSeeded();
      const entries = toEntries(await cmd("HGETALL", HASH_KEY));
      return entries
        .map(([, raw]) => decode(raw))
        .filter(Boolean)
        .sort((a, b) => a.seq - b.seq)
        .map((x) => x.item);
    },
    async get(id) {
      await ensureSeeded();
      const raw = await cmd("HGET", HASH_KEY, id);
      const d = raw ? decode(raw) : null;
      return d ? d.item : null;
    },
    async create(item) {
      await ensureSeeded();
      await cmd("HSET", HASH_KEY, item.id, JSON.stringify({ ...item, _seq: Date.now() }));
      return item;
    },
    async update(id, item) {
      await ensureSeeded();
      const raw = await cmd("HGET", HASH_KEY, id);
      const d = raw ? decode(raw) : null;
      if (!d) return null;
      await cmd("HSET", HASH_KEY, id, JSON.stringify({ ...item, _seq: d.seq }));
      return item;
    },
    async remove(id) {
      await ensureSeeded();
      return Number(await cmd("HDEL", HASH_KEY, id)) > 0;
    },
  };
};
