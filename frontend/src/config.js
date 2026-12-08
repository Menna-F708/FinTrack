// عنوان الباك اند (FinTrack API).
// محلياً: http://localhost:3200 — وعلى Vercel بتظبطه من Environment Variables
// باسم REACT_APP_API_URL (من غير "/" في الآخر).
const rawUrl = process.env.REACT_APP_API_URL || "http://localhost:3200";

export const API_URL = rawUrl.replace(/\/+$/, "");
export const TRANSACTIONS_URL = `${API_URL}/mydata`;
