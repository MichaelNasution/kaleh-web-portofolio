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
    id: 'Indonesia — Domisili menyusul',
    en: 'Indonesia — City pending',
  },
  availability: {
    id: 'Terbuka untuk magang AI',
    en: 'Open for AI internships',
  },
  footerStatus: {
    id: 'Terbuka untuk magang & kolaborasi AI',
    en: 'Open for AI internships & collaboration',
  },
  // Isi email publik Michael di bawah ini (contoh: "michael@example.com") untuk mengaktifkan mailto & tombol salin.
  email: '',
  emailPlaceholder: 'email-michael@domain.com',
  // Ganti file foto di public/images/ lalu perbarui path di bawah ini.
  photoSrc: '/images/profile-placeholder.svg',
  photoAlt: {
    id: 'Placeholder foto profil Michael Pratama Nasution (kalehh)',
    en: 'Profile photo placeholder for Michael Pratama Nasution (kalehh)',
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
  // Pernyataan personal yang muncul kata demi kata saat scroll.
  statement: {
    id: '“Pernyataan personal singkat tentang ketertarikan dan cara kerja Michael di bidang AI — segera diperbarui.”',
    en: '“Short personal statement on Michael’s approach and interest in AI engineering — coming soon.”',
  },
  // Pengantar profil singkat setelah panel Tentang.
  introLead: {
    id: 'Halo, saya Michael Pratama Nasution (kalehh). Ruang bio singkat ini disiapkan untuk memperkenalkan latar belakang, fokus AI Engineering, dan tujuan magang saya.',
    en: 'Hi, I’m Michael Pratama Nasution (kalehh). This short bio section is ready for my background, AI Engineering focus, and internship goals.',
  },
  introFocus: {
    id: 'Ringkasan fokus utama di bidang kecerdasan buatan dan rekayasa sistem — menyusul.',
    en: 'Summary of primary focus areas in AI engineering and applied systems — to be filled.',
  },
  introApproach: {
    id: 'Ringkasan cara merancang eksperimen, evaluasi model, dan implementasi — menyusul.',
    en: 'Summary of approach to experimentation, model evaluation, and deployment — to be filled.',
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
      url: '',
      icon: 'github',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      url: '',
      icon: 'linkedin',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: '',
      icon: 'instagram',
    },
  ],
};
