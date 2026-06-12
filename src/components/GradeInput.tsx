/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Student, Kitab, Extracurricular, StudentGrades, StudentExtracurricularGrade, UserAccount } from '../types';
import { BookOpen, Settings, CheckCircle2, AlertTriangle, ShieldCheck, RefreshCw, PlusCircle, Trash, Star } from 'lucide-react';

interface GradeInputProps {
  students: Student[];
  kitabs: Kitab[];
  extracurriculars: Extracurricular[];
  grades: StudentGrades[];
  onSaveGrades: (grades: StudentGrades) => void;
  classesList: string[];
  currentUser?: UserAccount | null;
}

export default function GradeInput({
  students,
  kitabs,
  extracurriculars,
  grades,
  onSaveGrades,
  classesList,
  currentUser
}: GradeInputProps) {
  const [selectedClass, setSelectedClass] = useState(() => {
    if (currentUser && currentUser.role === 'asatidz' && currentUser.classAssigned) {
      return currentUser.classAssigned;
    }
    return classesList[0] || '1 Ula';
  });
  const [selectedSemester, setSelectedSemester] = useState<1 | 2>(2); // Default to Semester 2 for class promotion
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  
  // Local grades form state
  const [kitabGradesState, setKitabGradesState] = useState<{
    [kitabId: string]: { cognitive: number; behavior: number }
  }>({});
  
  const [extracurricularsState, setExtracurricularsState] = useState<StudentExtracurricularGrade[]>([]);
  const [attendanceState, setAttendanceState] = useState({ sakit: 0, izin: 0, alfa: 0 });
  const [behaviorState, setBehaviorState] = useState<{
    kedisiplinan: 'A' | 'B' | 'C' | 'D';
    kebersihan: 'A' | 'B' | 'C' | 'D';
    sopanSantun: 'A' | 'B' | 'C' | 'D';
  }>({ kedisiplinan: 'B', kebersihan: 'B', sopanSantun: 'B' });
  const [homeroomNotes, setHomeroomNotes] = useState('');
  
  // Class Promotion details state
  const [promotionState, setPromotionState] = useState({
    isPromoted: true,
    targetClass: '',
    decisionNote: '',
    manuallySet: false
  });

  // Filter students by selected class
  const classStudents = students.filter(s => s.class === selectedClass && s.status === 'aktif');

  // Auto select first student on class change
  useEffect(() => {
    if (classStudents.length > 0) {
      setSelectedStudentId(classStudents[0].id);
    } else {
      setSelectedStudentId('');
    }
  }, [selectedClass]);

  // Load existing grade data when student, semester, or class changes
  useEffect(() => {
    if (!selectedStudentId) {
      // Clear
      setKitabGradesState({});
      setExtracurricularsState([]);
      setAttendanceState({ sakit: 0, izin: 0, alfa: 0 });
      setBehaviorState({ kedisiplinan: 'B', kebersihan: 'B', sopanSantun: 'B' });
      setHomeroomNotes('');
      setPromotionState({ isPromoted: true, targetClass: '', decisionNote: '', manuallySet: false });
      return;
    }

    const matchedGrade = grades.find(g => 
      g.studentId === selectedStudentId && 
      g.semester === selectedSemester
    );

    if (matchedGrade) {
      // Load matched
      setKitabGradesState(matchedGrade.kitabGrades || {});
      setExtracurricularsState(matchedGrade.extracurriculars || []);
      setAttendanceState(matchedGrade.attendance || { sakit: 0, izin: 0, alfa: 0 });
      setBehaviorState(matchedGrade.behavior || { kedisiplinan: 'B', kebersihan: 'B', sopanSantun: 'B' });
      setHomeroomNotes(matchedGrade.homeroomNotes || '');
      
      if (matchedGrade.promotionDetails) {
        setPromotionState(matchedGrade.promotionDetails);
      } else {
        // Run auto-grader calculation
        calculateAutoPromotion(matchedGrade.kitabGrades || {}, matchedGrade.attendance || { sakit: 0, izin: 0, alfa: 0 }, matchedGrade.behavior || { kedisiplinan: 'B', kebersihan: 'B', sopanSantun: 'B' });
      }
    } else {
      // Set to defaults
      const emptyGrades: { [kitabId: string]: { cognitive: number; behavior: number } } = {};
      // Preset empty kitabs
      kitabs.forEach(k => {
        emptyGrades[k.id] = { cognitive: 75, behavior: 80 }; // Default standard grade
      });

      setKitabGradesState(emptyGrades);
      setExtracurricularsState([]);
      setAttendanceState({ sakit: 0, izin: 0, alfa: 0 });
      setBehaviorState({ kedisiplinan: 'B', kebersihan: 'B', sopanSantun: 'B' });
      setHomeroomNotes('');
      
      calculateAutoPromotion(emptyGrades, { sakit: 0, izin: 0, alfa: 0 }, { kedisiplinan: 'B', kebersihan: 'B', sopanSantun: 'B' });
    }
  }, [selectedStudentId, selectedSemester, grades, kitabs]);

  // Compute next class target chronologically
  const getNextClass = (currentClass: string): string => {
    const idx = classesList.indexOf(currentClass);
    if (idx !== -1 && idx < classesList.length - 1) {
      return classesList[idx + 1];
    }
    return currentClass; // Keep same if already highest
  };

  // Automated promotion calculation logic
  const calculateAutoPromotion = (
    currentKitabGrades: { [kitabId: string]: { cognitive: number; behavior: number } },
    attendance: { sakit: number; izin: number; alfa: number },
    behavior: { kedisiplinan: 'A' | 'B' | 'C' | 'D'; kebersihan: 'A' | 'B' | 'C' | 'D'; sopanSantun: 'A' | 'B' | 'C' | 'D' }
  ) => {
    // Rules for Promotion:
    // 1. Must not fail more than 2 kitabs. A fail is defined as cognitive score < kitab's KKM.
    // 2. Attendance unexcused absences (alfa) must be <= 3.
    // 3. Sopan Santun / Discipline must not be 'D'.
    
    let failedSubjects: string[] = [];
    kitabs.forEach(kitab => {
      const g = currentKitabGrades[kitab.id];
      if (g && g.cognitive < kitab.kkm) {
        failedSubjects.push(kitab.name);
      }
    });

    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    const targetClass = getNextClass(student.class);
    let isPromoted = true;
    let reasons: string[] = [];

    if (failedSubjects.length > 2) {
      isPromoted = false;
      reasons.push(`${failedSubjects.length} kitab di bawah KKM (${failedSubjects.slice(0, 2).join(', ')}...)`);
    }

    if (attendance.alfa > 3) {
      isPromoted = false;
      reasons.push(`Ketidakhadiran tanpa keterangan (Alfa) sebanyak ${attendance.alfa} hari (Maks 3 hari)`);
    }

    if (behavior.kedisiplinan === 'D' || behavior.sopanSantun === 'D') {
      isPromoted = false;
      reasons.push(`Nilai kedisiplinan / sopan santun bernilai D (Kurang Baik)`);
    }

    let decisionNote = '';
    if (selectedSemester === 1) {
      decisionNote = "Belum masa kenaikan kelas (Semester Ganjil)";
    } else {
      if (isPromoted) {
        decisionNote = `Naik ke Kelas ${targetClass} secara otomatis berdasarkan pencapaian akademik dan kehadiran.`;
      } else {
        decisionNote = `Tinggal di Kelas ${student.class} karena: ${reasons.join('; ')}.`;
      }
    }

    setPromotionState({
      isPromoted: selectedSemester === 1 ? true : isPromoted,
      targetClass: selectedSemester === 1 ? student.class : (isPromoted ? targetClass : student.class),
      decisionNote,
      manuallySet: false
    });
  };

  // Recalculate auto promotion whenever scores, attendance or behavior states change and user hasn't set manual override
  const triggerAutoPromotionRecalc = () => {
    if (promotionState.manuallySet) return;
    calculateAutoPromotion(kitabGradesState, attendanceState, behaviorState);
  };

  // Force trigger auto calculation when user clicks Recalculate
  const handleResetToAuto = () => {
    calculateAutoPromotion(kitabGradesState, attendanceState, behaviorState);
  };

  // Handles updating kitab grades
  const handleKitabGradeChange = (kitabId: string, type: 'cognitive' | 'behavior', val: number) => {
    // constrain limits 0-100
    const clamped = Math.max(0, Math.min(100, val));
    const nextState = {
      ...kitabGradesState,
      [kitabId]: {
        ...kitabGradesState[kitabId],
        [type]: clamped
      }
    };
    setKitabGradesState(nextState);
    
    // Auto calculate if no manual override
    if (!promotionState.manuallySet) {
      calculateAutoPromotion(nextState, attendanceState, behaviorState);
    }
  };

  // Add Extracurricular Grade Row
  const handleAddExtra = () => {
    if (extracurriculars.length === 0) return;
    // pick one that hasn't been added, or first
    const unusedExtra = extracurriculars.find(e => 
      !extracurricularsState.some(state => state.extracurricularId === e.id)
    ) || extracurriculars[0];

    setExtracurricularsState([
      ...extracurricularsState,
      {
        extracurricularId: unusedExtra.id,
        score: 'B',
        description: ''
      }
    ]);
  };

  // Update Extracurricular Grade
  const handleUpdateExtra = (index: number, field: keyof StudentExtracurricularGrade, value: string) => {
    const updated = [...extracurricularsState];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setExtracurricularsState(updated);
  };

  // Remove Extracurricular Grade
  const handleRemoveExtra = (index: number) => {
    setExtracurricularsState(extracurricularsState.filter((_, i) => i !== index));
  };

  // Form submit saves to parent state (persists in App.tsx -> localstorage)
  const handleSave = () => {
    if (!selectedStudentId) return;

    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    const payload: StudentGrades = {
      id: `${selectedStudentId}_${student.academicYear.replace('/', '')}_${selectedSemester}`,
      studentId: selectedStudentId,
      academicYear: student.academicYear,
      semester: selectedSemester,
      kitabGrades: kitabGradesState,
      extracurriculars: extracurricularsState,
      attendance: attendanceState,
      behavior: behaviorState,
      homeroomNotes,
      // only record class promotion if semester is 2
      promotionDetails: selectedSemester === 2 ? promotionState : undefined
    };

    onSaveGrades(payload);
    alert('Penilaian berhasil disimpan!');
  };

  return (
    <div className="space-y-6">
      {currentUser && currentUser.role === 'asatidz' && currentUser.classAssigned && (
        <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs font-sans text-emerald-800 font-semibold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>
            Sesi Asatidz/ah: Masuk sebagai <strong>{currentUser.name}</strong> · Wali Kelas: <strong className="text-emerald-900 underline">Kelas {currentUser.classAssigned}</strong>.
          </span>
        </div>
      )}

      {/* Configuration Header Row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans">Buku Nilai (Input Rapor)</h2>
          <p className="text-xs text-slate-500 font-sans">Isi kompetensi kognitif kitab kuning, absensi, adab santri, dan keputusan kenaikan kelas otomatis.</p>
        </div>

        {/* Configuration Selectors */}
        <div className="flex flex-wrap gap-2.5 bg-slate-50 p-2 rounded-xl border border-slate-150">
          <div>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3 py-1.5 text-xs font-sans font-semibold rounded-lg bg-white border border-slate-200 text-slate-700"
            >
              {classesList.map(cls => (
                <option key={cls} value={cls}>Kelas: {cls}</option>
              ))}
            </select>
          </div>

          <div className="flex rounded-lg overflow-hidden border border-slate-200 bg-white">
            <button
              onClick={() => setSelectedSemester(1)}
              className={`px-3 py-1.5 text-xs font-sans font-medium transition ${
                selectedSemester === 1 
                  ? 'bg-emerald-600 text-white font-semibold' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Semester Ganjil (1)
            </button>
            <button
              onClick={() => setSelectedSemester(2)}
              className={`px-3 py-1.5 text-xs font-sans font-medium transition ${
                selectedSemester === 2 
                  ? 'bg-emerald-600 text-white font-semibold' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Semester Genap (2)
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: List of class students for fast selection */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex flex-col space-y-3 lg:col-span-1">
          <div className="border-b border-slate-100 pb-2">
            <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">Santri Kelas {selectedClass}</h4>
            <p className="text-[10px] text-slate-400 font-sans">Pilih santri untuk menginput penilaian</p>
          </div>

          <div className="space-y-1 overflow-y-auto max-h-[60vh] flex-1">
            {classStudents.length === 0 ? (
              <div className="text-xs text-slate-400 italic text-center py-8">
                Tidak ada santri aktif di kelas ini.
              </div>
            ) : (
              classStudents.map(student => {
                const hasGradeSubmitted = grades.some(g => g.studentId === student.id && g.semester === selectedSemester);
                return (
                  <button
                    key={student.id}
                    onClick={() => setSelectedStudentId(student.id)}
                    className={`w-full p-2.5 rounded-lg text-left text-xs font-sans flex items-center justify-between transition ${
                      selectedStudentId === student.id
                        ? 'bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500 font-bold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="truncate">{student.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">NIS: {student.nis}</div>
                    </div>
                    {hasGradeSubmitted && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" title="Rapor sudah terisi"></span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Form Container: Detailed Inputs for selected student */}
        <div className="lg:col-span-3 space-y-6">
          {!selectedStudentId ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center text-slate-400 font-sans italic flex flex-col items-center justify-center space-y-3">
              <BookOpen className="w-8 h-8 text-slate-300" />
              <div>Pilih atau tambahkan santri terlebih dahulu untuk memulai pengisian rapor diniyah.</div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 space-y-6">
              {/* Target student header */}
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded uppercase">
                    INPUT PENILAIAN RAPOR
                  </span>
                  <h3 className="text-md font-bold text-slate-800 font-sans mt-1">
                    {students.find(s => s.id === selectedStudentId)?.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-sans">
                    NIS: {students.find(s => s.id === selectedStudentId)?.nis} · TA: {students.find(s => s.id === selectedStudentId)?.academicYear} · Semester: {selectedSemester}
                  </p>
                </div>
                
                {/* Automatic Class promotion card indicator for fast view */}
                {selectedSemester === 2 && (
                  <div className={`p-2.5 rounded-lg border text-xs font-sans ${
                    promotionState.isPromoted 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-100' 
                      : 'bg-rose-50 text-rose-800 border-rose-100'
                  }`}>
                    <div className="font-bold flex items-center gap-1">
                      {promotionState.isPromoted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 inline" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-600 inline" />
                      )}
                      {promotionState.isPromoted ? 'Rekomendasi: Naik Kelas' : 'Rekomendasi: Tinggal Kelas'}
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION A: KITABPenilaian Akademik */}
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-1.5 flex justify-between items-center">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">A. Nilai Mata Pelajaran / Kitab</h4>
                  <span className="text-[10px] text-slate-400 font-sans">(Rentang nilai: 0 - 100)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {kitabs.map(kitab => {
                    const studentKitabGrade = kitabGradesState[kitab.id] || { cognitive: 70, behavior: 70 };
                    const isFailing = studentKitabGrade.cognitive < kitab.kkm;

                    return (
                      <div key={kitab.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:border-slate-200 transition">
                        <div className="space-y-1 max-w-[200px]">
                          <strong className="text-xs font-sans text-slate-800 block">{kitab.name}</strong>
                          <div className="flex gap-1.5 text-[10px] text-slate-400 font-sans">
                            <span>Kategori: {kitab.category}</span>
                            <span>·</span>
                            <span>KKM: <strong className="font-mono text-slate-600 font-semibold">{kitab.kkm}</strong></span>
                          </div>
                        </div>

                        <div className="flex gap-2 items-center">
                          {/* Cognitive Input */}
                          <div>
                            <span className="block text-[10px] text-slate-400 font-mono mb-1">Kognitif/Hafalan</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={studentKitabGrade.cognitive}
                              onChange={(e) => handleKitabGradeChange(kitab.id, 'cognitive', parseInt(e.target.value) || 0)}
                              className={`w-14 px-2 py-1 rounded text-xs font-mono font-bold text-center border ${
                                isFailing && selectedSemester === 2
                                  ? 'border-rose-400 bg-rose-50 text-rose-700'
                                  : 'border-slate-200 focus:border-emerald-500 bg-white'
                              }`}
                            />
                          </div>

                          {/* Behavior Input */}
                          <div>
                            <span className="block text-[10px] text-slate-400 font-mono mb-1">Adab/Sikap</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={studentKitabGrade.behavior}
                              onChange={(e) => handleKitabGradeChange(kitab.id, 'behavior', parseInt(e.target.value) || 0)}
                              className="w-14 px-2 py-1 rounded text-xs font-mono font-bold text-center border border-slate-200 focus:border-emerald-500 bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SECTION B: EXTRACURRICULARPenilaian Eskul */}
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-1.5 flex justify-between items-center">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">B. Kegiatan Ekstrakurikuler</h4>
                  <button
                    type="button"
                    onClick={handleAddExtra}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-sans font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Tambah Ekstrakurikuler
                  </button>
                </div>

                {extracurricularsState.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400 font-sans bg-slate-50 rounded-xl italic">
                    Belum ada nilai kegiatan ekstrakurikuler yang ditambahkan.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {extracurricularsState.map((extra, index) => (
                      <div key={index} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
                        <div className="flex-1 min-w-[200px]">
                          <select
                            value={extra.extracurricularId}
                            onChange={(e) => handleUpdateExtra(index, 'extracurricularId', e.target.value)}
                            className="bg-white border border-slate-200 text-xs font-sans font-semibold rounded-lg px-2.5 py-1.5 w-full focus:outline-none focus:border-emerald-500"
                          >
                            {extracurriculars.map(e => (
                              <option key={e.id} value={e.id}>{e.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Grade selection (A, B, C, D) */}
                        <div className="w-24">
                          <select
                            value={extra.score}
                            onChange={(e) => handleUpdateExtra(index, 'score', e.target.value as any)}
                            className="bg-white border border-slate-200 text-xs font-sans font-bold text-center rounded-lg px-2.5 py-1.5 w-full focus:outline-none focus:border-emerald-500"
                          >
                            <option value="A">Grade A</option>
                            <option value="B">Grade B</option>
                            <option value="C">Grade C</option>
                            <option value="D">Grade D</option>
                          </select>
                        </div>

                        {/* Description */}
                        <div className="flex-1 w-full">
                          <input
                            type="text"
                            placeholder="Catatan keikutsertaan (misal: Sangat lincah dan bersemangat dalam rebana)"
                            value={extra.description}
                            onChange={(e) => handleUpdateExtra(index, 'description', e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg text-xs font-sans border border-slate-200 bg-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>

                        {/* Remove */}
                        <button
                          type="button"
                          onClick={() => handleRemoveExtra(index)}
                          className="p-1 px-2.5 text-rose-500 hover:text-white hover:bg-rose-500 rounded-lg text-xs font-semibold font-sans transition"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SECTION C & D: ATTENDANCE & BEHAVIOR SIKAP */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Attendance */}
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-1.5">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">C. Kehadiran (Presensi)</h4>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-500 font-sans mb-1 font-semibold text-center">Sakit (Hari)</label>
                      <input
                        type="number"
                        min={0}
                        value={attendanceState.sakit}
                        onChange={(e) => {
                          const next = { ...attendanceState, sakit: Math.max(0, parseInt(e.target.value) || 0) };
                          setAttendanceState(next);
                        }}
                        className="w-full border border-slate-200 bg-white text-xs text-center font-mono font-bold rounded py-1.5 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-sans mb-1 font-semibold text-center">Izin (Hari)</label>
                      <input
                        type="number"
                        min={0}
                        value={attendanceState.izin}
                        onChange={(e) => {
                          const next = { ...attendanceState, izin: Math.max(0, parseInt(e.target.value) || 0) };
                          setAttendanceState(next);
                        }}
                        className="w-full border border-slate-200 bg-white text-xs text-center font-mono font-bold rounded py-1.5 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 font-sans mb-1 font-semibold text-center text-rose-600">Alfa (Maks 3)</label>
                      <input
                        type="number"
                        min={0}
                        value={attendanceState.alfa}
                        onChange={(e) => {
                          const next = { ...attendanceState, alfa: Math.max(0, parseInt(e.target.value) || 0) };
                          setAttendanceState(next);
                          if (!promotionState.manuallySet) {
                            calculateAutoPromotion(kitabGradesState, next, behaviorState);
                          }
                        }}
                        className={`w-full border text-xs text-center font-mono font-bold rounded py-1.5 focus:outline-none ${
                          attendanceState.alfa > 3 
                            ? 'border-rose-400 bg-rose-50 text-rose-700' 
                            : 'border-slate-200 bg-white'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Behaviors */}
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-1.5">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">D. Akhlaq & Kepribadian</h4>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-sans text-slate-600 font-semibold">1. Kedisiplinan</span>
                      <select
                        value={behaviorState.kedisiplinan}
                        onChange={(e) => {
                          const next = { ...behaviorState, kedisiplinan: e.target.value as any };
                          setBehaviorState(next);
                          if (!promotionState.manuallySet) {
                            calculateAutoPromotion(kitabGradesState, attendanceState, next);
                          }
                        }}
                        className="bg-white border border-slate-200 text-xs font-bold rounded px-2 py-1 focus:outline-none"
                      >
                        <option value="A">Sangat Baik (A)</option>
                        <option value="B">Baik (B)</option>
                        <option value="C">Cukup (C)</option>
                        <option value="D">Kurang (D)</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-sans text-slate-600 font-semibold">2. Kebersihan</span>
                      <select
                        value={behaviorState.kebersihan}
                        onChange={(e) => setBehaviorState({...behaviorState, kebersihan: e.target.value as any})}
                        className="bg-white border border-slate-200 text-xs font-bold rounded px-2 py-1 focus:outline-none"
                      >
                        <option value="A">Sangat Baik (A)</option>
                        <option value="B">Baik (B)</option>
                        <option value="C">Cukup (C)</option>
                        <option value="D">Kurang (D)</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-sans text-slate-600 font-semibold">3. Sopan Santun / Adab</span>
                      <select
                        value={behaviorState.sopanSantun}
                        onChange={(e) => {
                          const next = { ...behaviorState, sopanSantun: e.target.value as any };
                          setBehaviorState(next);
                          if (!promotionState.manuallySet) {
                            calculateAutoPromotion(kitabGradesState, attendanceState, next);
                          }
                        }}
                        className="bg-white border border-slate-200 text-xs font-bold rounded px-2 py-1 focus:outline-none"
                      >
                        <option value="A">Sangat Baik (A)</option>
                        <option value="B">Baik (B)</option>
                        <option value="C">Cukup (C)</option>
                        <option value="D">Kurang (D)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* NOTES / CATATAN WALI KELAS */}
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-1.5">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">E. Catatan Wali Kelas</h4>
                </div>
                <textarea
                  value={homeroomNotes}
                  onChange={(e) => setHomeroomNotes(e.target.value)}
                  placeholder="Isi wejangan, komentar, motivasi, atau bimbingan perilaku wali kelas untuk santri bersangkutan..."
                  rows={3}
                  className="w-full text-xs font-sans rounded-xl border border-slate-200 p-3.5 focus:outline-none focus:border-emerald-500 bg-slate-50/20"
                ></textarea>
              </div>

              {/* AUTOMATIC PROMOTION DETAILS (Only shows in Semester 2) */}
              {selectedSemester === 2 && (
                <div className="p-5 border border-slate-150 bg-slate-50 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <Settings className="w-4 h-4 text-emerald-600" />
                        Status Kenaikan Kelas (Semester Genap)
                      </h4>
                      <p className="text-xs text-slate-500 font-sans">
                        Ditentukan otomatis dari nilai kognitif kitab, absensi alfa, dan kedisiplinan santri.
                      </p>
                    </div>

                    {/* Manual override button toggle */}
                    <button
                      type="button"
                      onClick={() => {
                        setPromotionState({
                          ...promotionState,
                          manuallySet: true
                        });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold border transition ${
                        promotionState.manuallySet
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {promotionState.manuallySet ? 'Mode: Manual Override Active' : 'Ubah Kenaikan Manual'}
                    </button>
                  </div>

                  {/* Promotion configuration controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Keputusan Kenaikan</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={!promotionState.manuallySet}
                          onClick={() => setPromotionState({ ...promotionState, isPromoted: true })}
                          className={`py-2 text-xs font-bold rounded-lg border flex items-center justify-center gap-1 transition ${
                            promotionState.isPromoted
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                              : 'bg-white border-slate-200 text-slate-500 opacity-60'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Naik Kelas
                        </button>
                        <button
                          type="button"
                          disabled={!promotionState.manuallySet}
                          onClick={() => setPromotionState({ ...promotionState, isPromoted: false })}
                          className={`py-2 text-xs font-bold rounded-lg border flex items-center justify-center gap-1 transition ${
                            !promotionState.isPromoted
                              ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                              : 'bg-white border-slate-200 text-slate-500 opacity-60'
                          }`}
                        >
                          <AlertTriangle className="w-3.5 h-3.5" /> Tinggal Kelas
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">
                        {promotionState.isPromoted ? 'Naik ke Kelas Sasaran' : 'Tinggal di Kelas'}
                      </label>
                      <select
                        disabled={!promotionState.manuallySet}
                        value={promotionState.targetClass}
                        onChange={(e) => setPromotionState({ ...promotionState, targetClass: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-sans rounded-lg bg-white border border-slate-200 focus:outline-none"
                      >
                        {classesList.map(cls => (
                          <option key={cls} value={cls}>{cls}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Keterangan / Alasan Kenaikan Kelas <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      value={promotionState.decisionNote}
                      onChange={(e) => setPromotionState({ ...promotionState, decisionNote: e.target.value })}
                      placeholder="Contoh: Naik ke Kelas 2 Ula karena seluruh nilai di atas KKM..."
                      className="w-full px-3 py-2 text-xs font-sans border border-slate-200 bg-white rounded-lg focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {promotionState.manuallySet && (
                    <div className="flex justify-between items-center bg-amber-50 border border-amber-100 p-3 rounded-lg text-[11px] text-amber-800">
                      <span>Anda mengaktifkan override manual. Tekan "Reset" untuk kembali ke kalkulasi otomatis.</span>
                      <button
                        type="button"
                        onClick={handleResetToAuto}
                        className="inline-flex items-center gap-1 px-2.1 py-1 bg-white border border-amber-200 hover:bg-amber-100 rounded text-[10px] font-sans font-bold transition"
                      >
                        <RefreshCw className="w-3 h-3" /> Reset Otomatis
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* SAVE ACTION ROW */}
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-sans font-semibold tracking-wide shadow-md hover:shadow-lg transition"
                >
                  Simpan Seluruh Penilaian
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
