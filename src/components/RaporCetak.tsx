/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Student, Kitab, Extracurricular, StudentGrades, DiniyahConfig } from '../types';
import { Printer, ChevronDown, Award, Calendar, BookOpen, Clock, Heart } from 'lucide-react';

interface RaporCetakProps {
  students: Student[];
  kitabs: Kitab[];
  extracurriculars: Extracurricular[];
  grades: StudentGrades[];
  config: DiniyahConfig;
}

export default function RaporCetak({
  students,
  kitabs,
  extracurriculars,
  grades,
  config
}: RaporCetakProps) {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [selectedSemester, setSelectedSemester] = useState<1 | 2>(2); // Default to Semester 2

  // Find target student
  const student = students.find(s => s.id === selectedStudentId);

  // Find student's matched grades for that semester
  const studentGrades = grades.find(g => 
    g.studentId === selectedStudentId && 
    g.semester === selectedSemester
  );

  // Filter students to only active
  const activeStudents = students.filter(s => s.status === 'aktif');

  // Trigger browser print
  const handlePrint = () => {
    // We can briefly target the printable area or rely on browser media query (the print:xx styles)
    window.print();
  };

  // Convert digit to letters for Indonesian grading (e.g. 80 -> Delapan Puluh)
  const numberToIndonesianWords = (num: number): string => {
    const units = ["Nol", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
    
    const translate = (n: number): string => {
      if (n < 12) return units[n];
      if (n < 20) return translate(n - 10) + " Belas";
      if (n < 100) {
        const tens = Math.floor(n / 10);
        const remainder = n % 10;
        return translate(tens) + " Puluh" + (remainder > 0 ? " " + translate(remainder) : "");
      }
      if (n === 100) return "Seratus";
      return n.toString();
    };

    return translate(num);
  };

  // Convert date string YYYY-MM-DD to Indonesian informal format (e.g., 20 Jun 2026)
  const formatIndonesianDate = (dateVal?: string): string => {
    if (!dateVal) return '-';
    const parts = dateVal.split('-');
    if (parts.length !== 3) return dateVal;
    
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni", 
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    
    const day = parseInt(parts[2]);
    const monthIdx = parseInt(parts[1]) - 1;
    const year = parts[0];
    
    return `${day} ${months[monthIdx]} ${year}`;
  };

  // Helper score categorization (A, B, C, D)
  const getScorePredicate = (score: number, kkm: number): string => {
    if (score >= 88) return "Sangat Baik";
    if (score >= kkm) return "Baik";
    if (score >= 60) return "Cukup";
    return "Kurang";
  };

  // Convert numeric behavior/sikap score to letter predicate
  const getSikapAlphabetPredicate = (score: number): 'A' | 'B' | 'C' | 'D' => {
    if (score >= 88) return 'A';
    if (score >= 75) return 'B';
    if (score >= 60) return 'C';
    return 'D';
  };

  // Total calculations
  let cognitiveSum = 0;
  let behaviorSum = 0;
  let subjectsCount = 0;

  if (studentGrades) {
    Object.entries(studentGrades.kitabGrades).forEach(([kitabId, score]) => {
      cognitiveSum += score.cognitive;
      behaviorSum += score.behavior;
      subjectsCount++;
    });
  }

  const avgCognitive = subjectsCount > 0 ? Math.round((cognitiveSum / subjectsCount) * 10) / 10 : 0;
  const avgBehavior = subjectsCount > 0 ? Math.round((behaviorSum / subjectsCount) * 10) / 10 : 0;

  return (
    <div className="space-y-6">
      {/* Top Controls: Selector and Action Button (Hidden during print) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div className="flex flex-wrap gap-4 items-center">
          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-1.5">Pilih Santri</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="px-3 py-2 text-xs font-sans font-semibold rounded-lg bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:border-emerald-500 w-52"
            >
              <option value="" disabled>-- Pilih Santri --</option>
              {activeStudents.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.class})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-1.5">Semester</label>
            <div className="flex rounded-lg overflow-hidden border border-slate-200">
              <button
                onClick={() => setSelectedSemester(1)}
                className={`px-3 py-1.8 text-xs font-sans font-semibold transition ${
                  selectedSemester === 1 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Semester Ganjil (1)
              </button>
              <button
                onClick={() => setSelectedSemester(2)}
                className={`px-3 py-1.8 text-xs font-sans font-semibold transition ${
                  selectedSemester === 2 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Semester Genap (2)
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={handlePrint}
          disabled={!studentGrades}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-sans text-sm font-semibold shadow-md transition"
        >
          <Printer className="w-4 h-4" />
          Cetak Rapor Madin (PDF)
        </button>
      </div>

      {!student ? (
        <div className="bg-white p-12 text-center text-slate-400 italic rounded-2xl border border-slate-100 print:hidden">
          Pilih santri untuk mencetak rincian rapor.
        </div>
      ) : !studentGrades ? (
        <div className="bg-white p-12 text-center text-slate-400 italic rounded-2xl border border-slate-100 space-y-3 print:hidden">
          <Clock className="w-8 h-8 text-amber-500 mx-auto" />
          <div>Belum ada data nilai yang diinput untuk santri <strong>{student.name}</strong> di Semester {selectedSemester}.</div>
          <p className="text-xs text-slate-500">Hubungi atau masuk ke menu "Input Nilai" untuk melengkapi administrasi rapot.</p>
        </div>
      ) : (
        /* PRINTABLE RAPOR COVERSHEET SHEET COMPONENT */
        <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-8 md:p-12 mx-auto max-w-[210mm] min-h-[297mm] print:shadow-none print:p-0 print:border-none" id="printable-rapor-sheet">
          {/* Official Diniyah Header */}
          <div className="border-b-4 border-double border-slate-800 pb-4 mb-6">
            <div className={`flex items-center gap-4 ${config.useKopLogo ? 'justify-between' : 'justify-center text-center'}`}>
              
              {/* Left Logo Side */}
              {config.useKopLogo && (config.logoBase64 || config.logoUrl) ? (
                <div className="flex-shrink-0 w-16 h-16">
                  <img 
                    src={config.logoBase64 || config.logoUrl} 
                    alt="Logo MDT" 
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 object-contain"
                  />
                </div>
              ) : config.useKopLogo ? (
                <div className="flex-shrink-0 w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-400 text-xs text-center border">
                  Logo
                </div>
              ) : null}

              {/* Central Text Detail Block */}
              <div className="flex-1 text-center font-sans">
                {config.useKopLogo && config.customKopTitle && (
                  <p className="text-[10px] font-bold text-slate-700 tracking-wider uppercase">
                    {config.customKopTitle}
                  </p>
                )}
                {config.useKopLogo && config.customKopSubtitle && (
                  <p className="text-[9px] font-semibold text-slate-500 tracking-wide uppercase leading-tight mt-0.5">
                    {config.customKopSubtitle}
                  </p>
                )}
                <h1 className="text-md sm:text-lg font-extrabold text-slate-900 uppercase tracking-wide leading-tight mt-1">
                  {config.diniyahName}
                </h1>
                <p className="text-[10px] text-slate-600 mt-1 leading-relaxed">
                  {config.address}
                </p>
              </div>

              {/* Right spacer to balance layout during print */}
              {config.useKopLogo && (
                <div className="w-16 h-16 invisible hidden md:block"></div>
              )}
            </div>

            <div className="text-center mt-3">
              <div className="text-[10px] font-mono font-bold text-slate-800 bg-slate-100 inline-block px-4 py-1 rounded">
                LAPORAN HASIL BELAJAR SANTRI (RAPOR DINIYAH)
              </div>
            </div>
          </div>

          {/* Student profile metadata table */}
          <div className="grid grid-cols-2 gap-4 text-xs font-sans text-slate-800 mb-6">
            <div className="space-y-1.5">
              <div className="flex">
                <span className="w-32 text-slate-500">Nama Santri</span>
                <span className="w-4 text-center">:</span>
                <strong className="text-slate-900 uppercase font-bold">{student.name}</strong>
              </div>
              <div className="flex">
                <span className="w-32 text-slate-500">No. Induk Santri (NIS)</span>
                <span className="w-4 text-center">:</span>
                <span className="font-mono">{student.nis}</span>
              </div>
              <div className="flex">
                <span className="w-32 text-slate-500">NISN</span>
                <span className="w-4 text-center">:</span>
                <span className="font-mono">{student.nisn || '-'}</span>
              </div>
              <div className="flex">
                <span className="w-32 text-slate-500">Tempat, Tgl Lahir</span>
                <span className="w-4 text-center">:</span>
                <span>{student.birthPlace || 'Kudus'}, {formatIndonesianDate(student.birthDate)}</span>
              </div>
            </div>

            <div className="space-y-1.5 pl-4 border-l border-slate-100">
              <div className="flex">
                <span className="w-32 text-slate-500">Ditingkatkan Kelas</span>
                <span className="w-4 text-center">:</span>
                <strong className="text-slate-900">{student.class}</strong>
              </div>
              <div className="flex">
                <span className="w-32 text-slate-500">Tahun Ajaran</span>
                <span className="w-4 text-center">:</span>
                <span className="font-mono">{student.academicYear}</span>
              </div>
              <div className="flex">
                <span className="w-32 text-slate-500">Semester</span>
                <span className="w-4 text-center">:</span>
                <span>{selectedSemester === 1 ? '1 (Ganjil)' : '2 (Genap)'}</span>
              </div>
              <div className="flex">
                <span className="w-32 text-slate-500">Wali Santri / Ortu</span>
                <span className="w-4 text-center">:</span>
                <span>{student.parentName}</span>
              </div>
            </div>
          </div>

          {/* MAIN TABLE: KITAB ACADEMIC GRADES */}
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-xs font-bold font-mono tracking-wider text-slate-500 uppercase">
                A. BIDANG PENGETAHUAN (KOGNITIF) & AKHLAQ KITAB
              </h3>
              <table className="w-full text-left border border-slate-300 border-collapse font-sans text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-800 font-bold border-b border-slate-300">
                    <th className="py-2.5 px-3 border-r border-slate-300 text-center w-10">No</th>
                    <th className="py-2.5 px-3 border-r border-slate-300">Kitab / Mata Kuliah</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 text-center w-14">KKM</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 text-center w-16">Nilai Pengetahuan</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 text-center w-16">Predikat Sikap/Adab</th>
                    <th className="py-2.5 px-3 border-r border-slate-300 text-center w-36">Terbilang</th>
                    <th className="py-2.5 px-3 text-center w-24">Deskripsi/Predikat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {Object.keys(studentGrades.kitabGrades).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400 italic">
                        Belum ada nilai terisi.
                      </td>
                    </tr>
                  ) : (
                    Object.entries(studentGrades.kitabGrades).map(([kitabId, scores], index) => {
                      const kitab = kitabs.find(k => k.id === kitabId);
                      if (!kitab) return null;

                      const predicate = getScorePredicate(scores.cognitive, kitab.kkm);
                      const isFailing = scores.cognitive < kitab.kkm;

                      return (
                        <tr key={kitabId} className="hover:bg-slate-50 transition">
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono">{index + 1}</td>
                          <td className="py-2 px-3 border-r border-slate-300 font-bold text-slate-900">{kitab.name}</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono font-semibold">{kitab.kkm}</td>
                          <td className={`py-2 px-3 border-r border-slate-300 text-center font-mono font-bold text-sm ${
                            isFailing ? 'text-rose-600' : 'text-slate-800'
                          }`}>
                            {scores.cognitive}
                          </td>
                          <td className="py-2 px-3 border-r border-slate-300 text-center font-mono font-bold text-slate-850">{getSikapAlphabetPredicate(scores.behavior)}</td>
                          <td className="py-2 px-3 border-r border-slate-300 text-slate-500 leading-tight italic">
                            {numberToIndonesianWords(scores.cognitive)}
                          </td>
                          <td className={`py-2 px-3 text-center text-[11px] font-semibold ${
                            isFailing ? 'text-rose-600' : 'text-slate-700'
                          }`}>
                            {predicate}
                          </td>
                        </tr>
                      );
                    })
                  )}

                  {/* Summary row */}
                  <tr className="bg-slate-50/50 font-bold border-t border-slate-300">
                    <td colSpan={2} className="py-2 px-3 border-r border-slate-300 text-right">Rata-rata Nilai:</td>
                    <td className="py-2 px-3 border-r border-slate-300 text-center font-mono">-</td>
                    <td className="py-2 px-3 border-r border-slate-300 text-center font-mono text-sm text-emerald-800">{avgCognitive}</td>
                    <td className="py-2 px-3 border-r border-slate-300 text-center font-mono text-xs">{getSikapAlphabetPredicate(avgBehavior)}</td>
                    <td colSpan={2} className="py-2 px-3 font-mono text-[10px] text-slate-500 normal-case font-normal italic">
                      KKM tercapai dengan rata-rata kumulatif memuaskan.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SECONDARY INFO GRID: EXTRACURRICULAR, ATTENDANCES, AND AKHLAQ GENERAL METRICS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 print:grid-cols-2">
              {/* Box 1: Extracurricular table */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold font-mono tracking-wider text-slate-500 uppercase">
                  B. KEGIATAN ESKUL (EKSTRAKURIKULER)
                </h3>
                <table className="w-full text-left border border-slate-300 border-collapse font-sans text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-800 font-bold border-b border-slate-300">
                      <th className="py-2 px-2.5 border-r border-slate-300 w-10 text-center">No</th>
                      <th className="py-2 px-2.5 border-r border-slate-300">Jenis Kegiatan</th>
                      <th className="py-2 px-2.5 border-r border-slate-300 text-center w-14">Nilai</th>
                      <th className="py-2 px-2.5">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-300">
                    {studentGrades.extracurriculars.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-5 text-center text-slate-400 italic">
                          Tidak mengikuti ekstrakurikuler.
                        </td>
                      </tr>
                    ) : (
                      studentGrades.extracurriculars.map((e, index) => {
                        const extra = extracurriculars.find(item => item.id === e.extracurricularId);
                        return (
                          <tr key={index}>
                            <td className="py-1.5 px-2.5 border-r border-slate-300 text-center font-mono">{index + 1}</td>
                            <td className="py-1.5 px-2.5 border-r border-slate-300 font-medium text-slate-800">{extra?.name}</td>
                            <td className="py-1.5 px-2.5 border-r border-slate-300 text-center font-mono font-bold text-slate-900">{e.score}</td>
                            <td className="py-1.5 px-2.5 text-slate-500 text-[10px] leading-tight truncate max-w-[120px]" title={e.description}>
                              {e.description || '-'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Box 2: Attendance and Behavior overview */}
              <div className="grid grid-cols-2 gap-3">
                {/* Attendance table */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold font-mono tracking-wider text-slate-500 uppercase">
                    C. PRESENSI (ABSENSI)
                  </h3>
                  <table className="w-full text-left border border-slate-300 border-collapse font-sans text-xs">
                    <tbody className="divide-y divide-slate-300">
                      <tr>
                        <td className="py-2 px-3 border-r border-slate-300 bg-slate-50 text-slate-700 w-24">1. Sakit</td>
                        <td className="py-2 px-3 font-mono font-bold text-slate-800 text-center">{studentGrades.attendance.sakit} hari</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 border-r border-slate-300 bg-slate-50 text-slate-700">2. Izin</td>
                        <td className="py-2 px-3 font-mono font-bold text-slate-800 text-center">{studentGrades.attendance.izin} hari</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 border-r border-slate-300 bg-slate-50 text-slate-700">3. Tanpa Keterangan</td>
                        <td className="py-2 px-3 font-mono font-bold text-center text-rose-700 bg-rose-50/20">{studentGrades.attendance.alfa} hari</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Attitudes table */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold font-mono tracking-wider text-slate-500 uppercase">
                    D. SIKAP & AKHLAQ
                  </h3>
                  <table className="w-full text-left border border-slate-300 border-collapse font-sans text-xs">
                    <tbody className="divide-y divide-slate-300">
                      <tr>
                        <td className="py-2 px-3 border-r border-slate-300 bg-slate-50 text-slate-700 w-28">1. Kedisiplinan</td>
                        <td className="py-2 px-3 font-mono font-bold text-slate-800 text-center">{studentGrades.behavior.kedisiplinan}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 border-r border-slate-300 bg-slate-50 text-slate-700">2. Kebersihan</td>
                        <td className="py-2 px-3 font-mono font-bold text-slate-800 text-center">{studentGrades.behavior.kebersihan}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 border-r border-slate-300 bg-slate-50 text-slate-700">3. Sopan Santun / Adab</td>
                        <td className="py-2 px-3 font-mono font-bold text-slate-800 text-center">{studentGrades.behavior.sopanSantun}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* HOMEROOM NOTES */}
            {studentGrades.homeroomNotes && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold font-mono tracking-wider text-slate-500 uppercase">
                  E. CATATAN & WEJANGAN WALI KELAS
                </h3>
                <div className="border border-slate-300 p-3 rounded text-xs text-slate-700 font-sans italic bg-slate-50/30 leading-relaxed font-semibold">
                  "{studentGrades.homeroomNotes}"
                </div>
              </div>
            )}

            {/* PROMOTION STATUS BOX (Only applicable in semester 2) */}
            {selectedSemester === 2 && studentGrades.promotionDetails && (
              <div className="border-2 border-slate-800 p-4 rounded-xl text-center space-y-1 bg-slate-50">
                <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                  Keputusan Kenaikan Kelas Akhir Semester
                </div>
                <div className="text-sm font-bold text-slate-900 font-sans uppercase">
                  Berdasarkan musyawarah, Santri dinyatakan :{' '}
                  <span className={studentGrades.promotionDetails.isPromoted ? 'text-emerald-700 font-extrabold underline' : 'text-rose-700 font-extrabold underline'}>
                    {studentGrades.promotionDetails.isPromoted ? 'NAIK KELAS' : 'TIDAK NAIK KELAS'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 font-sans leading-relaxed">
                  {studentGrades.promotionDetails.decisionNote}
                </p>
              </div>
            )}

            {/* SIGNATURES BLOCK */}
            <div className="pt-8 space-y-6 text-center text-[11px] font-sans text-slate-800">
              {/* Row 1: Orang Tua Wali Santri and Wali Kelas */}
              <div className="grid grid-cols-2 gap-4">
                {/* Parent */}
                <div className="space-y-14">
                  <div>
                    <p className="invisible">Kudus, ...</p>
                    <p>Mengetahui,</p>
                    <strong className="block font-semibold">Orang Tua / Wali Santri</strong>
                  </div>
                  <div>
                    <div className="w-32 mx-auto border-b border-slate-600"></div>
                    <p className="text-[10px] text-slate-400 mt-1 font-mono">(Nama Jelas / Wali)</p>
                  </div>
                </div>

                {/* Teacher */}
                <div className="space-y-14">
                  <div>
                    <p>{config.city}, {formatIndonesianDate(config.issueDate)}</p>
                    <p>Mengetahui,</p>
                    <strong className="block font-semibold">Wali Kelas</strong>
                  </div>
                  <div>
                    <div className="w-32 mx-auto border-b border-slate-600"></div>
                    <p className="text-[10px] text-slate-500 font-medium font-sans">Ustadz/Ustadzah Wali Kelas</p>
                  </div>
                </div>
              </div>

              {/* Row 2: Kepala Madrasah / Ketua Diniyah (Centered at the bottom between them) */}
              <div className="flex justify-center pt-2">
                <div className="w-64 space-y-14 text-center">
                  <div>
                    <p>Menyetujui,</p>
                    <strong className="block font-semibold">Kepala Madrasah Diniyah</strong>
                  </div>
                  <div>
                    <strong className="block underline font-extrabold">{config.headName}</strong>
                    {config.headNip && (
                      <span className="text-[10px] text-slate-500 block font-mono mt-0.5">{config.headNip}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
