# XOV AI Web

Starter project website AI menggunakan Next.js, Supabase Auth, Vercel, dan API kompatibel OpenAI dari XOV AI.

## 1. Jalankan lokal

Persyaratan: Node.js 20.9+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000.

Isi `.env.local` dengan URL Supabase, anon/publishable key, API Key XOV, dan Base URL XOV yang PERSIS sesuai dashboard XOV.

## 2. Siapkan Supabase

1. Buat project di https://supabase.com/dashboard.
2. Buka SQL Editor.
3. Jalankan seluruh isi `supabase/schema.sql`.
4. Buka Project Settings > API, salin Project URL dan anon/publishable key.
5. Atur Authentication > URL Configuration: Site URL dan Redirect URLs sesuai domain lokal serta domain Vercel.

## 3. Buat admin pertama

1. Daftarkan akun pertama melalui `/register`.
2. Konfirmasi email jika diminta.
3. Di Supabase SQL Editor jalankan:

```sql
update public.profiles
set role = 'admin'
where email = 'EMAIL_ADMIN_KAMU';
```

Jangan memberikan role admin melalui form publik. Hanya pemilik database yang boleh mengubah role.

## 4. Upload ke GitHub

Buat repository Private bernama `xov-ai-web`, lalu upload isi folder project ini. Jangan upload `.env.local` atau API Key.

## 5. Deploy ke Vercel

1. Import repository GitHub di https://vercel.com/new.
2. Tambahkan environment variables berikut pada Vercel:
   - `XOV_API_KEY`
   - `XOV_BASE_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy.
4. Tambahkan domain Vercel ke Supabase Authentication > URL Configuration.
5. Redeploy setelah mengubah environment variables.

## Catatan penting

- XOV API harus kompatibel dengan endpoint `/chat/completions`, `/models`, Bearer API key, dan format streaming SSE agar seluruh fitur model bekerja.
- Base URL harus disalin persis dari dashboard XOV. Jangan menebak domain.
- Starter ini belum menyimpan riwayat chat ke database, belum memiliki rate limit per pengguna, dan belum memiliki panel statistik admin lengkap.
- Sebelum membuka pendaftaran publik, tambahkan rate limiting, CAPTCHA/anti-bot, batas penggunaan, dan pemantauan biaya API.
- Jangan pernah mengekspos XOV API Key atau Supabase service role key di browser.
