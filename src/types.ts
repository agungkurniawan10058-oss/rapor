/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string;
  nis: string;
  nisn: string;
  name: string;
  gender: 'L' | 'P'; // Laki-laki / Perempuan
  class: string;      // e.g., "1 Ula", "2 Ula", "3 Ula", "1 Wustha", "2 Wustha"
  academicYear: string; // e.g., "2025/2026"
  birthPlace: string;
  birthDate: string;
  parentName: string; // Nama Orang Tua / Wali
  status: 'aktif' | 'lulus' | 'mutasi';
}

export interface Kitab {
  id: string;
  name: string;      // e.g., "Safinatun Najah", "Aqidatul Awam"
  category: string;  // e.g., "Fiqh", "Aqidah", "Akhlaq", "Nahwu", "Sorof", "Tajwid"
  kkm: number;       // Kriteria Ketuntasan Minimal, default 70
}

export interface Extracurricular {
  id: string;
  name: string;      // e.g., "Muhadharah (Khithabah)", "Pramuka", "Seni Kaligrafi", "Hadrah/Rebana"
}

export interface StudentExtracurricularGrade {
  extracurricularId: string;
  score: 'A' | 'B' | 'C' | 'D';
  description: string; // e.g., "Sangat aktif dalam kegiatan latihan pidato"
}

export interface StudentGrades {
  id: string;          // composite: studentId_academicYear_semester
  studentId: string;
  academicYear: string;
  semester: 1 | 2;
  kitabGrades: {
    [kitabId: string]: {
      cognitive: number; // Nilai Pengetahuan/Hafalan (0-100)
      behavior: number;  // Nilai Sikap/Adab (0-100)
    };
  };
  extracurriculars: StudentExtracurricularGrade[];
  attendance: {
    sakit: number;
    izin: number;
    alfa: number;
  };
  behavior: {
    kedisiplinan: 'A' | 'B' | 'C' | 'D';
    kebersihan: 'A' | 'B' | 'C' | 'D';
    sopanSantun: 'A' | 'B' | 'C' | 'D';
  };
  homeroomNotes: string;
  promotionDetails?: {
    isPromoted: boolean;      // Naik kelas / Tidak naik kelas
    targetClass: string;      // Kelas tujuan (e.g. "2 Ula")
    decisionNote: string;     // Catatan kenaikan kelas
    manuallySet: boolean;     // Apakah diubah manual oleh wali kelas
  };
}

export interface DiniyahConfig {
  diniyahName: string;        // Nama Madrasah Diniyah Takmiliyah
  address: string;            // Alamat Madrasah
  headName: string;           // Nama Kepala Madrasah Diniyah
  headNip: string;            // NIP / NIY Kepala Madrasah
  city: string;               // Kabupaten / Kota untuk tanda tangan (e.g. "Bogor")
  issueDate: string;          // Tanggal pembagian rapor (e.g. "2026-06-20")
  classesList: string[];      // Daftar Kelas yang tersedia
  logoBase64?: string;        // Base64 atau dataURL dari logo untuk dicetak di KOP
  logoUrl?: string;           // URL eksternal gambar logo alternatif
  useKopLogo?: boolean;       // Menyematkan logo pada Kop Surat
  customKopTitle?: string;    // Baris Yayasan / Lembaga Naungan di KOP (opsional)
  customKopSubtitle?: string; // Sub-judul KOP seperti BKPM atau Nomor Izin (opsional)
}

export interface UserAccount {
  id: string;
  name: string;
  username: string;
  password?: string;
  role: 'admin' | 'asatidz';
  classAssigned?: string; // e.g. "1 Ula" (as Wali Kelas)
  phone?: string;
}

