/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, Kitab, Extracurricular, StudentGrades, DiniyahConfig, UserAccount } from '../types';

export const INITIAL_CLASSES = [
  "1 Ula",
  "2 Ula",
  "3 Ula",
  "4 Ula",
  "1 Wustha",
  "2 Wustha",
  "3 Wustha"
];

export const DEFAULT_CONFIG: DiniyahConfig = {
  diniyahName: "MDT (Madrasah Diniyah Takmiliyah) Hidayatul Mubtadi'in",
  address: "Jl. KH. Wahid Hasyim No. 42, Kel. Kauman, Kec. Kota, Kudus, Jawa Tengah",
  headName: "K.H. Ahmad Muzakki, S.Pd.I.",
  headNip: "NIY. 198205122008031002",
  city: "Kudus",
  issueDate: "2026-06-20",
  classesList: INITIAL_CLASSES,
  logoBase64: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23059669"/><circle cx="50" cy="50" r="41" fill="none" stroke="%23fbbf24" stroke-width="2"/><path d="M30 65 L70 65 L60 45 L40 45 Z" fill="%23ffffff"/><path d="M50 20 L53 30 L63 30 L55 36 L58 46 L50 40 L42 46 L45 36 L37 30 L47 30 Z" fill="%23fbbf24"/><rect x="48" y="50" width="4" height="15" fill="%23059669"/></svg>`,
  logoUrl: "",
  useKopLogo: true,
  customKopTitle: "YAYASAN HIDAYATUL MUBTADI'IN KUDUS",
  customKopSubtitle: "BADAN KOORDINASI MADRASAH DINIYAH TAKMILIYAH (BKMDT) KABUPATEN KUDUS"
};

export const DEFAULT_KITABS: Kitab[] = [
  { id: "k1", name: "Mabadi' Al-Fiqhiyyah", category: "Fiqh", kkm: 70 },
  { id: "k2", name: "Safinatun Najah", category: "Fiqh", kkm: 75 },
  { id: "k3", name: "Aqidatul Awam", category: "Aqidah", kkm: 70 },
  { id: "k4", name: "Taysirul Kholaq", category: "Akhlaq", kkm: 75 },
  { id: "k5", name: "Khulasoh Nurul Yaqin", category: "Tarikh", kkm: 70 },
  { id: "k6", name: "Tuhfatul Athfal", category: "Tajwid", kkm: 70 },
  { id: "k7", name: "Al-Jurumiyah", category: "Nahwu", kkm: 75 },
  { id: "k8", name: "Amtsilah Tashrifiyah", category: "Sorof", kkm: 70 },
  { id: "k9", name: "Hafalan Juz 'Amma & Doa", category: "Al-Qur'an", kkm: 75 }
];

export const DEFAULT_EXTRACURRICULARS: Extracurricular[] = [
  { id: "e1", name: "Muhadharah (Latihan Pidato)" },
  { id: "e2", name: "Seni Kaligrafi Al-Qur'an" },
  { id: "e3", name: "Rebana / Seni Hadrah" },
  { id: "e4", name: "Pencak Silat Pagar Nusa" }
];

