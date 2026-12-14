# Daftar Materi & Pekerjaan Lanjutan — Portofolio kalehh

Dokumen ini mencatat seluruh materi personal, proyek, aset, serta langkah produksi/hosting yang **belum diisi atau belum dikerjakan**. Seluruh data terstruktur dapat diisi bertahap melalui berkas di `app/src/data/` dan `app/public/` tanpa perlu mengubah komponen tata letak.

---

## Ringkasan yang Sudah Terisi

- **Foto profil asli**: potongan rasio 4:5 dari `IMG_9226.JPG` disimpan di `app/public/images/profile.jpg`.
- **Identitas & domisili**: `Michael Pratama Nasution` (`kalehh`), peran `AI Engineer`, domisili `Medan, Indonesia` (`Medan, ID` pada kartu identitas).
- **Tautan sosial aktif**: GitHub (`github.com/MichaelNasution`), LinkedIn (`linkedin.com/in/michaelnasution`), dan Instagram (`instagram.com/michaelprtm_`).
- **Email publik**: `mpnitdel@gmail.com`.
- **Pendidikan**: `Sarjana Sistem Informasi (S1)` di `Institut Teknologi Del` (`2024 – Sekarang`) dan `Ilmu Pengetahuan Alam (IPA)` di `SMA Negeri 15 Medan` (`2021 – 2024`).
- **Pernyataan & bio awal**: mengadaptasi ciri khas `adapt();` dan *"somewhere between AI, security, and software."* (dua bahasa `ID` / `EN`).
- **Stack perangkat lunak terverifikasi**: `C`, `Java`, `JavaScript`, `TypeScript`, `React`, `Laravel`, `Golang`, `JDBC`, `Data Mapper / ORM`, `HTML & CSS`, `Git & GitHub`.
- **Struktur proyek placeholder**: 10 slot proyek (`Proyek 01`–`Proyek 10`) sesuai jumlah dan distribusi kategori referensi (`5 / 2 / 1 / 1 / 1`), dengan `Proyek 01` dan `Proyek 02` berstatus unggulan (*Featured*) dan dilengkapi ruang studi kasus AI.

---

## A. Materi Wajib untuk Recruiter (Belum Diisi)

- [x] **Email publik** (`app/src/data/profile.ts` → `email`)
  - Terisi dengan `mpnitdel@gmail.com` sehingga formulir pesan `mailto:` serta tombol salin alamat di bagian Kontak dan panel Koneksi aktif otomatis.
- [ ] **File PDF CV** (`app/public/cv/CV-Michael-Pratama-Nasution.pdf` + `app/src/data/profile.ts` → `cv.available`)
  - Simpan berkas PDF CV di `app/public/cv/CV-Michael-Pratama-Nasution.pdf` (atau sesuaikan `cv.filePath` dan `cv.fileName`), lalu ubah `available: false` menjadi `available: true` untuk mengaktifkan tombol unduh CV di bagian Proyek dan panel detail proyek.
- [ ] **Proyek 01 & Proyek 02 (Unggulan + Studi Kasus AI)** (`app/src/data/projects.ts`)
  - Ganti placeholder `Proyek 01` dan `Proyek 02` dengan proyek nyata serta gambar pratinjau rasio `16:10` di `app/public/images/projects/`.
  - Panduan ringkas 6 poin untuk mengisi masing-masing proyek dan studi kasus:
    1. **Masalah nyata & pengguna**: masalah apa yang diselesaikan, siapa penggunanya, dan apa batasan data/sistemnya.
    2. **Kontribusi pribadi**: peran spesifik Michael secara individu (bukan tim).
    3. **Pendekatan AI / model / pipeline**: arsitektur model, strategi data/prompt/retrieval, baseline pembanding, dan pertimbangan teknis.
    4. **Evaluasi & metrik**: cara mengukur kualitas sistem (metrik, dataset uji, skenario *edge-case*, dan analisis galat).
    5. **Hasil aktual**: capaian nyata, angka terukur yang terverifikasi, atau pembelajaran utama.
    6. **Tautan demo & repositori**: isi `demoUrl` dan `repoUrl` (kosongkan `""` jika belum tersedia).
- [ ] **Proyek 03–10 (Slot Placeholder)** (`app/src/data/projects.ts`)
  - Ganti slot `Proyek 03` sampai `Proyek 10` dengan karya tambahan nyata (beserta thumbnail `16:10` di `app/public/images/projects/`), atau kurangi/hapus entri slot yang belum ingin ditampilkan ke recruiter.

