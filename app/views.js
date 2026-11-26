// Tampilan tiap halaman DompetKeluarga (hash-route). Semua angka dihitung dari
// state — tambah transaksi langsung mengubah dashboard, anggaran, dan laporan.
import { CATEGORIES, MONTHLY_HISTORY, categoryLabel, categoryColor } from "./data.js";
import { totalIncome, totalExpense, spentByCategory, formatRupiah, formatDate } from "./store.js";
import { drawDonut, drawBars } from "./charts.js";

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function summaryCards(state) {
  const inc = totalIncome(state);
  const exp = totalExpense(state);
  const bal = inc - exp;
  const savingRate = inc > 0 ? Math.round(((inc - exp) / inc) * 100) : 0;
  return `<section class="grid grid-3" aria-label="Ringkasan bulan ini">
    <div class="card"><div class="stat-label">Pemasukan</div><div class="stat-num up">${formatRupiah(inc)}</div>
      <div class="muted">Gaji + usaha sampingan, ${esc(state.month)}</div></div>
    <div class="card"><div class="stat-label">Pengeluaran</div><div class="stat-num down">${formatRupiah(exp)}</div>
      <div class="muted">${state.transactions.filter((t) => t.kind === "out").length} transaksi tercatat</div></div>
    <div class="card"><div class="stat-label">Sisa / Saldo</div><div class="stat-num">${formatRupiah(bal)}</div>
      <div class="muted">Tingkat menabung: <strong>${savingRate}%</strong> dari pemasukan</div></div>
  </section>`;
}

function budgetRows(state, limit) {
  const spent = spentByCategory(state);
  const rows = state.budgets.map((b) => ({ ...b, spent: spent[b.category] || 0 }));
  const shown = limit ? rows.slice(0, limit) : rows;
  return shown.map((r) => {
    const pct = r.target > 0 ? Math.round((r.spent / r.target) * 100) : 0;
    const cls = pct > 100 ? "over" : pct >= 85 ? "warn" : "";
    const status = pct > 100 ? `Lewat ${formatRupiah(r.spent - r.target)}` : `${pct}% terpakai`;
    return `<div class="budget-row">
      <div><strong>${esc(categoryLabel(r.category))}</strong><br><span class="muted small">${formatRupiah(r.spent)} dari ${formatRupiah(r.target)}</span></div>
      <div class="bar-track" role="img" aria-label="${esc(categoryLabel(r.category))} ${pct} persen terpakai"><div class="bar-fill ${cls}" style="width:${Math.min(pct, 100)}%"></div></div>
      <div class="small"><strong>${status}</strong></div>
    </div>`;
  }).join("");
}

