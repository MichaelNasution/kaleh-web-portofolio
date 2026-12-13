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

Anda tidak perlu mengubah komponen layout untuk mengisi materi portofolio. Cukup edit file data dan aset lokal berikut (lihat daftar lengkap materi yang belum diisi di `../TODO_CONTENT.md`):

1. **Profil, bio, foto, pernyataan, email, tautan sosial, dan CV:**
   - Edit `src/data/profile.ts`
   - Letakkan foto profil di `public/images/` lalu perbarui `photoSrc` (saat ini sudah terisi `profile.jpg`)
   - Letakkan gambar deretan horizontal hero di `public/images/filmstrip/` lalu perbarui `filmstripImages`
   - Isi `email` untuk mengaktifkan formulir `mailto:` dan tombol salin alamat secara otomatis
   - Perbarui `socials` bila ada tambahan tautan di luar GitHub, LinkedIn, dan Instagram yang sudah terpasang
   - Letakkan PDF CV di `public/cv/CV-Michael-Pratama-Nasution.pdf` dengan `filePath: '/cv/CV-Michael-Pratama-Nasution.pdf'` lalu ubah `cv.available` menjadi `true` agar tombol unduh CV aktif di bagian Proyek dan panel detail proyek

2. **Pengalaman, pendidikan, teknologi, dan sertifikat:**
   - Edit `src/data/resume.ts`
   - Jika memiliki file sertifikat (PDF/JPG), simpan di `public/images/` lalu isi `documentUrl`

3. **Proyek dan studi kasus AI:**
   - Edit `src/data/projects.ts`
   - Tersedia 10 slot placeholder (`Proyek 01`–`Proyek 10`) mengikuti distribusi kategori referensi (`5 / 2 / 1 / 1 / 1`), dengan ruang studi kasus AI lengkap (`problem`, `contribution`, `aiApproach`, `evaluation`, `outcome`) pada `Proyek 01` dan `Proyek 02`
   - Ganti gambar pratinjau (rasio 16:10) di `public/images/projects/` dan isi `demoUrl` / `repoUrl` bila sudah tersedia

4. **Artikel lokal:**
   - Edit `src/data/articles.ts`
   - Ubah `published: false` menjadi `published: true` (atau tambah artikel baru) agar daftar artikel dan tautan **Artikel** pada navbar, menu mobile, footer, serta dock bawah muncul otomatis
