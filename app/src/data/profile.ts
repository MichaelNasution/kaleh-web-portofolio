import type { ProfileData } from './types';

/**
 * DATA PROFIL UTAMA — Michael Pratama Nasution (kalehh)
 * Edit file ini untuk memperbarui foto, bio, pernyataan, lokasi, email, tautan sosial, dan status CV.
 */
export const profileData: ProfileData = {
  fullName: 'Michael Pratama Nasution',
  nickname: 'kalehh',
  role: 'AI Engineer',
  heroLinesDesktop: ['AI', 'Engineer'],
  heroLinesMobile: ['AI', 'Engineer'],
  location: {
    id: 'Medan, Indonesia',
    en: 'Medan, Indonesia',
  },
  shortLocation: 'Medan, ID',
  availability: {
    id: 'Terbuka untuk magang AI',
    en: 'Open for AI internships',
  },
  footerStatus: {
    id: 'Terbuka untuk magang & kolaborasi AI',
    en: 'Open for AI internships & collaboration',
  },
  // Isi email publik Michael di bawah ini (contoh: "michael@example.com") untuk mengaktifkan mailto & tombol salin.
  email: 'mpnitdel@gmail.com',
  emailPlaceholder: 'email-michael@domain.com',
  // Ganti file foto di public/images/ lalu perbarui path di bawah ini.
  photoSrc: '/images/profile.jpg',
  photoAlt: {
    id: 'Foto profil Michael Pratama Nasution (kalehh)',
    en: 'Profile portrait of Michael Pratama Nasution (kalehh)',
  },
  // Ganti gambar deretan horizontal hero di public/images/filmstrip/
  filmstripImages: [
    { src: '/images/filmstrip/frame-01.svg', alt: 'Pratinjau karya 01' },
    { src: '/images/filmstrip/frame-02.svg', alt: 'Pratinjau karya 02' },
    { src: '/images/filmstrip/frame-03.svg', alt: 'Pratinjau karya 03' },
    { src: '/images/filmstrip/frame-04.svg', alt: 'Pratinjau karya 04' },
    { src: '/images/filmstrip/frame-05.svg', alt: 'Pratinjau karya 05' },
    { src: '/images/filmstrip/frame-06.svg', alt: 'Pratinjau karya 06' },
  ],
  // Pernyataan personal berupa blok kode yang muncul baris demi baris saat scroll.
  statement: {
    id: 'while (!success) {\n    if (failure) {\n        adapt();\n    }\n    tryAgain();\n}',
    en: 'while (!success) {\n    if (failure) {\n        adapt();\n    }\n    tryAgain();\n}',
  },
  // Pengantar profil singkat setelah beranda (Hero).
  introLead: {
    id: 'Halo, saya Michael Pratama Nasution (kalehh) — mahasiswa Institut Teknologi Del di Medan yang bergerak di persimpangan AI, keamanan, dan rekayasa perangkat lunak.',
    en: 'I’m Michael, or kalehh. An Information Systems student at Del Institute of Technology, curious about how systems are built, secured, and made intelligent.',
  },
  introFocus: {
    id: 'Fokus membangun fondasi AI Engineering di atas arsitektur perangkat lunak yang bersih, pemrograman sistem, dan kesadaran keamanan.',
    en: 'Focused on building strong AI Engineering foundations on top of clean software architecture, systems programming, and security awareness.',
  },
  introApproach: {
    id: 'Mengusung prinsip adapt(); — belajar cepat, merancang struktur kode yang modular, dan memvalidasi solusi secara terukur.',
    en: 'Guided by adapt(); — learning fast, designing clean modular code structures, and validating solutions systematically.',
  },
  cv: {
    // Letakkan PDF di app/public/cv/CV-Michael-Pratama-Nasution.pdf lalu ubah available menjadi true.
    available: false,
    filePath: '/cv/CV-Michael-Pratama-Nasution.pdf',
    fileName: 'CV-Michael-Pratama-Nasution.pdf',
  },
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      url: 'https://github.com/MichaelNasution',
      icon: 'github',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/michaelnasution',
      icon: 'linkedin',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://instagram.com/michaelprtm_',
      icon: 'instagram',
    },
  ],
};
