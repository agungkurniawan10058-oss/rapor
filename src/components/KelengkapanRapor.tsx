/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Student, Kitab, StudentGrades, UserAccount } from '../types';
import { 
  ClipboardCheck, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Search, 
  ArrowRight, 
  FileText, 
  Sparkles,
  Award,
  BookOpen,
  Frown
} from 'lucide-react';

interface KelengkapanRaporProps {
  students: Student[];
  kitabs: Kitab[];
  grades: StudentGrades[];
  classesList: string[];
  currentUser: UserAccount | null;
  onNavigateToTab: (tab: string, arg?: any) => void;
  onSelectStudentForReport?: (studentId: string) => void;
}

export default function KelengkapanRapor({
  students,
  kitabs,
  grades,
  classesList,
  currentUser,
  onNavigateToTab,
  onSelectStudentForReport
}: KelengkapanRaporProps) {
  // Set default class based on logged in user's class (if asatidz)
  const [selectedClass, setSelectedClass] = useState(() => {
    if (currentUser && currentUser.role === 'asatidz' && currentUser.classAssigned) {
      return currentUser.classAssigned;
    }
    return classesList[0] || '1 Ula';
  });
  
  const [selectedSemester, setSelectedSemester] = useState<1 | 2>(2);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter students of selected class
  const classStudents = students.filter(s => s.class === selectedClass && s.status === 'aktif');

  // Search filter
  const filteredStudents = classStudents.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.nis.includes(searchQuery)
  );

  // Helper inside loop to get grade instance
  const getStudentGrades = (studentId: string): StudentGrades | undefined => {
    const compositeId = `${studentId}_2025/2026_${selectedSemester}`;
    return grades.find(g => g.id === compositeId || (g.studentId === studentId && g.semester === selectedSemester));
  };

  // Integrity checklist check function
  const checkCompleteness = (student: Student) => {
    const studentGrades = getStudentGrades(student.id);
    
    // 1. Biodata check
    const bioComplete = !!(student.name && student.nis && student.nisn && student.birthPlace && student.birthDate && student.parentName);
    
    // 2. Kitab grades check
    const filledKitabs = studentGrades ? Object.keys(studentGrades.kitabGrades || {}).length : 0;
    const totalKitabs = kitabs.length;
    const kitabsPercent = totalKitabs > 0 ? Math.round((filledKitabs / totalKitabs) * 100) : 0;
    const kitabsComplete = filledKitabs >= totalKitabs;

    // 3. Extra marks & behavior check
    const hasBehaviorMarks = studentGrades?.behavior && 
      !!(studentGrades.behavior.kedisiplinan && studentGrades.behavior.kebersihan && studentGrades.behavior.sopanSantun);
    
    // 4. Attendance
    const hasAttendance = studentGrades?.attendance !== undefined;

    // 5. Homeroom notes
    const hasNotes = studentGrades?.homeroomNotes && studentGrades.homeroomNotes.trim().length > 3;

    // 6. Promotion details (if semester 2)
    const hasPromotion = selectedSemester === 2 
      ? !!(studentGrades?.promotionDetails && studentGrades.promotionDetails.targetClass) 
      : true;

    // Total status
    const isReady = bioComplete && kitabsComplete && hasBehaviorMarks && hasAttendance && hasNotes && hasPromotion;

    return {
      bioComplete,
      filledKitabs,
      totalKitabs,
      kitabsPercent,
      kitabsComplete,
      hasBehaviorMarks,
      hasAttendance,
      hasNotes,
      hasPromotion,
      isReady
    };
  };

  // Metrics calculation
  const totalStudentsCount = classStudents.length;
  let readyCount = 0;
  let partialCount = 0;

  classStudents.forEach(s => {
    const status = checkCompleteness(s);
    if (status.isReady) {
      readyCount++;
    } else {
      partialCount++;
    }
  });

  const classPercentComplete = totalStudentsCount > 0 
    ? Math.round((readyCount / totalStudentsCount) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-emerald-600" />
            Kelengkapan Pengisian Nilai & Rapor Santri
          </h2>
          <p className="text-xs text-slate-500 font-sans">
            Lihat visualisasi kelengkapan data santri, nilai kitab, absensi, ekskul, dan catatan kenaikan kelas per-rombel.
          </p>
        </div>

        {/* Selected class selector widget */}
        <div className="flex flex-wrap items-center gap-2">
          <div>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              disabled={!!(currentUser && currentUser.role === 'asatidz' && currentUser.classAssigned)}
              className="px-3 py-1.5 text-xs font-sans rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {classesList.map(cls => (
                <option key={cls} value={cls}>Kelas {cls}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(Number(e.target.value) as 1 | 2)}
              className="px-3 py-1.5 text-xs font-sans rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value={1}>Semester I (Ganjil)</option>
              <option value={2}>Semester II (Genap)</option>
            </select>
          </div>
        </div>
      </div>

      {currentUser && currentUser.role === 'asatidz' && currentUser.classAssigned && (
        <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs font-sans text-indigo-800 font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600 flex-shrink-0" />
          <span>
            Sedang menampilkan kelengkapan kelas pengawasan Anda: <strong>Kelas {currentUser.classAssigned}</strong>.
          </span>
        </div>
      )}

      {/* Bento-like Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total students */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block">Total Santri</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-sans text-slate-800">{totalStudentsCount}</span>
            <span className="text-xs text-slate-500">Santri Aktif</span>
          </div>
        </div>

        {/* Ready to Print */}
        <div className="bg-white border border-emerald-100 rounded-2xl p-4 shadow-3xs hover:border-emerald-200 transition flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-emerald-600 block">Siap Cetak (Lengkap 100%)</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-sans text-emerald-700">{readyCount}</span>
            <span className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-700 font-sans font-bold rounded-full">
              {classPercentComplete}% Selesai
            </span>
          </div>
        </div>

        {/* Partial Input needed */}
        <div className="bg-white border border-amber-100 rounded-2xl p-4 shadow-3xs flex flex-col justify-between">
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-amber-600 block">Belum Lengkap</span>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-sans text-amber-700">{partialCount}</span>
            <span className="text-xs text-slate-500">Memerlukan input</span>
          </div>
        </div>

        {/* High-quality progress bar card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-3xs md:col-span-1 flex flex-col justify-center gap-1.5">
          <div className="flex justify-between items-center text-[10px] font-sans font-bold text-slate-500">
            <span>KEBUTUHAN CETAK KELAS</span>
            <span>{classPercentComplete}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500" 
              style={{ width: `${classPercentComplete}%` }}
            ></div>
          </div>
          <p className="text-[9px] text-slate-400 font-mono mt-0.5">
            Pastikan seluruh item bernilai Hijau sebelum mencetak rapor PDF.
          </p>
        </div>
      </div>

      {/* Main filterable table of completeness */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden whitespace-nowrap">
        {/* Table Filters Search */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              placeholder="Cari nama santri di kelas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs font-sans border border-slate-200 bg-white rounded-lg focus:outline-none focus:border-emerald-500"
            />
          </div>
          
          <div className="text-[10px] text-slate-400 font-mono">
            Rombel: Kelas <strong className="text-slate-700 font-sans">{selectedClass}</strong> · {totalStudentsCount} Santri
          </div>
        </div>

        {/* Table representation */}
        {filteredStudents.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Frown className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="text-xs font-bold text-slate-600">Tidak Ada Santri</h4>
            <p className="text-[10.5px] text-slate-400">Belum ada data santri aktif pada Kelas {selectedClass} atau tidak sesuai filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full table-auto border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-150 text-[10px] font-sans font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Nama Santri</th>
                  <th className="py-3 px-3 text-center">Biodata</th>
                  <th className="py-3 px-3 text-center">Nilai Kitab</th>
                  <th className="py-3 px-3 text-center">Kehadiran</th>
                  <th className="py-3 px-3 text-center">Sikap & Ekskul</th>
                  <th className="py-3 px-3 text-center">Catatan Wali</th>
                  {selectedSemester === 2 && <th className="py-3 px-3 text-center">Kenaikan Kelas</th>
}
                  <th className="py-3 px-4 text-center">Status Akhir</th>
                  <th className="py-3 px-4 text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-sans">
                {filteredStudents.map(student => {
                  const completeness = checkCompleteness(student);
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/50 transition">
                      {/* Name NIS block */}
                      <td className="py-3 px-4">
                        <span className="font-bold text-slate-700 block text-xs truncate max-w-xs">{student.name}</span>
                        <span className="text-[9.5px] text-slate-400 font-mono font-medium block">NIS: {student.nis}</span>
                      </td>

                      {/* Biodata badge status */}
                      <td className="py-3 px-3 text-center">
                        {completeness.bioComplete ? (
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 font-semibold rounded-md text-[10px]">
                            Lengkap
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 font-semibold rounded-md text-[10px] flex items-center justify-center gap-1 mx-auto max-w-[80px]">
                            <AlertTriangle className="w-2.5 h-2.5" /> Kurang
                          </span>
                        )}
                      </td>

                      {/* Kitabs percentage inputs */}
                      <td className="py-3 px-3 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span className={`font-mono font-bold text-[10px] ${
                            completeness.kitabsComplete ? 'text-emerald-600' : 'text-amber-600'
                          }`}>
                            {completeness.filledKitabs} / {completeness.totalKitabs}
                          </span>
                          <span className="text-[8px] text-slate-400 font-medium">Kitab Terisi</span>
                        </div>
                      </td>

                      {/* Attendance check */}
                      <td className="py-3 px-3 text-center">
                        {completeness.hasAttendance ? (
                          <span className="text-emerald-600 font-bold font-mono">✔️ Terisi</span>
                        ) : (
                          <span className="text-amber-600 font-mono">— Kosong</span>
                        )}
                      </td>

                      {/* Extracurricular and behavior */}
                      <td className="py-3 px-3 text-center">
                        {completeness.hasBehaviorMarks ? (
                          <span className="text-emerald-600 font-bold font-mono">✔️ Lengkap</span>
                        ) : (
                          <span className="text-amber-600 font-mono">— Belum</span>
                        )}
                      </td>

                      {/* Homeroom Notes indicator */}
                      <td className="py-3 px-3 text-center">
                        {completeness.hasNotes ? (
                          <span className="text-emerald-600 font-bold font-mono">✔️ Selesai</span>
                        ) : (
                          <span className="text-amber-500 font-medium">Belum Diisi</span>
                        )}
                      </td>

                      {/* Promotion status (if in semester 2) */}
                      {selectedSemester === 2 && (
                        <td className="py-3 px-3 text-center">
                          {completeness.hasPromotion ? (
                            <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[9px] font-bold font-sans">
                              Ditentukan
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 bg-rose-50 text-rose-600 rounded text-[9px] font-bold font-sans">
                              Belum Set
                            </span>
                          )}
                        </td>
                      )}

                      {/* Final status card ready to print or not */}
                      <td className="py-3 px-4 text-center">
                        {completeness.isReady ? (
                          <span className="px-2.5 py-1 bg-emerald-600 text-white font-extrabold tracking-wide uppercase rounded-full text-[9px] shadow-3xs flex items-center justify-center gap-1 mx-auto max-w-[110px]">
                            <CheckCircle2 className="w-3 h-3 text-white" /> SIAP CETAK
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-250 border-amber-200 font-bold uppercase rounded-full text-[9px] flex items-center justify-center gap-1 mx-auto max-w-[110px]">
                            <AlertTriangle className="w-3 h-3 text-amber-500" /> PROSES DATA
                          </span>
                        )}
                      </td>

                      {/* Practical quick action navigators */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex justify-center items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onNavigateToTab('rapor');
                              setSelectedClass(student.class);
                            }}
                            className="p-1 text-slate-500 hover:text-emerald-600 hover:bg-slate-100 rounded transition"
                            title="Masukkan / ubah nilai kitabs santri"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (onSelectStudentForReport) {
                                onSelectStudentForReport(student.id);
                              }
                              onNavigateToTab('cetak');
                            }}
                            className={`p-1.5 rounded transition font-sans text-[9px] font-bold flex items-center gap-0.5 ${
                              completeness.isReady 
                                ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            }`}
                            disabled={!completeness.isReady}
                            title="Buka Lembaran Rapor Santri ke Halaman Cetak"
                          >
                            <span>Rapor</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
