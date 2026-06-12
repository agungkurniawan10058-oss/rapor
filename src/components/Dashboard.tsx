/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Student, StudentGrades, Kitab } from '../types';
import { Users, GraduationCap, Award, Calendar, BookOpen, UserCheck, AlertCircle } from 'lucide-react';

interface DashboardProps {
  students: Student[];
  grades: StudentGrades[];
  kitabs: Kitab[];
  setActiveTab: (tab: string) => void;
  setSelectedStudentForReport: (studentId: string) => void;
}

export default function Dashboard({
  students,
  grades,
  kitabs,
  setActiveTab,
  setSelectedStudentForReport
}: DashboardProps) {
  // Aggregate statistics
  const activeStudents = students.filter(s => s.status === 'aktif');
  const totalStudentsCount = activeStudents.length;
  
  const maleCount = activeStudents.filter(s => s.gender === 'L').length;
  const femaleCount = activeStudents.filter(s => s.gender === 'P').length;
  
  // Calculate class populations
  const classDistribution: { [key: string]: number } = {};
  activeStudents.forEach(s => {
    classDistribution[s.class] = (classDistribution[s.class] || 0) + 1;
  });

  // Extract latest grades for current active students (Semester 2 is terminal, but include all latest)
  const currentGrades = grades.filter(g => 
    activeStudents.some(s => s.id === g.studentId)
  );

  // Overall Average Cognitive Score across all entered grades
  let totalScoreSum = 0;
  let totalScoreCount = 0;
  let belowKkmCount = 0;

  currentGrades.forEach(g => {
    Object.entries(g.kitabGrades).forEach(([kitabId, score]) => {
      totalScoreSum += score.cognitive;
      totalScoreCount++;
      
      const kitab = kitabs.find(k => k.id === kitabId);
      if (kitab && score.cognitive < kitab.kkm) {
        belowKkmCount++;
      }
    });
  });

  const averageScore = totalScoreCount > 0 ? Math.round((totalScoreSum / totalScoreCount) * 10) / 10 : 0;

  // Class Promotion Summary (only relevant in Semester 2)
  const sem2Grades = currentGrades.filter(g => g.semester === 2);
  const promotedCount = sem2Grades.filter(g => g.promotionDetails?.isPromoted).length;
  const retainedCount = sem2Grades.filter(g => g.promotionDetails && !g.promotionDetails.isPromoted).length;
  const unsubmittedPromotion = sem2Grades.filter(g => !g.promotionDetails).length;

  // Attendance averages
  let totalSakit = 0;
  let totalIzin = 0;
  let totalAlfa = 0;
  currentGrades.forEach(g => {
    totalSakit += g.attendance.sakit;
    totalIzin += g.attendance.izin;
    totalAlfa += g.attendance.alfa;
  });
  const totalGradesCount = currentGrades.length || 1;
  const avgSakit = Math.round((totalSakit / totalGradesCount) * 10) / 10;
  const avgIzin = Math.round((totalIzin / totalGradesCount) * 10) / 10;
  const avgAlfa = Math.round((totalAlfa / totalGradesCount) * 10) / 10;

  // Interactive navigation to print report
  const handleViewReport = (studentId: string) => {
    setSelectedStudentForReport(studentId);
    setActiveTab('cetak');
  };

  return (
    <div className="space-y-6" id="dashboard-view">
      {/* Top Welcome Title Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl p-6 shadow-sm border border-emerald-500/10">
        <h1 className="text-2xl font-bold font-sans tracking-tight">Selamat Datang di Dasbor Rapor Diniyah</h1>
        <p className="mt-1 text-emerald-100 max-w-2xl text-sm font-sans">
          Kelola data santri, input nilai kitab kuning, evaluasi ekstra kurikuler, dan tentukan kenaikan kelas santri secara otomatis dan cepat.
        </p>
      </div>

      {/* Grid of KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4 hover:shadow-md transition">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Total Santri Aktif</p>
            <h3 className="text-2xl font-bold font-sans text-slate-800">{totalStudentsCount} Santri</h3>
            <p className="text-xs text-slate-500 font-sans">{maleCount} Laki-laki · {femaleCount} Perempuan</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4 hover:shadow-md transition">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Rata-rata Nilai</p>
            <h3 className="text-2xl font-bold font-sans text-slate-800">{averageScore || '-'}</h3>
            <p className="text-xs text-slate-500 font-sans">Total {totalScoreCount} entri penilaian</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4 hover:shadow-md transition">
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Kelulusan & Kenaikan</p>
            <h3 className="text-2xl font-bold font-sans text-slate-800">
              {promotedCount} Naik / {retainedCount} Tinggal
            </h3>
            <p className="text-xs text-slate-500 font-sans">{unsubmittedPromotion} belum dievaluasi (Sm. 2)</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex items-center space-x-4 hover:shadow-md transition">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Evaluasi di Bawah KKM</p>
            <h3 className="text-2xl font-bold font-sans text-slate-800 text-amber-600">{belowKkmCount} Nilai</h3>
            <p className="text-xs text-slate-500 font-sans">Perlu bimbingan ekstra</p>
          </div>
        </div>
      </div>

      {/* Visual Charts Section (Bento Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column Component: Bar chart list for classes and gender pie */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs lg:col-span-2 space-y-6">
          <div>
            <h4 className="text-md font-bold text-slate-800 font-sans flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              Persebaran Santri Per Kelas
            </h4>
            <p className="text-xs text-slate-500 font-sans">Visualisasi kuantitas santri aktif di setiap jenjang madrasah diniyah.</p>
          </div>

          <div className="space-y-4">
            {Object.keys(classDistribution).length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm font-sans">Tidak ada data santri aktif</div>
            ) : (
              Object.entries(classDistribution).map(([className, count]) => {
                const percentage = totalStudentsCount > 0 ? (count / totalStudentsCount) * 100 : 0;
                return (
                  <div key={className} className="space-y-1">
                    <div className="flex justify-between text-xs font-sans text-slate-700">
                      <span className="font-medium">{className}</span>
                      <span className="font-bold text-slate-900">{count} Santri ({Math.round(percentage)}%)</span>
                    </div>
                    {/* Visual Progress Bar simulating a CSS Chart */}
                    <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Info Block showing Attendance Rate */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-slate-50 rounded-xl">
              <div className="text-sm font-bold text-slate-700 font-sans">{avgSakit} hari</div>
              <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Rata-rata Sakit</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl">
              <div className="text-sm font-bold text-slate-700 font-sans">{avgIzin} hari</div>
              <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Rata-rata Izin</div>
            </div>
            <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100/50">
              <div className="text-sm font-bold text-amber-700 font-sans">{avgAlfa} hari</div>
              <div className="text-[10px] uppercase font-mono tracking-wider text-amber-500">Rata-rata Alfa</div>
            </div>
          </div>
        </div>

        {/* Right Column Component: Gender & Status dials */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
          <div>
            <h4 className="text-md font-bold text-slate-800 font-sans flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              Rasio Gender Santri
            </h4>
            <p className="text-xs text-slate-500 font-sans">Proporsi santri Laki-laki (L) dan Perempuan (P).</p>
          </div>

          <div className="flex flex-col items-center justify-center py-4 space-y-5">
            {/* Custom SVG Circular Chart */}
            <div className="relative w-36 h-36">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                {totalStudentsCount > 0 ? (
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="3" 
                    strokeDasharray={`${(maleCount / totalStudentsCount) * 100} ${100 - (maleCount / totalStudentsCount) * 100}`}
                    strokeDashoffset="0"
                  />
                ) : null}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-slate-800 font-sans">
                  {totalStudentsCount > 0 ? Math.round((maleCount / totalStudentsCount) * 100) : 0}%
                </span>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Laki-Laki</span>
              </div>
            </div>

            <div className="w-full space-y-2">
              <div className="flex justify-between text-xs font-sans p-2 bg-emerald-50 rounded-lg text-emerald-800 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
                  Laki-Laki (Banin)
                </span>
                <span>{maleCount} Santri</span>
              </div>
              <div className="flex justify-between text-xs font-sans p-2 bg-slate-100 rounded-lg text-slate-700 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-slate-400 rounded-full"></span>
                  Perempuan (Banat)
                </span>
                <span>{femaleCount} Santri</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Promotion Alerts & Auto Kenaikan Kelas Review */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-slate-100 gap-2 mb-4">
          <div>
            <h4 className="text-md font-bold text-slate-800 font-sans flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              Notifikasi Kelulusan & Kenaikan Kelas Otomatis
            </h4>
            <p className="text-xs text-slate-500 font-sans">Hasil analisis otomatis dari pencapaian KKM di Semester 2.</p>
          </div>
          <button 
            onClick={() => setActiveTab('nilai')}
            className="text-xs font-sans text-emerald-600 hover:text-emerald-700 font-semibold underline"
          >
            Buka Input Nilai →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-sans uppercase font-semibold text-slate-500">
                <th className="py-3 px-4">Nama Santri</th>
                <th className="py-3 px-4">Kelas Asal</th>
                <th className="py-3 px-4">Kehadiran (A)</th>
                <th className="py-3 px-4 text-center">Status Rekomendasi</th>
                <th className="py-3 px-4">Catatan Kenaikan</th>
                <th className="py-3 px-4 text-right">Rapor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeStudents.map(student => {
                const s2Grade = currentGrades.find(g => g.studentId === student.id && g.semester === 2);
                
                return (
                  <tr key={student.id} className="text-xs font-sans text-slate-700 hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-medium text-slate-900">{student.name}</td>
                    <td className="py-3.5 px-4">{student.class}</td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {s2Grade ? (
                        <span>S: {s2Grade.attendance.sakit} / I: {s2Grade.attendance.izin} / <strong className={s2Grade.attendance.alfa > 3 ? "text-rose-600" : ""}>A: {s2Grade.attendance.alfa}</strong></span>
                      ) : (
                        <span className="text-slate-300">Belum ada data Sm. 2</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {s2Grade?.promotionDetails ? (
                        s2Grade.promotionDetails.isPromoted ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px] border border-emerald-100">
                            Naik ke {s2Grade.promotionDetails.targetClass}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full bg-rose-50 text-rose-700 font-semibold text-[10px] border border-rose-100">
                            Tinggal di {s2Grade.promotionDetails.targetClass}
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full bg-slate-100 text-slate-500 text-[10px]">
                          Belum Dievaluasi
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate" title={s2Grade?.promotionDetails?.decisionNote || ''}>
                      {s2Grade?.promotionDetails?.decisionNote || (
                        <span className="text-slate-300 italic">Lengkapi input nilai Sm. 2 terlebih dahulu</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {s2Grade ? (
                        <button
                          onClick={() => handleViewReport(student.id)}
                          className="px-2.5 py-1 text-[11px] font-sans font-medium bg-emerald-600 hover:bg-emerald-700 text-white rounded-md shadow-2xs hover:shadow-xs transition"
                        >
                          Cetak Rapor
                        </button>
                      ) : (
                        <button
                          onClick={() => setActiveTab('nilai')}
                          className="px-2.5 py-1 text-[11px] font-sans font-medium text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition"
                        >
                          Isi Nilai
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
