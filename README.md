# FindIt Campus (Next.js)

Aplikasi lost and found kampus berbasis **Next.js (App Router, TypeScript)**, **PostgreSQL (Supabase)**, dan **Supabase Storage**, siap di-deploy ke **Vercel**.

## Fitur

- Beranda dan papan laporan dengan pencarian berdasarkan nama barang, deskripsi, atau lokasi; filter barang hilang/temuan.
- Registrasi, login, dan logout dengan password hash BCrypt (`bcryptjs`) serta cookie sesi JWT (`jose`).
- Pembuatan, pengeditan, dan penghapusan laporan barang hilang/temuan dengan upload gambar ke **Supabase Storage** (JPG, PNG, GIF maks. 5 MB).
- Pengajuan klaim beserta bukti kepemilikan; pemilik laporan menyetujui/menolak klaim dan menandai barang telah dikembalikan.
- Komentar teks dan gambar pada laporan, serta notifikasi otomatis jika ada temuan baru yang mungkin cocok dengan barang hilang.
- Profil pengguna dengan nama, NIM, dan pilihan dropdown 17 Program Studi.
- Dashboard admin (`/admin`) dengan ringkasan statistik, grafik laporan harian/bulanan/tahunan, moderasi laporan, dan pengelolaan pengguna/role.

## Menjalankan di Lokal

1. Salin `.env.example` menjadi `.env.local` dan isi variabel lingkungan:
   - `DATABASE_URL` — connection string PostgreSQL. Untuk Vercel, gunakan **Transaction Pooler** Supabase (port `6543`) agar koneksi serverless tidak memenuhi batas Session Pooler.
   - `AUTH_SECRET` — string acak minimal 32 karakter untuk menandatangani cookie sesi
   - `SUPABASE_URL` — URL project Supabase Anda
   - `SUPABASE_SERVICE_ROLE_KEY` — *service_role* key Supabase (untuk upload/hapus gambar di Supabase Storage)
   - `SUPABASE_STORAGE_BUCKET` — nama bucket storage (default: `findit-uploads`, dibuat otomatis saat upload pertama)
2. Pasang dependensi dan jalankan server pengembangan:

```powershell
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Di lokal, skema tabel dan 9 lokasi kampus contoh disiapkan otomatis saat pertama kali aplikasi mengakses database. Untuk production di Vercel, jalankan [`database/findit.sql`](./database/findit.sql) sekali lewat Supabase SQL Editor; aplikasi melewati inisialisasi DDL pada cold start production agar perpindahan halaman lebih ringan. Jika perlu menyalakan inisialisasi otomatis sementara, atur `DB_AUTO_INIT_SCHEMA=true` di environment deployment.

### Mengaktifkan admin pertama

Daftarkan akun lewat `/register`, lalu jalankan SQL berikut di **Supabase SQL Editor**:

```sql
UPDATE app_users SET role = 'ADMIN' WHERE email = 'admin@kampus.ac.id';
```

Jika hanya ada tepat satu akun ber-role `ADMIN`, akun tersebut dapat masuk lewat `/login` menggunakan email atau username alias `admin`.

## Deploy ke Vercel

1. Push kode ke GitHub (`git push`).
2. Di **Vercel**, pilih **Add New… → Project** dan import repository GitHub ini (Framework preset otomatis terdeteksi sebagai **Next.js**).
3. Pada **Environment Variables**, masukkan:
   - `DATABASE_URL` *(salin URI **Transaction Pooler** dari Supabase → Connect; untuk Vercel gunakan port `6543` dan akhiran `?workaround=supabase-pooler.vercel`)*
   - `AUTH_SECRET`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET` = `findit-uploads`
4. Klik **Deploy**.
