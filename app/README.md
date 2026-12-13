# Portofolio Lokal — Michael Pratama Nasution (kalehh)

Portofolio AI Engineer berbasis React + TypeScript + Vite dengan CSS kustom, ikon Lucide, font lokal (`Inter Tight`, `JetBrains Mono`, `Caveat`), dan perilaku scroll Lenis + GSAP ScrollTrigger. Seluruh konten berjalan lokal tanpa database, login, atau layanan pihak ketiga.

## Cara Menjalankan & Membangun

Jalankan perintah berikut dari dalam folder `app/`:

```bash
npm install
npm run dev
```

Untuk membangun versi produksi statis ke folder `app/dist`:

```bash
npm run build
```

Untuk meninjau hasil build produksi melalui server statis lokal (disarankan dibandingkan membuka `index.html` langsung dari disk):

```bash
npx serve dist
```

## Panduan Singkat Mengganti Konten

Anda tidak perlu mengubah komponen layout untuk mengisi materi portofolio. Cukup edit file data dan aset lokal berikut:

1. **Profil, bio, foto, pernyataan, email, tautan sosial, dan CV:**
   - Edit `src/data/profile.ts`
   - Letakkan foto profil di `public/images/` lalu perbarui `photoSrc`
   - Letakkan gambar deretan horizontal hero di `public/images/filmstrip/` lalu perbarui `filmstripImages`
   - Isi `email` untuk mengaktifkan formulir `mailto:` dan tombol salin alamat secara otomatis
   - Isi `url` pada daftar `socials` untuk mengaktifkan tautan GitHub, LinkedIn, dan Instagram
   - Letakkan PDF CV di `public/cv/CV-Michael-Pratama-Nasution.pdf` lalu ubah `cv.available` menjadi `true` agar tombol unduh CV aktif di bagian Proyek dan panel detail proyek

2. **Pengalaman, pendidikan, teknologi, dan sertifikat:**
   - Edit `src/data/resume.ts`
   - Jika memiliki file sertifikat (PDF/JPG), simpan di `public/images/` lalu isi `documentUrl`

3. **Proyek dan studi kasus AI:**
   - Edit `src/data/projects.ts`
   - Entri `Proyek 01` dan `Proyek 02` sudah disiapkan dengan ruang studi kasus (`problem`, `contribution`, `aiApproach`, `evaluation`, `outcome`)
   - Ganti gambar pratinjau (rasio 16:10) di `public/images/projects/` dan isi `demoUrl` / `repoUrl` bila sudah tersedia

4. **Artikel lokal:**
   - Edit `src/data/articles.ts`
   - Ubah `published: false` menjadi `published: true` (atau tambah artikel baru) agar daftar artikel dan tautan **Artikel** pada navbar, menu mobile, footer, serta dock bawah muncul otomatis
