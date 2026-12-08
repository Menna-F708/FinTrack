"use strict";
// بنختار نوع التخزين حسب متغيرات البيئة:
//   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN  (أو KV_REST_API_URL + KV_REST_API_TOKEN)  → Redis (دائم)
//   غير كده → ملف db.json
const createFileStore = require("./store-file");
const createRedisStore = require("./store-redis");

module.exports = function createStore() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (url && token) return createRedisStore({ url, token });
  return createFileStore();
};
