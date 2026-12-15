# Panduan pengembangan portofolio kalehh

[Aplikasi publik](https://michaelnasution.github.io/kaleh-web-portofolio/) · [README utama](../README.md) · [Daftar materi](../TODO_CONTENT.md)

## Menjalankan aplikasi

Jalankan perintah dari direktori `app/`. Workflow GitHub Pages menggunakan Node.js 20 dan npm. Gunakan `npm ci` agar versi dependensi mengikuti lockfile.

```sh
npm ci
npm run dev
```

Untuk memeriksa TypeScript, membuat build produksi di `dist/`, lalu meninjau hasilnya, jalankan perintah berikut dan buka URL yang dicetak Vite.

```sh
npm run build
npm run preview
```

## Struktur dan animasi

[App.tsx](src/App.tsx) mengatur bahasa, navigasi, dan halaman artikel. Komponen React berada di [src/components](src/components/). Warna, tipografi, tata letak responsif, serta aturan `prefers-reduced-motion` terpusat di [portfolio.css](src/styles/portfolio.css).

| Bagian | Cara kerja |
| --- | --- |
| Gulir | [useLenisScroll](src/hooks/useLenisScroll.ts) mengatur Lenis. [useScrollChoreo](src/hooks/useScrollChoreo.ts) memakai Anime.js 5 untuk memunculkan elemen saat masuk layar. |
| Kartu identitas | [FlyingIdCard](src/components/FlyingIdCard.tsx) mengukur penanda posisi di Hero dan Intro. Simulasi pegas mengikuti progres gulir dan membagikannya melalui [scrollEngine](src/lib/scrollEngine.ts). |
| Teks | [IntroSection](src/components/IntroSection.tsx) mengatur kemunculan kata mengikuti posisi gulir. [AboutStepsSection](src/components/AboutStepsSection.tsx) memicu animasi paragraf dan daftar saat panel terlihat. |
| Penggaris dan tinta | [ScrollRuler](src/components/ScrollRuler.tsx) memakai [blockShader](src/lib/blockShader.ts). [ContactPortrait](src/components/ContactPortrait.tsx) memakai [inkBleedRenderer](src/lib/inkBleedRenderer.ts). Keduanya mendukung WebGL dan Canvas 2D. [InkWordmark](src/components/InkWordmark.tsx) menangani tulisan di footer. |

Setelah mengubah animasi, coba gulir turun dan naik, lompat lewat navigasi, lalu ganti bahasa. Periksa juga tampilan seluler dan mode pengurangan gerakan. Dalam mode ini, kartu berpindah langsung dan potret tampil statis.

## Memperbarui konten

| Materi | Lokasi dan langkah |
| --- | --- |
| Profil dan kontak | Edit [profile.ts](src/data/profile.ts) untuk bio, `email`, dan `socials`. Formulir membuka aplikasi email melalui `mailto:`. Tombol salin memakai alamat yang sama. |
| Foto dan filmstrip | Atur `photoSrc` dan `filmstripImages` di profil. Foto kartu memakai [profile.jpg](public/images/profile.jpg). Potret Kontak memakai [PNG transparan](public/images/contact-portrait.png) terpisah dengan rasio 1150 × 1400. |
| CV | Simpan PDF di `public/cv/CV-Michael-Pratama-Nasution.pdf`. Cocokkan `cv.filePath` dan `cv.fileName`, lalu aktifkan `cv.available`. |
| Riwayat | Perbarui pengalaman, pendidikan, teknologi, dan sertifikat di [resume.ts](src/data/resume.ts). Isi `documentUrl` jika bukti sertifikat tersedia. |
| Proyek | Ganti contoh di [projects.ts](src/data/projects.ts), tambahkan gambar 16:10 di `public/images/projects/`, lalu isi `demoUrl` dan `repoUrl`. Dua entri unggulan menyediakan kolom masalah, kontribusi, pendekatan AI, evaluasi, dan hasil. |
| Artikel | Isi [articles.ts](src/data/articles.ts) dan gunakan slug unik. Entri dengan `published: true` muncul di daftar. Menu Artikel muncul setelah ada publikasi pertama. |
| Teks antarmuka | Perbarui versi Indonesia dan Inggris di [i18n.ts](src/data/i18n.ts). |

## Deployment GitHub Pages

[Workflow deployment](../.github/workflows/deploy-pages.yml) berjalan setiap ada push ke `main` atau saat dijalankan manual. Untuk menguji jalur aset yang sama secara lokal, gunakan perintah berikut dari `app/`.

```sh
npm run build -- --base=/kaleh-web-portofolio/
npm run preview -- --base=/kaleh-web-portofolio/
```

Buka jalur `/kaleh-web-portofolio/` pada server lokal. Untuk aset dari `public/` yang dirujuk lewat kode, gunakan [assetUrl](src/lib/assetUrl.ts) agar URL mengikuti direktori situs.

Workflow menyalin `index.html` menjadi `404.html` dan menambahkan `.nojekyll` sebelum mengunggah `dist/`. Saat tautan artikel dibuka langsung, GitHub Pages dapat mengirim status HTTP 404 meski React berhasil menampilkan artikel melalui halaman cadangan.
