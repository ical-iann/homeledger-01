// Data contoh realistis Keluarga Wijaya, November 2026 (semua angka dalam Rupiah).
// Gaji diterima awal bulan; pengeluaran dicatat harian. Data ini hanya titik awal:
// pengguna bisa menambah, mengubah, dan menghapusnya, dan perubahannya tersimpan.
export const HOUSEHOLD = {
  name: "Keluarga Wijaya",
  members: ["Budi Wijaya (ayah)", "Sari Wijaya (ibu)", "Dimas (12 th)", "Kirana (8 th)"],
  month: "November 2026",
  currency: "Rp",
};

export const CATEGORIES = [
  { id: "belanja", label: "Belanja Harian", color: "#1d5c3f" },
  { id: "makan", label: "Makan & Jajan", color: "#e9a13b" },
  { id: "listrik", label: "Listrik & Air", color: "#2f6fb3" },
  { id: "internet", label: "Internet & HP", color: "#7a4fa3" },
  { id: "transport", label: "Transportasi", color: "#b3372f" },
  { id: "sekolah", label: "Sekolah Anak", color: "#0f766e" },
  { id: "kesehatan", label: "Kesehatan", color: "#c2417a" },
  { id: "hiburan", label: "Hiburan", color: "#5b7a1d" },
  { id: "tabungan", label: "Tabungan", color: "#123d2a" },
  { id: "lainnya", label: "Lainnya", color: "#6b7a72" },
];

export const BUDGETS = [
  { category: "belanja", target: 2500000 },
  { category: "makan", target: 1200000 },
  { category: "listrik", target: 650000 },
  { category: "internet", target: 450000 },
  { category: "transport", target: 900000 },
  { category: "sekolah", target: 1800000 },
  { category: "kesehatan", target: 500000 },
  { category: "hiburan", target: 400000 },
  { category: "tabungan", target: 2000000 },
  { category: "lainnya", target: 300000 },
];

export const SEED_TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", kind: "in", category: "lainnya", note: "Gaji Budi Wijaya (ayah)", amount: 8500000 },
  { id: "t02", date: "2026-11-02", kind: "in", category: "lainnya", note: "Gaji Sari Wijaya (ibu)", amount: 4200000 },
  { id: "t03", date: "2026-11-03", kind: "in", category: "lainnya", note: "Jualan kue pesanan tetangga", amount: 1300000 },
  { id: "t04", date: "2026-11-02", kind: "out", category: "belanja", note: "Belanja mingguan pasar tradisional", amount: 385000 },
  { id: "t05", date: "2026-11-03", kind: "out", category: "makan", note: "Makan siang keluarga di warung", amount: 86000 },
  { id: "t06", date: "2026-11-04", kind: "out", category: "transport", note: "Bensin motor + parkir", amount: 72000 },
  { id: "t07", date: "2026-11-05", kind: "out", category: "sekolah", note: "SPP Dimas bulan November", amount: 750000 },
  { id: "t08", date: "2026-11-05", kind: "out", category: "sekolah", note: "SPP Kirana bulan November", amount: 550000 },
  { id: "t09", date: "2026-11-06", kind: "out", category: "belanja", note: "Beras 10 kg, minyak, gula", amount: 212000 },
  { id: "t10", date: "2026-11-07", kind: "out", category: "makan", note: "Jajan anak sekolah seminggu", amount: 125000 },
  { id: "t11", date: "2026-11-08", kind: "out", category: "belanja", note: "Sayur, telur, ayam — pasar pagi", amount: 178000 },
  { id: "t12", date: "2026-11-09", kind: "out", category: "internet", note: "Paket internet rumah", amount: 350000 },
  { id: "t13", date: "2026-11-10", kind: "out", category: "kesehatan", note: "BPJS Kesehatan keluarga", amount: 210000 },
  { id: "t14", date: "2026-11-11", kind: "out", category: "transport", note: "Ongkos ojek + angkot seminggu", amount: 145000 },
  { id: "t15", date: "2026-11-12", kind: "out", category: "belanja", note: "Belanja mingguan supermarket", amount: 296000 },
  { id: "t16", date: "2026-11-13", kind: "out", category: "hiburan", note: "Nonton film keluarga di bioskop", amount: 180000 },
  { id: "t17", date: "2026-11-14", kind: "out", category: "makan", note: "Pesan antar makan malam", amount: 94000 },
  { id: "t18", date: "2026-11-15", kind: "out", category: "listrik", note: "Tagihan listrik PLN", amount: 412000 },
  { id: "t19", date: "2026-11-16", kind: "out", category: "listrik", note: "Tagihan air PDAM", amount: 168000 },
  { id: "t20", date: "2026-11-17", kind: "out", category: "sekolah", note: "Buku tulis & alat tulis Dimas", amount: 132000 },
  { id: "t21", date: "2026-11-18", kind: "out", category: "belanja", note: "Buah, susu, roti — pasar pagi", amount: 154000 },
  { id: "t22", date: "2026-11-19", kind: "out", category: "transport", note: "Servis ringan motor", amount: 185000 },
  { id: "t23", date: "2026-11-20", kind: "out", category: "tabungan", note: "Pindah ke tabungan pendidikan anak", amount: 1500000 },
  { id: "t24", date: "2026-11-21", kind: "out", category: "makan", note: "Arisan + makan bersama keluarga besar", amount: 210000 },
  { id: "t25", date: "2026-11-22", kind: "out", category: "belanja", note: "Belanja mingguan pasar tradisional", amount: 341000 },
  { id: "t26", date: "2026-11-23", kind: "out", category: "kesehatan", note: "Obat flu Kirana di apotek", amount: 86000 },
  { id: "t27", date: "2026-11-24", kind: "out", category: "hiburan", note: "Langganan streaming film keluarga", amount: 65000 },
  { id: "t28", date: "2026-11-25", kind: "out", category: "transport", note: "Bensin motor + tol", amount: 98000 },
  { id: "t29", date: "2026-11-25", kind: "out", category: "internet", note: "Pulsa HP Budi & Sari", amount: 100000 },
  { id: "t30", date: "2026-11-26", kind: "out", category: "belanja", note: "Deterjen, sabun, perlengkapan rumah", amount: 143000 },
];

export const SEED_BILLS = [
  { id: "b01", name: "SPP Dimas", amount: 750000, dueDay: 5, paid: true },
  { id: "b02", name: "SPP Kirana", amount: 550000, paid: true, dueDay: 5 },
  { id: "b03", name: "Internet rumah", amount: 350000, dueDay: 10, paid: true },
  { id: "b04", name: "BPJS Kesehatan", amount: 210000, dueDay: 10, paid: true },
  { id: "b05", name: "Air PDAM", amount: 168000, dueDay: 15, paid: true },
  { id: "b06", name: "Listrik PLN", amount: 412000, dueDay: 20, paid: true },
  { id: "b07", name: "Cicilan motor", amount: 685000, dueDay: 28, paid: false },
  { id: "b08", name: "Iuran RT & kebersihan", amount: 75000, dueDay: 30, paid: false },
  { id: "b09", name: "Langganan streaming", amount: 65000, dueDay: 27, paid: true },
];

export const MONTHLY_HISTORY = [
  { month: "Jun 2026", income: 13800000, expense: 10240000 },
  { month: "Jul 2026", income: 14000000, expense: 10890000 },
  { month: "Agu 2026", income: 14150000, expense: 9950000 },
  { month: "Sep 2026", income: 13900000, expense: 11230000 },
  { month: "Okt 2026", income: 14200000, expense: 10650000 },
];

export function categoryLabel(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : id;
}

export function categoryColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : "#6b7a72";
}
