// Penyimpanan state DompetKeluarga di localStorage (kunci "dompetkeluarga-v1").
// Tanpa localStorage situs tetap jalan dari data contoh; perubahan pengguna
// menimpa data contoh dan bertahan saat halaman dimuat ulang.
import { SEED_TRANSACTIONS, SEED_BILLS, BUDGETS, HOUSEHOLD } from "./data.js";

const KEY = "dompetkeluarga-v1";

export function defaultState() {
  return {
    householdName: HOUSEHOLD.name,
    month: HOUSEHOLD.month,
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
    budgets: BUDGETS.map((b) => ({ ...b })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.bills)) return defaultState();
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh/diblokir: situs tetap jalan di memori sesi ini.
  }
}

export function resetState() {
  localStorage.removeItem(KEY);
  return defaultState();
}

export function addTransaction(state, tx) {
  const id = "t" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  const item = { id, ...tx };
  state.transactions.push(item);
  saveState(state);
  return item;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function toggleBill(state, id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) {
    bill.paid = !bill.paid;
    saveState(state);
  }
  return bill;
}

export function setBudget(state, category, target) {
  const row = state.budgets.find((b) => b.category === category);
  if (row) row.target = target;
  else state.budgets.push({ category, target });
  saveState(state);
}

export function totalIncome(state) {
  return state.transactions.filter((t) => t.kind === "in").reduce((s, t) => s + t.amount, 0);
}

export function totalExpense(state) {
  return state.transactions.filter((t) => t.kind === "out").reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory(state) {
  const map = {};
  for (const t of state.transactions) {
    if (t.kind !== "out") continue;
    map[t.category] = (map[t.category] || 0) + t.amount;
  }
  return map;
}

export function formatRupiah(n) {
  return "Rp" + Number(n).toLocaleString("id-ID");
}

export function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}
