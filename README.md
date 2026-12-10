# Website MIN 1 Berau — Panduan Lengkap

## Struktur folder
```
min1berau/
├── index.html          kerangka halaman & menu
├── style.css           tampilan (hijau tua, emas, putih, hijau muda; responsif & cetak)
├── app.js              seluruh fitur: halaman publik, login, dashboard, CRUD, cari, cetak, CSV
├── config.js           URL & kunci Supabase (satu-satunya file yang perlu diubah)
├── assets/logo.png     logo madrasah
└── supabase/schema.sql tabel, hak akses (RLS), penyimpanan foto, isi awal
```
Teknologi: HTML/CSS/JavaScript murni (tanpa build), Supabase Free (database PostgreSQL, login, penyimpanan foto), GitHub Pages atau Cloudflare Pages (hosting).

## 1. Siapkan database (Supabase, gratis)
1. Daftar di https://supabase.com (pakai akun GitHub/Google) → **New project** → pilih plan **Free**, region **Singapore**, buat kata sandi database yang kuat.
2. Buka **SQL Editor → New query**, tempel seluruh isi `supabase/schema.sql`, klik **Run**.
3. **Authentication → Sign In / Providers → Email**: matikan **Allow new users to sign up** (agar hanya staf yang dibuat admin yang bisa login).
4. **Authentication → Users → Add user → Create new user**: isi email & kata sandi admin, centang *Auto Confirm User*.
5. Jadikan akun itu admin: di SQL Editor jalankan
   `update profiles set role='admin' where email='emailadmin@contoh.com';`
6. **Project Settings → API**: salin **Project URL** dan kunci **anon public**, tempel ke `config.js`.
   Kunci *anon* memang aman berada di website publik karena semua tabel dilindungi RLS. **Jangan pernah** menaruh kunci `service_role` di website.

## 2. Publikasi online
**GitHub Pages:** buat repository publik (mis. `min1berau`) → *Add file → Upload files* → unggah semua isi folder → *Settings → Pages → Source: Deploy from a branch, main, / (root)* → website aktif di `https://NAMAAKUN.github.io/min1berau/`.

**Cloudflare Pages (alternatif, bandwidth tanpa batas):** dash.cloudflare.com → *Workers & Pages → Create → Pages → Upload assets* → seret folder → *Deploy*. Hasil: `https://min1berau.pages.dev`. Domain sendiri (mis. `.sch.id`) bisa dihubungkan gratis di *Custom domains*.

Setelah online, tambahkan alamat website di Supabase → *Authentication → URL Configuration → Site URL*.

## 3. Panduan operator (tanpa pemrograman)
- Login: klik **Login** di menu, lalu masuk ke **Dashboard**.
- Pilih tab data (Berita, Guru, Siswa, Prestasi, Kegiatan, Galeri, Pendaftar PPDB, Pesan) → **+ Tambah data**, **Edit**, **Hapus** (khusus admin), kolom **Cari**, **Cetak laporan** (bisa disimpan sebagai PDF dari jendela cetak), **Unduh Excel (CSV)**.
- **Pengaturan halaman**: ubah sambutan, profil, visi, misi, akademik, kurikulum, info PPDB, alamat, telepon, email.
- **Pengguna & hak akses** (admin): ubah peran akun. Hak akses: *admin* semua; *operator* kelola data tanpa hapus; *guru* hanya melihat data siswa & guru.
- Pendaftar PPDB: ubah status Baru → Diverifikasi → Diterima/Ditolak.
- Foto maksimal 2 MB; kecilkan dulu (mis. dengan squoosh.app) agar hemat kuota.
- Semua perubahan langsung tersimpan online dan terlihat di semua perangkat.

## 4. Keamanan yang diterapkan
Login Supabase Auth; pendaftaran akun publik dimatikan; hak akses dicek di database (RLS), bukan hanya di tampilan; data siswa, pendaftar PPDB, dan pesan tidak bisa dibaca publik (pengunjung hanya melihat jumlah siswa); validasi format NISN (10 digit), NIK (16 digit), nomor HP, panjang teks di formulir dan di database; semua teks di-escape untuk mencegah XSS; koneksi HTTPS. Sarankan kata sandi kuat dan aktifkan proteksi kebocoran kata sandi/CAPTCHA di menu Authentication bila tersedia di paket gratis.

## 5. Batas paket gratis & potensi biaya
Angka berikut berdasarkan ketentuan yang berlaku per pertengahan 2026; cek halaman harga resmi karena bisa berubah.
| Layanan | Batas gratis (perkiraan) | Jika terlampaui |
|---|---|---|
| Supabase Free | 2 proyek, database 500 MB, storage 1 GB, transfer ±5 GB/bulan, 50.000 pengguna aktif/bulan | Tidak ditagih otomatis; layanan dapat dibatasi sampai bulan berikutnya atau diminta upgrade ke Pro (±US$25/bulan) |
| Supabase — jeda | Proyek **dijeda setelah ±7 hari tanpa aktivitas** | Gratis dipulihkan dengan klik *Restore* di dashboard; data tetap ada |
| GitHub Pages | Repo publik, situs ≤1 GB, bandwidth lunak 100 GB/bulan | Tidak ada tagihan; GitHub dapat meminta pindah hosting |
| Cloudflare Pages | Bandwidth & permintaan tanpa batas, 500 deploy/bulan | Tidak ada tagihan pada paket gratis |

Untuk sekolah, kuota ini sangat cukup (ribuan data siswa hanya beberapa MB). Yang paling perlu dijaga adalah **storage foto** (kompres gambar) dan **jeda 7 hari** (website yang rutin dikunjungi akan tetap aktif; operator cukup login seminggu sekali saat libur panjang).

## 6. Cadangan data
Rutin unduh CSV dari Dashboard tiap bulan, atau Supabase → *Table Editor → Export*. Paket gratis tidak menyertakan backup otomatis yang dapat dipulihkan sendiri.
