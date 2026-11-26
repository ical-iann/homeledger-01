// Grafik kanvas tanpa pustaka: donat pembagian pengeluaran dan batang riwayat bulanan.
import { formatRupiah } from "./store.js";

export function drawDonut(canvas, slices) {
  const ctx = canvas.getContext("2d");
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;
  const inner = r * 0.58;
  const total = slices.reduce((s, x) => s + x.value, 0);
  ctx.clearRect(0, 0, size, size);
  if (total <= 0) {
    ctx.fillStyle = "#dde5de";
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    return;
  }
  let start = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + sweep);
    ctx.closePath(); ctx.fill();
    start += sweep;
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#22302a";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Total", cx, cy - 4);
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText(formatRupiah(total), cx, cy + 16);
}

export function drawBars(canvas, rows) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const padL = 8, padB = 26, padT = 12;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.expense)), 1);
  const slot = (w - padL * 2) / rows.length;
  const bw = Math.min(26, slot / 3);
  ctx.clearRect(0, 0, w, h);
  ctx.font = "11px system-ui, sans-serif";
  rows.forEach((row, i) => {
    const x = padL + i * slot + slot / 2;
    const hi = ((h - padB - padT) * row.income) / max;
    const he = ((h - padB - padT) * row.expense) / max;
    ctx.fillStyle = "#1d5c3f";
    ctx.fillRect(x - bw - 2, h - padB - hi, bw, hi);
    ctx.fillStyle = "#e9a13b";
    ctx.fillRect(x + 2, h - padB - he, bw, he);
    ctx.fillStyle = "#22302a";
    ctx.textAlign = "center";
    ctx.fillText(row.month, x, h - 8);
  });
  ctx.fillStyle = "#6b7a72";
  ctx.textAlign = "left";
  ctx.fillText("■ Pemasukan", padL, 12);
  ctx.fillText("■ Pengeluaran", 110, 12);
}