export const DEFAULT_STUDENTS: Student[] = [
  {
    id: "s1",
    nis: "20261001",
    nisn: "0123456789",
    name: "Muhammad Rizky Al-Fatih",
    gender: "L",
    class: "1 Ula",
    academicYear: "2025/2026",
    birthPlace: "Kudus",
    birthDate: "2015-08-14",
    parentName: "H. Syukur Raharjo",
    status: "aktif"
  },
  {
    id: "s2",
    nis: "20261002",
    nisn: "0123456790",
    name: "Aisyah Humaira Az-Zahra",
    gender: "P",
    class: "1 Ula",
    academicYear: "2025/2026",
    birthPlace: "Semarang",
    birthDate: "2015-11-22",
    parentName: "Ustadz Lukman Hakim",
    status: "aktif"
  },
  {
    id: "s3",
    nis: "20252005",
    nisn: "0112233445",
    name: "Ahmad Fathoni",
    gender: "L",
    class: "2 Ula",
    academicYear: "2025/2026",
    birthPlace: "Kudus",
    birthDate: "2014-04-03",
    parentName: "Slamet Santoso",
    status: "aktif"
  },
  {
    id: "s4",
    nis: "20252006",
    nisn: "0112233446",
    name: "Fatimatuz Zahro",
    gender: "P",
    class: "2 Ula",
    academicYear: "2025/2026",
    birthPlace: "Demak",
    birthDate: "2014-09-17",
    parentName: "Musthofa Kamal",
    status: "aktif"
  },
  {
    id: "s5",
    nis: "20243011",
    nisn: "0109876543",
    name: "Zulfa Naela Shofia",
    gender: "P",
    class: "3 Ula",
    academicYear: "2025/2026",
    birthPlace: "Jepara",
    birthDate: "2013-01-29",
    parentName: "Ahmad Syakir",
    status: "aktif"
  },
  {
    id: "s6",
    nis: "20243012",
    nisn: "0109876544",
    name: "Abdurrahman Wahid",
    gender: "L",
    class: "3 Ula",
    academicYear: "2025/2026",
    birthPlace: "Surabaya",
    birthDate: "2013-05-15",
    parentName: "K.H. Sholeh Basri",
    status: "aktif"
  }
];

