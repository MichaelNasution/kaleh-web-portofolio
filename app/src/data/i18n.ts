import type { Lang } from './types';

export interface UiCopy {
  nav: {
    mainAria: string;
    home: string;
    projects: string;
    about: string;
    articles: string;
    contact: string;
    contactCta: string;
    menu: string;
    close: string;
    langAria: string;
    copyEmail: string;
    emailCopied: string;
    emailCopyFailed: string;
    statusShort: string;
  };
  hero: {
    sectionAria: string;
    cardHeaderTop: string;
    cardHeaderBottom: string;
    cardBadge: string;
    cardNameLabel: string;
    cardNicknameLabel: string;
    cardLocationLabel: string;
    cardRoleLabel: string;
    cardColorizeOn: string;
    cardColorizeOff: string;
    scrollLabel: string;
    viewProjectsCta: string;
    doodleLeftNote: string;
    doodleRightLine1: string;
    doodleRightLine2: string;
  };
  intro: {
    sectionAria: string;
    eyebrow: string;
    focusTitle: string;
    approachTitle: string;
  };
  statement: {
    sectionAria: string;
    scrollHint: string;
  };
  about: {
    sectionAria: string;
    tabsAria: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    pendingDoc: string;
    pendingLink: string;
  };
  projects: {
    sectionTitle: string;
    hoverHint: string;
    filterAria: string;
    seeAll: string;
    emptyFilter: string;
    totalLabel: string;
    viewDetailsSuffix: string;
    closePanel: string;
    prevProject: string;
    nextProject: string;
    featuredBadge: string;
    caseStudyTitle: string;
    problemLabel: string;
    contributionLabel: string;
    aiApproachLabel: string;
    evaluationLabel: string;
    outcomeLabel: string;
    stackLabel: string;
    demoBtn: string;
    demoPending: string;
    repoBtn: string;
    repoPending: string;
    cvBtn: string;
    cvPending: string;
    cvSectionHint: string;
  };
  articles: {
    sectionTitle: string;
    countSingle: string;
    countPlural: string;
    emptyNotice: string;
    backToAll: string;
    writtenBy: string;
    share: string;
    shared: string;
    nextArticle: string;
    notFoundTitle: string;
    notFoundDesc: string;
    backHome: string;
  };
  contact: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    submitPending: string;
    directLabel: string;
    emailPendingHint: string;
    copyEmail: string;
    copied: string;
    onlineLabel: string;
    socialPending: string;
  };
  footer: {
    menuTitle: string;
    socialTitle: string;
    statusTitle: string;
    backToTop: string;
    workLabel: string;
    copyright: string;
    builtBy: string;
  };
  dock: {
    ariaLabel: string;
    home: string;
    projects: string;
    articles: string;
  };
  ruler: {
    scrollbarAria: string;
    sectionsAria: string;
    jumpToPrefix: string;
    sections: {
      home: string;
      intro: string;
      statement: string;
      about: string;
      work: string;
      articles: string;
      contact: string;
    };
  };
  loader: {
    statusAria: string;
    loadingLabel: string;
    readyLabel: string;
    stepDom: string;
    stepFonts: string;
    stepMedia: string;
  };
}

