// DompetKeluarga — router hash dan pengikat kontrol. Semua rute lewat tautan;
// tambah/hapus transaksi, filter, tandai tagihan, dan pengaturan benar-benar
// mengubah state dan langsung merender ulang halaman.
import { loadState, saveState, resetState, addTransaction, deleteTransaction, toggleBill, setBudget } from "./store.js";
import { renderDashboard, renderTransactions, renderBudgets, renderBills, renderReport, renderSettings, afterRender } from "./views.js";

let state = loadState();
const view = document.getElementById("view");

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, query] = raw.split("?");
  return { route: path || "", query: query || "" };
}

function render() {
  const { route, query } = parseHash();
  const routes = {
    "": renderDashboard,
    transaksi: (s) => renderTransactions(s, query),
    anggaran: renderBudgets,
    tagihan: renderBills,
    laporan: renderReport,
    pengaturan: renderSettings,
  };
  const fn = routes[route] || renderDashboard;
  const key = route || "dashboard";
  view.innerHTML = fn(state);
  document.querySelectorAll(".mainnav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === key);
  });
  document.getElementById("monthLabel").textContent = state.month;
  afterRender(state, key);
  bindControls(route);
  window.scrollTo(0, 0);
}

function bindControls(route) {
  const txForm = document.getElementById("txForm");
  if (txForm) {
    txForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(txForm);
      const amount = Math.round(Number(data.get("amount")));
      if (!amount || amount <= 0) return;
      addTransaction(state, {
        date: String(data.get("date") || "2026-11-26"),
        kind: data.get("kind") === "in" ? "in" : "out",
        category: String(data.get("category")),
        note: String(data.get("note")).trim() || "Transaksi tanpa keterangan",
        amount,
      });
      location.hash = "#/transaksi";
    });
  }
  const filterForm = document.getElementById("filterForm");
  if (filterForm) {
    filterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(filterForm);
      const params = new URLSearchParams();
      for (const [k, v] of data.entries()) if (v) params.set(k, v);
      location.hash = "#/transaksi" + (params.toString() ? "?" + params.toString() : "");
    });
  }
  view.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (window.confirm("Hapus transaksi ini?")) {
        deleteTransaction(state, btn.dataset.delete);
        render();
      }
    });
  });
  view.querySelectorAll("[data-bill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleBill(state, btn.dataset.bill);
      render();
    });
  });
  const settingsForm = document.getElementById("settingsForm");
  if (settingsForm) {
    settingsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(settingsForm);
      state.householdName = String(data.get("householdName")).trim() || state.householdName;
      state.month = String(data.get("month")).trim() || state.month;
      saveState(state);
      render();
    });
  }
  const budgetForm = document.getElementById("budgetForm");
  if (budgetForm) {
    budgetForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(budgetForm);
      const target = Math.round(Number(data.get("target")));
      if (target >= 0) {
        setBudget(state, String(data.get("category")), target);
        location.hash = "#/anggaran";
      }
    });
  }
  const resetBtn = document.getElementById("resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (window.confirm("Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.")) {
        state = resetState();
        render();
      }
    });
  }
}

window.addEventListener("hashchange", render);
render();