export const DEFAULT_GRADES: StudentGrades[] = [
  // s1 (Rizky) - Semester 1
  {
    id: "s1_20252026_1",
    studentId: "s1",
    academicYear: "2025/2026",
    semester: 1,
    kitabGrades: {
      k1: { cognitive: 80, behavior: 85 },
      k3: { cognitive: 78, behavior: 82 },
      k5: { cognitive: 75, behavior: 80 },
      k6: { cognitive: 82, behavior: 88 },
      k9: { cognitive: 85, behavior: 90 }
    },
    extracurriculars: [
      { extracurricularId: "e1", score: "A", description: "Sangat percaya diri dalam penyampaian khutbah" },
      { extracurricularId: "e3", score: "B", description: "Cukup baik dalam menyelaraskan ritme hadrah" }
    ],
    attendance: { sakit: 1, izin: 2, alfa: 0 },
    behavior: {
      kedisiplinan: "B",
      kebersihan: "A",
      sopanSantun: "A"
    },
    homeroomNotes: "Alhamdulillah, Rizky menunjukkan perkembangan adab dan hafalan yang baik di semester pertama ini. Pertahankan prestasimu!"
  },
  // s1 (Rizky) - Semester 2 (Auto Promotion Eligible)
  {
    id: "s1_20252026_2",
    studentId: "s1",
    academicYear: "2025/2026",
    semester: 2,
    kitabGrades: {
      k1: { cognitive: 85, behavior: 88 },
      k3: { cognitive: 82, behavior: 84 },
      k5: { cognitive: 80, behavior: 82 },
      k6: { cognitive: 88, behavior: 90 },
      k9: { cognitive: 90, behavior: 92 }
    },
    extracurriculars: [
      { extracurricularId: "e1", score: "A", description: "Penyampaian pidato sangat runtut dan lancar" },
      { extracurricularId: "e3", score: "A", description: "Mampu memimpin ketukan hadrah dan vokal pendukung" }
    ],
    attendance: { sakit: 0, izin: 1, alfa: 0 },
    behavior: {
      kedisiplinan: "A",
      kebersihan: "A",
      sopanSantun: "A"
    },
    homeroomNotes: "Prestasi Rizky luar biasa di semester ini. Hafalan Juz 'Amma meningkat pesat dan sikap di kelas dapat menjadi teladan teman sebaya.",
    promotionDetails: {
      isPromoted: true,
      targetClass: "2 Ula",
      decisionNote: "Naik ke Kelas 2 Ula karena seluruh nilai di atas KKM dan tingkat kehadiran sangat baik.",
      manuallySet: false
    }
  },
  // s2 (Aisyah) - Semester 1
  {
    id: "s2_20252026_1",
    studentId: "s2",
    academicYear: "2025/2026",
    semester: 1,
    kitabGrades: {
      k1: { cognitive: 95, behavior: 95 },
      k3: { cognitive: 92, behavior: 92 },
      k5: { cognitive: 90, behavior: 94 },
      k6: { cognitive: 94, behavior: 96 },
      k9: { cognitive: 98, behavior: 98 }
    },
    extracurriculars: [
      { extracurricularId: "e2", score: "A", description: "Memiliki goresan khat yang sangat rapi dan estetik" }
    ],
    attendance: { sakit: 0, izin: 0, alfa: 0 },
    behavior: {
      kedisiplinan: "A",
      kebersihan: "A",
      sopanSantun: "A"
    },
    homeroomNotes: "Aisyah adalah santriwati dengan kecerdasan luar biasa dan budi pekerti yang luhur. Nilai rapor yang istimewa!"
  },
  // s2 (Aisyah) - Semester 2
  {
    id: "s2_20252026_2",
    studentId: "s2",
    academicYear: "2025/2026",
    semester: 2,
    kitabGrades: {
      k1: { cognitive: 96, behavior: 98 },
      k3: { cognitive: 95, behavior: 96 },
      k5: { cognitive: 94, behavior: 95 },
      k6: { cognitive: 96, behavior: 97 },
      k9: { cognitive: 100, behavior: 100 }
    },
    extracurriculars: [
      { extracurricularId: "e2", score: "A", description: "Menguasai kaidah Naskhi dan Tsuluts dengan sempurna" }
    ],
    attendance: { sakit: 1, izin: 0, alfa: 0 },
    behavior: {
      kedisiplinan: "A",
      kebersihan: "A",
      sopanSantun: "A"
    },
    homeroomNotes: "Subhanallah, hasil belajar yang sangat memuaskan. Juara umum kelas 1 Ula. Tingkatkan terus hafalan dan pengamalan ilmunya.",
    promotionDetails: {
      isPromoted: true,
      targetClass: "2 Ula",
      decisionNote: "Naik ke Kelas 2 Ula dengan prestasi unggulan (Juara Kelas).",
      manuallySet: false
    }
  },
  // s3 (Ahmad Fathoni) - Semester 2 (Has some failing items for testing automatic logic)
  {
    id: "s3_20252026_2",
    studentId: "s3",
    academicYear: "2025/2026",
    semester: 2,
    kitabGrades: {
      k2: { cognitive: 63, behavior: 70 }, // failing (KKM 75)
      k3: { cognitive: 65, behavior: 68 }, // failing (KKM 70)
      k4: { cognitive: 70, behavior: 75 }, // failing (KKM 75)
      k8: { cognitive: 72, behavior: 75 },
      k9: { cognitive: 76, behavior: 78 }
    },
    extracurriculars: [
      { extracurricularId: "e4", score: "B", description: "Cukup baik dalam memahami jurus dasar" }
    ],
    attendance: { sakit: 5, izin: 4, alfa: 8 }, // high absences
    behavior: {
      kedisiplinan: "C",
      kebersihan: "B",
      sopanSantun: "B"
    },
    homeroomNotes: "Ahmad Fathoni perlu lebih tekun belajar dan mengurangi ketidakhadiran tanpa keterangan (Alfa). Banyak materi kitab dasar yang perlu diulang.",
    promotionDetails: {
      isPromoted: false,
      targetClass: "2 Ula",
      decisionNote: "Tinggal di Kelas 2 Ula karena terdapat 3 mata pelajaran dengan nilai di bawah KKM dan tingkat absensi alfa yang tinggi.",
      manuallySet: false
    }
  }
];

export const DEFAULT_USERS: UserAccount[] = [
  {
    id: "admin",
    name: "Administrator Utama",
    username: "admin",
    password: "admin123",
    role: "admin"
  },
  {
    id: "u1",
    name: "Ustadz H. Ahmad Syarif",
    username: "ahmad",
    password: "ahmad123",
    role: "asatidz",
    classAssigned: "1 Ula",
    phone: "08123456789"
  },
  {
    id: "u2",
    name: "Ustadzah Siti Aminah",
    username: "siti",
    password: "siti123",
    role: "asatidz",
    classAssigned: "2 Ula",
    phone: "08567891234"
  },
  {
    id: "u3",
    name: "Ustadz Mansur Al-Hafiz",
    username: "mansur",
    password: "mansur123",
    role: "asatidz",
    classAssigned: "3 Ula",
    phone: "08912345678"
  }
];