export const uiCopy: Record<Lang, UiCopy> = {
  id: {
    nav: {
      mainAria: 'Navigasi utama',
      home: 'Beranda',
      projects: 'Proyek',
      about: 'Tentang',
      articles: 'Artikel',
      contact: 'Kontak',
      contactCta: 'Kontak',
      menu: 'Menu',
      close: 'Tutup',
      langAria: 'Pilihan bahasa',
      copyEmail: 'Salin email',
      emailCopied: 'Tersalin ✓',
      emailCopyFailed: 'Gagal menyalin',
      statusShort: 'Terbuka magang AI',
    },
    hero: {
      sectionAria: 'Perkenalan',
      cardHeaderTop: 'Kartu Identitas',
      cardHeaderBottom: 'AI Engineer',
      cardBadge: 'ID',
      cardNameLabel: 'Nama',
      cardNicknameLabel: 'Panggilan',
      cardLocationLabel: 'Domisili',
      cardRoleLabel: 'Peran',
      cardColorizeOn: 'Tampilkan foto berwarna',
      cardColorizeOff: 'Kembalikan foto monokrom',
      scrollLabel: 'Gulir ↓',
      viewProjectsCta: 'Lihat Proyek →',
      doodleLeftNote: '// adapt();',
      doodleRightLine1: 'train model',
      doodleRightLine2: 'eval metrics',
    },
    intro: {
      sectionAria: 'Pengantar profil',
      eyebrow: '( Pengantar )',
      focusTitle: 'Fokus',
      approachTitle: 'Pendekatan',
    },
    statement: {
      sectionAria: 'Pernyataan personal',
      scrollHint: 'GULIR',
    },
    about: {
      sectionAria: 'Tentang Michael',
      tabsAria: 'Bagian profil',
      step1: '(1) Pengalaman',
      step2: '(2) Pendidikan',
      step3: '(3) Teknologi',
      step4: '(4) Sertifikat',
      step5: '(5) Koneksi',
      pendingDoc: 'Dokumen menyusul',
      pendingLink: 'Tautan menyusul',
    },
    projects: {
      sectionTitle: 'Proyek pilihan',
      hoverHint: 'Arahkan untuk pratinjau · klik untuk detail',
      filterAria: 'Filter kategori proyek',
      seeAll: 'Semua',
      emptyFilter: 'Belum ada proyek pada kategori ini.',
      totalLabel: 'Total proyek',
      viewDetailsSuffix: 'lihat detail',
      closePanel: 'Tutup',
      prevProject: 'Proyek sebelumnya',
      nextProject: 'Proyek berikutnya',
      featuredBadge: 'Unggulan',
      caseStudyTitle: 'Studi Kasus AI',
      problemLabel: 'Masalah',
      contributionLabel: 'Kontribusi Pribadi',
      aiApproachLabel: 'Pendekatan AI',
      evaluationLabel: 'Evaluasi',
      outcomeLabel: 'Hasil',
      stackLabel: 'Teknologi & Topik',
      demoBtn: 'Buka Demo',
      demoPending: 'Demo (Menyusul)',
      repoBtn: 'Lihat Repositori',
      repoPending: 'Repositori (Menyusul)',
      cvBtn: 'Unduh CV (PDF)',
      cvPending: 'Unduh CV (PDF Menyusul)',
      cvSectionHint: 'Letakkan PDF di public/cv/ dan aktifkan di src/data/profile.ts',
    },
    articles: {
      sectionTitle: '(06) Artikel',
      countSingle: 'artikel',
      countPlural: 'artikel',
      emptyNotice:
        'Belum ada artikel yang dipublikasikan. Tambahkan tulisan di src/data/articles.ts dan ubah published menjadi true untuk menampilkan tautan Artikel di navigasi.',
      backToAll: '← Semua Artikel',
      writtenBy: 'Oleh',
      share: 'Bagikan ↗',
      shared: 'Tautan disalin ✓',
      nextArticle: 'Artikel Berikutnya',
      notFoundTitle: 'Artikel tidak ditemukan',
      notFoundDesc: 'Tautan artikel belum dipublikasikan atau slug tidak tersedia.',
      backHome: '← Kembali ke Beranda',
    },
    contact: {
      eyebrow: '(07) Kontak',
      titleLine1: 'Mari bekerja',
      titleLine2: 'bersama.',
      nameLabel: 'Nama Anda',
      namePlaceholder: 'Nama recruiter atau kolega',
      emailLabel: 'Email Anda',
      emailPlaceholder: 'nama@perusahaan.com',
      messageLabel: 'Pesan',
      messagePlaceholder: 'Sampaikan posisi magang, proyek, atau jadwal diskusi…',
      submitBtn: 'Kirim pesan',
      submitPending: 'Email belum diisi — aktifkan di src/data/profile.ts',
      directLabel: 'Atau tulis langsung ke saya',
      emailPendingHint: 'Isi alamat email di src/data/profile.ts untuk mengaktifkan mailto dan salin alamat.',
      copyEmail: 'Salin email',
      copied: 'Email disalin ✓',
      onlineLabel: 'Temukan saya di',
      socialPending: 'Menyusul',
    },
    footer: {
      menuTitle: 'Menu',
      socialTitle: 'Sosial',
      statusTitle: 'Status',
      backToTop: 'Kembali ke atas ↑',
      workLabel: 'Proyek',
      copyright: '© 2026 Michael Pratama Nasution. Hak cipta dilindungi.',
      builtBy: 'Dirancang & dibangun oleh kalehh.',
    },
    dock: {
      ariaLabel: 'Navigasi cepat',
      home: 'Beranda',
      projects: 'Proyek',
      articles: 'Artikel',
    },
    ruler: {
      scrollbarAria: 'Posisi gulir halaman',
      sectionsAria: 'Navigasi bagian halaman',
      jumpToPrefix: 'Lompat ke',
      sections: {
        home: 'BERANDA',
        intro: 'PENGANTAR',
        statement: 'PERNYATAAN',
        about: 'TENTANG',
        work: 'PROYEK',
        articles: 'ARTIKEL',
        contact: 'KONTAK',
      },
    },
    loader: {
      statusAria: 'Memuat portofolio',
      loadingLabel: 'MEMUAT PORTOFOLIO',
      readyLabel: 'SIAP',
      stepDom: 'Dokumen siap',
      stepFonts: 'Tipografi lokal',
      stepMedia: 'Aset visual',
    },
  },
  en: {
    nav: {
      mainAria: 'Main navigation',
      home: 'Home',
      projects: 'Projects',
      about: 'About',
      articles: 'Articles',
      contact: 'Contact',
      contactCta: 'Contact',
      menu: 'Menu',
      close: 'Close',
      langAria: 'Language selector',
      copyEmail: 'Copy email',
      emailCopied: 'Copied ✓',
      emailCopyFailed: 'Copy failed',
      statusShort: 'Open for AI intern',
    },
    hero: {
      sectionAria: 'Introduction',
      cardHeaderTop: 'The AI Engineer',
      cardHeaderBottom: 'Introduction Card',
      cardBadge: 'ID',
      cardNameLabel: 'Name',
      cardNicknameLabel: 'Nickname',
      cardLocationLabel: 'Based in',
      cardRoleLabel: 'Occupation',
      cardColorizeOn: 'Show photo in colour',
      cardColorizeOff: 'Show photo in monochrome',
      scrollLabel: 'Scroll ↓',
      viewProjectsCta: 'View Projects →',
      doodleLeftNote: '// adapt();',
      doodleRightLine1: 'train model',
      doodleRightLine2: 'eval metrics',
    },
    intro: {
      sectionAria: 'Profile introduction',
      eyebrow: '( Introduction )',
      focusTitle: 'Focus',
      approachTitle: 'Approach',
    },
    statement: {
      sectionAria: 'Personal statement',
      scrollHint: 'SCROLL',
    },
    about: {
      sectionAria: 'About Michael',
      tabsAria: 'About sections',
      step1: '(1) Experience',
      step2: '(2) Education',
      step3: '(3) Technologies',
      step4: '(4) Certificates',
      step5: '(5) Connect',
      pendingDoc: 'Document pending',
      pendingLink: 'Link pending',
    },
    projects: {
      sectionTitle: 'Selected projects',
      hoverHint: 'Hover to preview · click for details',
      filterAria: 'Filter projects by category',
      seeAll: 'See All',
      emptyFilter: 'No projects in this category yet.',
      totalLabel: 'Total projects',
      viewDetailsSuffix: 'view details',
      closePanel: 'Close',
      prevProject: 'Previous project',
      nextProject: 'Next project',
      featuredBadge: 'Featured',
      caseStudyTitle: 'AI Case Study',
      problemLabel: 'Problem',
      contributionLabel: 'Personal Contribution',
      aiApproachLabel: 'AI Approach',
      evaluationLabel: 'Evaluation',
      outcomeLabel: 'Outcome',
      stackLabel: 'Technologies & Topics',
      demoBtn: 'Open Demo',
      demoPending: 'Demo (Pending)',
      repoBtn: 'View Repository',
      repoPending: 'Repository (Pending)',
      cvBtn: 'Download CV (PDF)',
      cvPending: 'Download CV (PDF Pending)',
      cvSectionHint: 'Place PDF in public/cv/ and enable it in src/data/profile.ts',
    },
    articles: {
      sectionTitle: '(06) Articles',
      countSingle: 'article',
      countPlural: 'articles',
      emptyNotice:
        'No published articles yet. Add an entry in src/data/articles.ts and set published to true to show Articles in navigation.',
      backToAll: '← All Articles',
      writtenBy: 'By',
      share: 'Share ↗',
      shared: 'Link copied ✓',
      nextArticle: 'Next Article',
      notFoundTitle: 'Article not found',
      notFoundDesc: 'This article is either unpublished or the slug does not exist.',
      backHome: '← Back to Home',
    },
    contact: {
      eyebrow: '(07) Contact',
      titleLine1: "Let's work",
      titleLine2: 'together.',
      nameLabel: 'Your name',
      namePlaceholder: 'Recruiter or colleague name',
      emailLabel: 'Your email',
      emailPlaceholder: 'name@company.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Share internship role details, project scope, or schedule…',
      submitBtn: 'Send message',
      submitPending: 'Email not set yet — update src/data/profile.ts',
      directLabel: 'Or write to me directly',
      emailPendingHint: 'Fill your email address in src/data/profile.ts to activate mailto and copy.',
      copyEmail: 'Copy email',
      copied: 'Email copied ✓',
      onlineLabel: 'Find me online',
      socialPending: 'Pending',
    },
    footer: {
      menuTitle: 'Menu',
      socialTitle: 'Social',
      statusTitle: 'Status',
      backToTop: 'Back to top ↑',
      workLabel: 'Work',
      copyright: '© 2026 Michael Pratama Nasution. All rights reserved.',
      builtBy: 'Designed & built by kalehh.',
    },
    dock: {
      ariaLabel: 'Quick navigation',
      home: 'Home',
      projects: 'Projects',
      articles: 'Articles',
    },
    ruler: {
      scrollbarAria: 'Page scroll position',
      sectionsAria: 'Page sections',
      jumpToPrefix: 'Jump to',
      sections: {
        home: 'HOME',
        intro: 'INTRO',
        statement: 'STATEMENT',
        about: 'ABOUT',
        work: 'PROJECTS',
        articles: 'ARTICLES',
        contact: 'CONTACT',
      },
    },
    loader: {
      statusAria: 'Loading portfolio',
      loadingLabel: 'LOADING PORTFOLIO',
      readyLabel: 'READY',
      stepDom: 'Document ready',
      stepFonts: 'Local typography',
      stepMedia: 'Visual assets',
    },
  },
};