export function renderDashboard(state) {
  const spent = spentByCategory(state);
  const slices = CATEGORIES.map((c) => ({ label: c.label, value: spent[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  return `<h1>Dashboard — ${esc(state.month)}</h1>
  <p class="muted">Selamat datang, ${esc(state.householdName)}. Ini ringkasan uang keluarga bulan ini — semua angka dihitung dari transaksi yang tercatat.</p>
  ${summaryCards(state)}
  <div class="grid grid-2" style="margin-top:1rem">
    <section class="card"><h2>Pengeluaran per kategori</h2>
      <div class="chart-wrap"><canvas id="donut" width="220" height="220" role="img" aria-label="Diagram donat pengeluaran per kategori"></canvas>
      <ul class="legend">${slices.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)} — <strong>${formatRupiah(s.value)}</strong></li>`).join("")}</ul></div>
      <p><a href="#/anggaran">Lihat semua anggaran →</a></p></section>
    <section class="card"><h2>Tagihan belum dibayar</h2>
      ${unpaid.length === 0 ? `<div class="notice good">Semua tagihan bulan ini sudah lunas. Bagus!</div>`
        : `<p><strong>${unpaid.length} tagihan</strong> menunggu, total <strong>${formatRupiah(unpaidTotal)}</strong>.</p>
           <ul>${unpaid.map((b) => `<li>${esc(b.name)} — ${formatRupiah(b.amount)} (jatuh tempo tgl ${b.dueDay})</li>`).join("")}</ul>`}
      <p><a href="#/tagihan">Buka daftar tagihan →</a></p></section>
  </div>
  <section class="card" style="margin-top:1rem"><h2>Transaksi terbaru</h2>
    <table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>
    ${recent.map((t) => `<tr><td>${formatDate(t.date)}</td><td>${esc(t.note)}</td><td><span class="tag ${t.kind === "out" ? "out" : ""}">${esc(categoryLabel(t.category))}</span></td><td class="num ${t.kind === "in" ? "up" : "down"}">${t.kind === "in" ? "+" : "−"}${formatRupiah(t.amount)}</td></tr>`).join("")}
    </tbody></table>
    <p><a href="#/transaksi">Lihat semua transaksi →</a> · <a href="#/transaksi?baru=1">Tambah transaksi →</a></p></section>`;
}

export function renderTransactions(state, query) {
  const params = new URLSearchParams(query || "");
  const showForm = params.get("baru") === "1";
  const fCat = params.get("kategori") || "";
  const fKind = params.get("jenis") || "";
  const fText = (params.get("cari") || "").toLowerCase();
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (fCat) list = list.filter((t) => t.category === fCat);
  if (fKind) list = list.filter((t) => t.kind === fKind);
  if (fText) list = list.filter((t) => t.note.toLowerCase().includes(fText));
  const inc = list.filter((t) => t.kind === "in").reduce((s, t) => s + t.amount, 0);
  const exp = list.filter((t) => t.kind === "out").reduce((s, t) => s + t.amount, 0);
  return `<h1>Transaksi</h1>
  <p class="muted">Semua pemasukan dan pengeluaran ${esc(state.month)} — ${list.length} dari ${state.transactions.length} transaksi ditampilkan. Pemasukan terfilter: <strong>${formatRupiah(inc)}</strong> · Pengeluaran terfilter: <strong>${formatRupiah(exp)}</strong>.</p>
  ${showForm ? `<section class="card" id="form-transaksi"><h2>Tambah transaksi baru</h2>
    <form id="txForm"><div class="form-grid">
      <div class="field"><label for="f-tanggal">Tanggal</label><input id="f-tanggal" name="date" type="date" value="2026-11-26" required></div>
      <div class="field"><label for="f-jenis">Jenis</label><select id="f-jenis" name="kind"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></div>
      <div class="field"><label for="f-kategori">Kategori</label><select id="f-kategori" name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</select></div>
      <div class="field"><label for="f-jumlah">Jumlah (Rp)</label><input id="f-jumlah" name="amount" type="number" min="1000" step="1000" placeholder="contoh: 150000" required></div>
    </div>
    <div class="field"><label for="f-keterangan">Keterangan</label><input id="f-keterangan" name="note" type="text" maxlength="120" placeholder="contoh: Belanja sayur di pasar" required></div>
    <button class="btn btn-primary" type="submit">Simpan transaksi</button>
    <a class="btn" href="#/transaksi">Batal</a></form></section>` : ""}
  <form class="toolbar" id="filterForm" method="get" action="#/transaksi">
    <div class="field"><label for="flt-kategori">Kategori</label><select id="flt-kategori" name="kategori"><option value="">Semua kategori</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${fCat === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}</select></div>
    <div class="field"><label for="flt-jenis">Jenis</label><select id="flt-jenis" name="jenis"><option value="">Semua</option><option value="in" ${fKind === "in" ? "selected" : ""}>Pemasukan</option><option value="out" ${fKind === "out" ? "selected" : ""}>Pengeluaran</option></select></div>
    <div class="field"><label for="flt-cari">Cari keterangan</label><input id="flt-cari" name="cari" type="search" value="${esc(params.get("cari") || "")}" placeholder="contoh: pasar"></div>
    <button class="btn" type="submit">Terapkan filter</button>
    <a class="btn" href="#/transaksi">Reset</a>
  </form>
  <section class="card"><table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead><tbody>
  ${list.length === 0 ? `<tr><td colspan="5" class="muted">Tidak ada transaksi yang cocok dengan filter. Coba ubah filter atau <a href="#/transaksi?baru=1">tambah transaksi baru</a>.</td></tr>` : ""}
  ${list.map((t) => `<tr><td>${formatDate(t.date)}</td><td>${esc(t.note)}</td><td><span class="tag ${t.kind === "out" ? "out" : ""}">${esc(categoryLabel(t.category))}</span></td><td class="num ${t.kind === "in" ? "up" : "down"}">${t.kind === "in" ? "+" : "−"}${formatRupiah(t.amount)}</td><td><button class="btn btn-danger btn-small" data-delete="${t.id}" type="button">Hapus</button></td></tr>`).join("")}
  </tbody></table></section>`;
}

export function renderBudgets(state) {
  const spent = spentByCategory(state);
  const totalTarget = state.budgets.reduce((s, b) => s + b.target, 0);
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);
  const over = state.budgets.filter((b) => (spent[b.category] || 0) > b.target);
  return `<h1>Anggaran per kategori</h1>
  <p class="muted">Target bulanan ${esc(state.month)}: total <strong>${formatRupiah(totalTarget)}</strong>, sudah terpakai <strong>${formatRupiah(totalSpent)}</strong>. ${over.length > 0 ? `<strong class="down">${over.length} kategori melewati target:</strong> ${over.map((b) => esc(categoryLabel(b.category))).join(", ")}.` : "Belum ada kategori yang melewati target."}</p>
  ${over.length > 0 ? `<div class="notice">Kategori yang lewat target patut dicek dulu minggu ini — kurangi jajan dan belanja tak perlu sebelum akhir bulan.</div>` : `<div class="notice good">Semua kategori masih dalam target. Pertahankan sampai akhir bulan.</div>`}
  <section class="card"><h2>Target vs realisasi</h2>${budgetRows(state, 0)}
  <p class="muted">Ubah target lewat Pengaturan — angka di sini langsung mengikuti transaksi yang tercatat.</p></section>
  <section class="card" style="margin-top:1rem"><h2>Cara keluarga ini menyusun anggaran</h2>
  <ol class="tips"><li><strong>Bayar dulu yang wajib:</strong> SPP anak, listrik, air, dan BPJS dicatat di awal bulan.</li>
  <li><strong>Tabungan dipisah di depan:</strong> Rp2.000.000 langsung dipindah ke tabungan pendidikan begitu gaji masuk.</li>
  <li><strong>Belanja mingguan, bukan harian:</strong> belanja pasar seminggu sekali menahan godaan jajan.</li>
  <li><strong>Cek tiap Minggu malam:</strong> buka halaman ini dan lihat bar mana yang sudah di atas 85%.</li></ol></section>`;
}

export function renderBills(state) {
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const unpaid = sorted.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = sorted.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return `<h1>Tagihan &amp; pengingat</h1>
  <p class="muted">Tagihan rutin ${esc(state.month)}. Belum dibayar: <strong>${formatRupiah(unpaidTotal)}</strong> (${unpaid.length} tagihan) · Sudah dibayar: <strong>${formatRupiah(paidTotal)}</strong>. Ketuk tombolnya untuk menandai lunas — status tersimpan otomatis.</p>
  ${unpaid.length > 0 ? `<div class="notice">Segera dibayar: <strong>${esc(unpaid[0].name)}</strong> jatuh tempo tanggal ${unpaid[0].dueDay} sebesar ${formatRupiah(unpaid[0].amount)}.</div>` : `<div class="notice good">Semua tagihan bulan ini lunas.</div>`}
  <section class="card"><table><thead><tr><th>Tagihan</th><th class="num">Jumlah</th><th>Jatuh tempo</th><th>Status</th><th></th></tr></thead><tbody>
  ${sorted.map((b) => `<tr><td><strong>${esc(b.name)}</strong></td><td class="num">${formatRupiah(b.amount)}</td><td>tgl ${b.dueDay} Nov 2026</td>
    <td><span class="tag ${b.paid ? "paid" : "due"}">${b.paid ? "Lunas" : "Belum dibayar"}</span></td>
    <td><button class="btn btn-small" data-bill="${b.id}" type="button">${b.paid ? "Batalkan lunas" : "Tandai lunas"}</button></td></tr>`).join("")}
  </tbody></table></section>
  <section class="card" style="margin-top:1rem"><h2>Pengingat jatuh tempo</h2>
  <ul class="tips"><li>Tanggal 5: SPP Dimas &amp; Kirana — total Rp1.300.000.</li>
  <li>Tanggal 10: internet rumah dan BPJS Kesehatan.</li>
  <li>Tanggal 15–20: air PDAM lalu listrik PLN.</li>
  <li>Tanggal 28: cicilan motor Rp685.000 — jangan sampai lewat.</li></ul></section>`;
}

export function renderReport(state) {
  const inc = totalIncome(state);
  const exp = totalExpense(state);
  const history = [...MONTHLY_HISTORY, { month: "Nov 2026", income: inc, expense: exp }];
  const spent = spentByCategory(state);
  const top = CATEGORIES.map((c) => ({ label: c.label, value: spent[c.id] || 0, color: c.color }))
    .sort((a, b) => b.value - a.value).slice(0, 5);
  const avgExp = Math.round(history.reduce((s, r) => s + r.expense, 0) / history.length);
  return `<h1>Laporan bulanan</h1>
  <p class="muted">Perbandingan enam bulan terakhir keluarga ini, plus rincian ${esc(state.month)}.</p>
  ${summaryCards(state)}
  <section class="card" style="margin-top:1rem"><h2>Pemasukan vs pengeluaran (6 bulan)</h2>
  <canvas id="bars" width="640" height="260" role="img" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan"></canvas>
  <p class="muted">Rata-rata pengeluaran 6 bulan: <strong>${formatRupiah(avgExp)}</strong>. Bulan ini: <strong>${formatRupiah(exp)}</strong> — ${exp <= avgExp ? "di bawah rata-rata, bagus." : "di atas rata-rata, cek kategori terbesar di bawah."}</p></section>
  <div class="grid grid-2" style="margin-top:1rem">
  <section class="card"><h2>5 pengeluaran terbesar bulan ini</h2>
  <ol>${top.map((t) => `<li><strong>${esc(t.label)}</strong> — ${formatRupiah(t.value)}</li>`).join("")}</ol>
  <p><a href="#/anggaran">Kelola anggaran kategori →</a></p></section>
  <section class="card"><h2>Riwayat bulanan</h2>
  <table><thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th></tr></thead><tbody>
  ${history.map((r) => `<tr><td>${esc(r.month)}</td><td class="num">${formatRupiah(r.income)}</td><td class="num">${formatRupiah(r.expense)}</td><td class="num ${r.income - r.expense >= 0 ? "up" : "down"}">${formatRupiah(r.income - r.expense)}</td></tr>`).join("")}
  </tbody></table></section></div>
  <section class="card" style="margin-top:1rem"><h2>Catatan untuk bulan depan</h2>
  <p>Pengeluaran terbesar bulan ini adalah <strong>${esc(top[0].label)} (${formatRupiah(top[0].value)})</strong>, diikuti ${esc(top[1].label)}. Keluarga memutuskan: belanja pasar tetap seminggu sekali, jajan anak dibatasi Rp25.000 per minggu, dan cicilan motor yang jatuh tempo tanggal 28 tidak boleh lewat.</p></section>`;
}

export function renderSettings(state) {
  return `<h1>Pengaturan</h1>
  <p class="muted">Atur identitas rumah tangga dan target anggaran. Perubahan disimpan di peramban ini.</p>
  <div class="grid grid-2">
  <section class="card"><h2>Rumah tangga</h2>
    <form id="settingsForm"><div class="field"><label for="s-nama">Nama rumah tangga</label><input id="s-nama" name="householdName" type="text" value="${esc(state.householdName)}" maxlength="60" required></div>
    <div class="field"><label for="s-bulan">Periode anggaran</label><input id="s-bulan" name="month" type="text" value="${esc(state.month)}" maxlength="40" required></div>
    <div class="field"><label for="s-mata">Mata uang</label><select id="s-mata" name="currency"><option selected>Rupiah (Rp)</option><option>US Dollar ($)</option></select></div>
    <button class="btn btn-primary" type="submit">Simpan pengaturan</button></form>
    <p class="muted small">Anggota keluarga: Budi Wijaya, Sari Wijaya, Dimas (12 th), Kirana (8 th).</p></section>
  <section class="card"><h2>Ubah target anggaran</h2>
    <form id="budgetForm"><div class="field"><label for="b-kategori">Kategori</label><select id="b-kategori" name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</select></div>
    <div class="field"><label for="b-target">Target bulanan (Rp)</label><input id="b-target" name="target" type="number" min="0" step="50000" value="1200000" required></div>
    <button class="btn" type="submit">Simpan target</button></form>
    <p class="muted small">Target tersimpan dan langsung terlihat di halaman Anggaran.</p></section>
  </div>
  <section class="card" style="margin-top:1rem"><h2>Data</h2>
    <p>Semua data tersimpan lokal di peramban Anda — situs ini tidak mengirim apa pun ke server. ${state.transactions.length} transaksi dan ${state.bills.length} tagihan tersimpan.</p>
    <button class="btn btn-danger" id="resetBtn" type="button">Kembalikan ke data contoh</button>
    <p class="muted small">Tombol ini menghapus semua perubahan Anda dan mengembalikan data contoh Keluarga Wijaya.</p></section>`;
}

export function afterRender(state, route) {
  if (route === "dashboard") {
    const donut = document.getElementById("donut");
    if (donut) {
      const spent = spentByCategory(state);
      const slices = CATEGORIES.map((c) => ({ label: c.label, value: spent[c.id] || 0, color: c.color }))
        .filter((s) => s.value > 0).sort((a, b) => b.value - a.value);
      drawDonut(donut, slices);
    }
  }
  if (route === "laporan") {
    const bars = document.getElementById("bars");
    if (bars) {
      const inc = totalIncome(state);
      const exp = totalExpense(state);
      drawBars(bars, [...MONTHLY_HISTORY, { month: "Nov 2026", income: inc, expense: exp }]);
    }
  }
}