---

## B. Materi Pelengkap Profil & Riwayat (Belum Diisi / Perlu Verifikasi)

- [x] **Detail Pendidikan** (`app/src/data/resume.ts` → `educations`)
  - Terisi dengan `Sarjana Sistem Informasi (S1)` di Institut Teknologi Del (`2024 – Sekarang`) dan `Ilmu Pengetahuan Alam (IPA)` di SMA Negeri 15 Medan (`2021 – 2024`).
- [ ] **Pengalaman** (`app/src/data/resume.ts` → `experiences`)
  - Isi pengalaman magang, riset, asisten laboratorium (bila relevan dengan organisasi di GitHub), proyek kampus unggulan, kompetisi, atau kepanitiaan/organisasi beserta institusi dan periodenya.
- [ ] **Tambahan Stack AI/ML & Lainnya** (`app/src/data/resume.ts` → `technologies`)
  - `Laravel` dan `Golang` sudah ditambahkan. Tambahkan bahasa, pustaka, dan perkakas AI/ML serta teknologi lainnya yang dikuasai dan terbukti pada proyek (contoh: `Python`, `PyTorch`, `TensorFlow`, `Scikit-learn`, `LangChain`, `FastAPI`, `Docker`, dll.) seiring penambahan proyek.
- [ ] **Sertifikat & Bukti Dokumen** (`app/src/data/resume.ts` → `certificates`)
  - Isi daftar sertifikat pelatihan, kursus, atau kompetisi (nama, penerbit, tahun). Jika ada berkas PDF/JPG, simpan di `app/public/images/` lalu isi `documentUrl` agar tautannya aktif.
- [ ] **Gambar Filmstrip Hero (6 frame)** (`app/public/images/filmstrip/frame-01..06` + `app/src/data/profile.ts` → `filmstripImages`)
  - Ganti 6 SVG placeholder dengan tangkapan layar karya, eksperimen AI, atau dokumentasi visual yang mencerminkan proyek Michael (pertahankan rasio lanskap sekitar `210:128`).
- [ ] **Tinjau Teks Pernyataan & Bio** (`app/src/data/profile.ts` → `statement`, `introLead`, `introFocus`, `introApproach`)
  - Sesuaikan ulang kalimat `ID` dan `EN` bila ingin penekanan cerita yang lebih personal untuk lamaran magang tertentu.
- [ ] **Tautan Tambahan (Opsional)** (`app/src/data/profile.ts` → `socials`)
  - Tambahkan tautan seperti Discord, Kaggle, Hugging Face, atau Google Scholar jika ingin ditampilkan.

---

## C. Artikel & Tulisan (Opsional)

- [ ] **Publikasikan Artikel Pertama** (`app/src/data/articles.ts`)
  - Tersedia 1 draf contoh (`published: false`). Saat ini menu **Artikel** pada navbar, menu mobile, footer, dan dock bawah disembunyikan otomatis.
  - Untuk memunculkan bagian Artikel: isi judul, `slug`, tanggal, kategori, ringkasan, dan blok konten (`paragraph`, `heading`, `subheading`, `quote`, `list`, `code`), tambahkan gambar sampul bila ada, lalu ubah `published: true`.

---

## D. Rilis, Hosting & Optimasi Produksi (Belum Dilakukan)

- [ ] **Pilih platform hosting statis** (Vercel, Netlify, Cloudflare Pages, atau GitHub Pages) dengan root direktori build `app/` (`npm run build` → `app/dist`).
- [ ] **Tambahkan aturan rewrite SPA** (`/articles/*` → `/index.html`) pada penyedia hosting agar tautan langsung artikel tidak menghasilkan 404 saat halaman dimuat ulang.
- [ ] **Hubungkan domain kustom & HTTPS** setelah situs siap dipublikasikan.
- [ ] **Buat gambar Open Graph (`1200×630`)** dan lengkapi URL absolut `og:url` serta `og:image` (serta `twitter:image`) di `app/index.html` agar pratinjau tautan di LinkedIn/WhatsApp tampil optimal.
- [ ] **Sentuhan opsional**: perbarui `app/public/favicon.svg` agar lebih spesifik dengan identitas `kalehh`, dan pertimbangkan analytics ringan bebas pelacakan berlebih bila dibutuhkan saat rilis publik.
