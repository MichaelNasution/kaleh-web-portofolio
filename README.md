# kalehh — Web Portfolio

Repositori kode sumber untuk situs portofolio pribadi **Michael Pratama Nasution** (`kalehh`) — **AI Engineer**.

## Tentang

Situs ini dirancang sebagai ruang dokumentasi karya, profil teknis, studi kasus AI, dan tulisan pribadi yang ringkas serta mudah ditinjau pada desktop maupun perangkat seluler. Seluruh konten dikelola secara terstruktur di dalam repositori dengan dukungan antarmuka dua bahasa (`ID` / `EN`) dan preferensi aksesibilitas `prefers-reduced-motion`.

## Bagian Utama

- **Hero & Kartu Identitas** — Tipografi display, deretan pratinjau horizontal, kartu identitas interaktif, dan anotasi ilustrasi.
- **Pengantar, Pernyataan & Profil** — Pengantar singkat setelah hero, pernyataan personal berbasis progres gulir (*scroll-driven*), serta panel *Pengalaman*, *Pendidikan*, *Teknologi*, *Sertifikat*, dan *Koneksi*.
- **Proyek Pilihan & Studi Kasus AI** — Daftar karya bernomor dengan filter kategori, pratinjau hover, panel detail proyek (*drawer*), ruang studi kasus (masalah, kontribusi, pendekatan AI, evaluasi, hasil), serta akses unduh CV.
- **Artikel & Halaman Baca** — Daftar tulisan dan halaman baca mandiri yang tampil otomatis saat artikel dipublikasikan.
- **Kontak & Navigasi Responsif** — Formulir pesan `mailto:`, salin alamat cepat, tautan sosial, menu layar penuh, dan *bottom dock* untuk seluler.

## Teknologi & Desain

| Aspek | Implementasi |
| --- | --- |
| Inti | React 18, TypeScript, Vite 6 |
| Gaya & Warna | CSS kustom (`#F8F5EF`, `#EFE9DD`, `#140605`, `#1CB5FF`) |
| Tipografi | Inter Tight, Plus Jakarta Sans, JetBrains Mono, Caveat (`@fontsource`) |
| Gerakan & Ikon | Lenis, GSAP + ScrollTrigger, Lucide React |
| Bahasa | Indonesia (`ID`, bawaan) & Inggris (`EN`) |

## Struktur Repositori

```text
kaleh-web-portofolio/
├── TODO_CONTENT.md      # Daftar materi personal, proyek, dan hosting yang menyusul
└── app/
    ├── public/          # Favicon, aset visual, dan direktori CV
    └── src/
        ├── components/  # Komponen bagian halaman & panel detail proyek
        ├── data/        # Data profil, riwayat, proyek, artikel, dan i18n
        ├── hooks/       # Integrasi smooth scroll Lenis + GSAP ScrollTrigger
        └── styles/      # Stylesheet utama portofolio
```

## Status

Arsitektur tampilan, navigasi, identitas profil terverifikasi (foto profil, domisili Medan, Institut Teknologi Del, serta tautan sosial GitHub, LinkedIn, dan Instagram), dan struktur 10 slot proyek placeholder telah terpasang. Pengisian materi yang masih tertunda (email publik, berkas CV, proyek nyata, riwayat detail, sertifikat, artikel, serta rilis hosting) dicatat lengkap pada [TODO_CONTENT.md](TODO_CONTENT.md).

---

© 2026 Michael Pratama Nasution (`kalehh`) · Repositori kode sumber portofolio pribadi, bukan template untuk penggunaan umum.
