import { TRANSACTIONS_URL } from "./config";

async function request(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`Request failed: ${res.status} ${res.statusText}`);
  return res;
}

// بترجّع دايماً Array — لو الباك اند واقع أو رد غلط الصفحة ما بتعملش crash
export async function getTransactions() {
  try {
    const res = await request(TRANSACTIONS_URL);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Could not load transactions:", error);
    return [];
  }
}

export async function addTransaction(transaction) {
  await request(TRANSACTIONS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(transaction),
  });
}

export async function deleteTransaction(id) {
  await request(`${TRANSACTIONS_URL}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
