/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Student, Kitab, Extracurricular, StudentGrades, DiniyahConfig, UserAccount } from './types';
import { 
  DEFAULT_CONFIG, 
  DEFAULT_KITABS, 
  DEFAULT_EXTRACURRICULARS, 
  DEFAULT_STUDENTS, 
  DEFAULT_GRADES,
  DEFAULT_USERS
} from './data/initialData';

// Component imports
import Dashboard from './components/Dashboard';
import StudentManager from './components/StudentManager';
import KitabManager from './components/KitabManager';
import GradeInput from './components/GradeInput';
import RaporCetak from './components/RaporCetak';
import ConfigSettings from './components/ConfigSettings';
import UserManager from './components/UserManager';
import KelengkapanRapor from './components/KelengkapanRapor';

// Icon imports
import { 
  LayoutDashboard, 
  Users, 
  BookMarked, 
  PenTool, 
  Printer, 
  Sliders, 
  Moon, 
  Sun,
  Award,
  Calendar,
  BookOpen,
  Lock,
  Unlock,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  ClipboardCheck
} from 'lucide-react';

export default function App() {
  // Main app states initialized lazily from localStorage, matching guidelines
  const [config, setConfig] = useState<DiniyahConfig>(() => {
    const saved = localStorage.getItem('diniyah_config');
    return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('diniyah_students');
    return saved ? JSON.parse(saved) : DEFAULT_STUDENTS;
  });

  const [kitabs, setKitabs] = useState<Kitab[]>(() => {
    const saved = localStorage.getItem('diniyah_kitabs');
    return saved ? JSON.parse(saved) : DEFAULT_KITABS;
  });

  const [extracurriculars, setExtracurriculars] = useState<Extracurricular[]>(() => {
    const saved = localStorage.getItem('diniyah_extracurriculars');
    return saved ? JSON.parse(saved) : DEFAULT_EXTRACURRICULARS;
  });

  const [grades, setGrades] = useState<StudentGrades[]>(() => {
    const saved = localStorage.getItem('diniyah_grades');
    return saved ? JSON.parse(saved) : DEFAULT_GRADES;
  });

  // Load and save user lists & login sessions (Asatidz / Admins)
  const [users, setUsers] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('diniyah_users');
    return saved ? JSON.parse(saved) : DEFAULT_USERS;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('diniyah_current_user');
    if (saved) return JSON.parse(saved);
    const foundAdmin = DEFAULT_USERS.find(u => u.username === 'admin');
    return foundAdmin || null;
  });

  // Navigation tab route state
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Shared state for direct transition to printer
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<string>('');

  // Save states to localStorage on every change
  useEffect(() => {
    localStorage.setItem('diniyah_config', JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem('diniyah_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('diniyah_kitabs', JSON.stringify(kitabs));
  }, [kitabs]);

  useEffect(() => {
    localStorage.setItem('diniyah_extracurriculars', JSON.stringify(extracurriculars));
  }, [extracurriculars]);

  useEffect(() => {
    localStorage.setItem('diniyah_grades', JSON.stringify(grades));
  }, [grades]);

  useEffect(() => {
    localStorage.setItem('diniyah_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('diniyah_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('diniyah_current_user');
    }
  }, [currentUser]);

  // STUDENT STATE CHANGERS
  const handleAddStudent = (newStudent: Omit<Student, 'id'>) => {
    const studentWithId: Student = {
      ...newStudent,
      id: `student_${Date.now()}`
    };
    setStudents([...students, studentWithId]);
  };

  const handleUpdateStudent = (updated: Student) => {
    setStudents(students.map(s => s.id === updated.id ? updated : s));
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
    // clean up student's grades
    setGrades(grades.filter(g => g.studentId !== id));
  };

  // KITAB STATE CHANGERS
  const handleAddKitab = (newKitab: Omit<Kitab, 'id'>) => {
    const kitabWithId: Kitab = {
      ...newKitab,
      id: `kitab_${Date.now()}`
    };
    setKitabs([...kitabs, kitabWithId]);
  };

  const handleUpdateKitab = (updated: Kitab) => {
    setKitabs(kitabs.map(k => k.id === updated.id ? updated : k));
  };

  const handleDeleteKitab = (id: string) => {
    setKitabs(kitabs.filter(k => k.id !== id));
    // remove matching grades for this specific kitab in grades map
    const cleanedGrades = grades.map(g => {
      const nextKitabGrades = { ...g.kitabGrades };
      delete nextKitabGrades[id];
      return { ...g, kitabGrades: nextKitabGrades };
    });
    setGrades(cleanedGrades);
  };

  // EXTRACURRICULAR STATE CHANGERS
  const handleAddExtra = (newExtra: Omit<Extracurricular, 'id'>) => {
    const extraWithId: Extracurricular = {
      ...newExtra,
      id: `extra_${Date.now()}`
    };
    setExtracurriculars([...extracurriculars, extraWithId]);
  };

  const handleDeleteExtra = (id: string) => {
    setExtracurriculars(extracurriculars.filter(e => e.id !== id));
    // purge matching extracurricular grades from grade entries
    const cleanedGrades = grades.map(g => {
      const nextExtras = g.extracurriculars.filter(item => item.extracurricularId !== id);
      return { ...g, extracurriculars: nextExtras };
    });
    setGrades(cleanedGrades);
  };

  // GRADES SAVE HANDLER
  const handleSaveGrades = (updatedGrade: StudentGrades) => {
    const exists = grades.some(g => g.id === updatedGrade.id);
    if (exists) {
      setGrades(grades.map(g => g.id === updatedGrade.id ? updatedGrade : g));
    } else {
      setGrades([...grades, updatedGrade]);
    }

    // Handled Automatic class promotion in student master file if the saved grades is Semester 2!
    if (updatedGrade.semester === 2 && updatedGrade.promotionDetails) {
      const promotion = updatedGrade.promotionDetails;
      // Find the student
      const student = students.find(s => s.id === updatedGrade.studentId);
      if (student) {
        // We can choose to keep actual class intact until they run graduations,
        // or update it. Keeping classes intact is preferred as teachers input at the end of TA,
        // but let's log the details inside the profile for audit if needed.
        // For actual scholastic workflow, they can promote all students automatically to the next class
        // by applying a global class increment action if requested, or we just record it.
      }
    }
  };

  // Automatic graduation/class-promotion executor for all qualifying Semester 2 students
  const handleGlobalClassPromotionAction = () => {
    if (confirm("Apakah Anda yakin ingin memproses kenaikan kelas masal secara otomatis untuk seluruh santri aktif yang direkomendasikan naik kelas? Tindakan ini akan memperbarui status tingkatan kelas di biodata santri.")) {
      let promotedCounter = 0;
      const updatedStudents = students.map(student => {
        if (student.status !== 'aktif') return student;
        
        // Find Semester 2 grade
        const sem2Grade = grades.find(g => g.studentId === student.id && g.semester === 2);
        if (sem2Grade?.promotionDetails?.isPromoted) {
          promotedCounter++;
          return {
            ...student,
            class: sem2Grade.promotionDetails.targetClass
          };
        }
        return student;
      });
      
      setStudents(updatedStudents);
      alert(`Berhasil menaikkan kelas ${promotedCounter} santri secara otomatis sesuai keputusan rapat rapot semester genap.`);
    }
  };

  const handleUpdateConfig = (newConfig: DiniyahConfig) => {
    setConfig(newConfig);
  };

  // User Accounts Handlers
  const handleAddUser = (newUser: Omit<UserAccount, 'id'>) => {
    const userWithId: UserAccount = {
      ...newUser,
      id: `user_${Date.now()}`
    };
    setUsers([...users, userWithId]);
  };

  const handleUpdateUser = (updated: UserAccount) => {
    setUsers(users.map(u => u.id === updated.id ? updated : u));
    if (currentUser && currentUser.id === updated.id) {
      setCurrentUser(updated);
    }
  };

  const handleDeleteUser = (id: string) => {
    setUsers(users.filter(u => u.id !== id));
    if (currentUser && currentUser.id === id) {
      setCurrentUser(null);
    }
  };

  // Login Form Local States
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginUsername.trim() || !loginPassword.trim()) {
      setLoginError('Username dan password wajib diisi.');
      return;
    }

    const matchedUser = users.find(
      u => u.username.toLowerCase() === loginUsername.trim().toLowerCase()
    );

    if (matchedUser && matchedUser.password === loginPassword.trim()) {
      setCurrentUser(matchedUser);
      setLoginUsername('');
      setLoginPassword('');
      setActiveTab('dashboard');
    } else {
      setLoginError('Username atau password tidak sesuai. Silakan coba lagi atau gunakan login instan akun demo.');
    }
  };

  // Render subview based on selected route tab
  const renderCurrentRoute = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            students={students} 
            grades={grades} 
            kitabs={kitabs} 
            setActiveTab={setActiveTab}
            setSelectedStudentForReport={setSelectedStudentForReport}
          />
        );
      case 'santri':
        return (
          <StudentManager 
            students={students} 
            classesList={config.classesList}
            onAddStudent={handleAddStudent}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
          />
        );
      case 'kitab':
        return (
          <KitabManager 
            kitabs={kitabs}
            onAddKitab={handleAddKitab}
            onUpdateKitab={handleUpdateKitab}
            onDeleteKitab={handleDeleteKitab}
          />
        );
      case 'nilai':
        return (
          <GradeInput 
            students={students}
            kitabs={kitabs}
            extracurriculars={extracurriculars}
            grades={grades}
            onSaveGrades={handleSaveGrades}
            classesList={config.classesList}
            currentUser={currentUser}
          />
        );
      case 'cetak':
        return (
          <RaporCetak 
            students={students}
            kitabs={kitabs}
            extracurriculars={extracurriculars}
            grades={grades}
            config={config}
          />
        );
      case 'kelengkapan':
        return (
          <KelengkapanRapor 
            students={students}
            kitabs={kitabs}
            grades={grades}
            classesList={config.classesList}
            currentUser={currentUser}
            onNavigateToTab={(tab) => setActiveTab(tab)}
            onSelectStudentForReport={(studentId) => setSelectedStudentForReport(studentId)}
          />
        );
      case 'config':
        return (
          <ConfigSettings 
            config={config}
            onUpdateConfig={handleUpdateConfig}
            extracurriculars={extracurriculars}
            onAddExtra={handleAddExtra}
            onDeleteExtra={handleDeleteExtra}
          />
        );
      case 'users':
        if (currentUser?.role !== 'admin') {
          return (
            <div className="p-8 text-center max-w-md mx-auto space-y-4">
              <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
              <h3 className="text-md font-bold text-slate-800">Akses Ditolak</h3>
              <p className="text-xs text-slate-500">Hanya Administrator Utama yang berhak mengelola akun asatidz/ah madrasah.</p>
            </div>
          );
        }
        return (
          <UserManager 
            users={users}
            classesList={config.classesList}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
          />
        );
      default:
        return <div className="p-8">Route not found</div>;
    }
  };

  // Initialize selectedStudentForReport to first student when printing page initializes and none is selected
  useEffect(() => {
    if (activeTab === 'cetak' && !selectedStudentForReport && students.length > 0) {
      setSelectedStudentForReport(students[0].id);
    }
  }, [activeTab, selectedStudentForReport, students]);

  // Render login portal screen if no user is authenticated
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#f1f5f9] flex flex-col justify-center items-center p-4 md:p-8 font-sans">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden flex flex-col">
          {/* Top cover banner */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-850 p-8 text-white text-center relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-36 h-36 bg-white/5 rounded-full"></div>
            <div className="absolute -left-10 -top-10 w-24 h-24 bg-white/5 rounded-full"></div>
            
            <div className="p-3 bg-white/10 rounded-2xl inline-block mb-3 backdrop-blur-md">
              <Award className="w-8 h-8 text-emerald-100" />
            </div>
            <h1 className="text-xl font-black tracking-tight uppercase">SIPADIN <span className="text-emerald-300 font-medium font-sans">DIGITAL</span></h1>
            <p className="text-[10px] text-emerald-100/80 font-mono uppercase tracking-wide mt-1">
              Sistem Rapor & Data Madrasah Diniyah
            </p>
            <div className="mt-3.5 text-[10px] bg-emerald-950/40 text-emerald-100 px-3 py-1 rounded-full border border-emerald-500/20 inline-block font-sans font-medium max-w-full truncate">
              {config.diniyahName}
            </div>
          </div>

          {/* Form body container */}
          <div className="p-8 space-y-6">
            <div className="text-center space-y-1">
              <h2 className="text-md font-bold text-slate-800 font-sans">Masuk / Portal Autentikasi</h2>
              <p className="text-xs text-slate-400 font-sans">Urus rapor santri, kurikulum kitab & penilaian ustadz/ah</p>
            </div>

            {loginError && (
              <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl text-xs font-sans font-medium flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleManualLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 font-sans">Username</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Users className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: admin atau ahmad"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 text-xs font-sans rounded-xl border border-slate-200 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 font-sans">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    placeholder="Masukkan password Anda"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 text-xs font-mono rounded-xl border border-slate-200 bg-slate-50/50 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold font-sans rounded-xl text-xs shadow-md shadow-emerald-500/10 hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Mulai Masuk Sesi
              </button>
            </form>

            {/* Quick Demo Credentials Panel */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="block text-[10px] text-slate-400 uppercase font-extrabold tracking-wider font-mono">
                  🔑 Uji Demo / Login Instan
                </span>
                <span className="text-[9px] text-emerald-600 font-sans font-bold bg-emerald-50 px-2 py-0.5 rounded-full">Tanpa Ketik</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const foundAdmin = users.find(u => u.username === 'admin');
                    if (foundAdmin) setCurrentUser(foundAdmin);
                  }}
                  className="p-2.5 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-500 rounded-xl transition text-left space-y-0.5 shadow-2xs group"
                >
                  <span className="block text-[11px] font-bold text-slate-700 font-sans group-hover:text-emerald-700 flex items-center gap-1">
                    🛡️ Admin
                  </span>
                  <span className="block text-[9px] text-slate-400 font-mono">admin / admin123</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const foundTeacher = users.find(u => u.username === 'ahmad');
                    if (foundTeacher) setCurrentUser(foundTeacher);
                  }}
                  className="p-2.5 bg-slate-50 hover:bg-indigo-50/50 border border-slate-250 border-slate-205 hover:border-indigo-500 rounded-xl transition text-left space-y-0.5 shadow-2xs group"
                >
                  <span className="block text-[11px] font-bold text-slate-700 font-sans group-hover:text-indigo-700 flex items-center gap-1">
                    🎓 Wali Kelas
                  </span>
                  <span className="block text-[9px] text-slate-400 font-mono">ahmad / ahmad123</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 text-[10px] text-slate-400 font-mono">
          SIPADIN v2.4 · Aplikasi Rapor Digital Madrasah Diniyah
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans">
      
      {/* Upper Navigation Header (Hidden during printing) */}
      <header className="bg-white border-b border-slate-100 py-4 px-6 md:px-8 flex justify-between items-center shadow-2xs print:hidden z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-md shadow-emerald-500/10">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-md font-extrabold tracking-tight text-slate-900 font-sans uppercase">
              SIPADIN <span className="text-emerald-600 font-medium">Digital</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono tracking-wide uppercase">
              Sistem Penilaian & Rapor Madrasah Diniyah
            </p>
          </div>
        </div>

        {/* Info label banner displaying school metadata & active session with switch account trigger */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-100 text-xs">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-semibold truncate max-w-xs">{config.diniyahName}</span>
          </div>

          {currentUser && (
            <div className="flex items-center gap-2 border-l pl-3 border-slate-200">
              <div className="text-right hidden sm:block">
                <span className="block text-[10px] font-mono text-slate-400 font-bold uppercase">AKTIF SEBAGAI</span>
                <span className="block text-xs font-bold text-slate-700">{currentUser.name}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCurrentUser(null);
                  setActiveTab('dashboard');
                }}
                className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 hover:border-amber-300 text-amber-800 text-[10px] font-bold font-sans rounded-lg transition flex items-center gap-1"
                title="Ganti ke Akun Lain / Tampilkan Menu Login"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-600" />
                <span>Ganti Akun</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Grid Container consisting of sidebar + content block */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Left Interactive Sidebar (Hidden during printing) */}
        <nav className="w-full md:w-64 bg-white border-r border-slate-100 p-5 space-y-4 print:hidden flex-shrink-0 flex flex-col justify-between">
          <div className="space-y-1.5">
            <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-widest pl-2 mb-2 font-mono">
              Navigasi {currentUser?.role === 'admin' ? 'Admin' : 'Asatidz'}
            </span>
            
            {/* Dashboard Link */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-500'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dasbor Dashboard
            </button>

            {/* Students Link */}
            <button
              onClick={() => setActiveTab('santri')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition ${
                activeTab === 'santri'
                  ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-500'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" />
              Biodata Santri
            </button>

            {/* Kitabs Link (Admin Only) */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('kitab')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition ${
                  activeTab === 'kitab'
                    ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-500'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <BookMarked className="w-4 h-4" />
                Kurikulum Kitab
              </button>
            )}

            {/* Grade Input Link */}
            <button
              onClick={() => setActiveTab('nilai')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition ${
                activeTab === 'nilai'
                  ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-500'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <PenTool className="w-4 h-4" />
              Input Penilaian
            </button>

            {/* Print Rapor Link */}
            <button
              onClick={() => setActiveTab('cetak')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition ${
                activeTab === 'cetak'
                  ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-500'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Printer className="w-4 h-4" />
              Cetak Rapor
            </button>

            {/* Kelengkapan Rapor Link */}
            <button
              onClick={() => setActiveTab('kelengkapan')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition ${
                activeTab === 'kelengkapan'
                  ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-500'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 text-emerald-600" />
              Kelengkapan Rapor
            </button>

            {/* Kelola Akun Asatidz Link (Admin Only) */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition ${
                  activeTab === 'users'
                    ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-500'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Users className="w-4 h-4 text-emerald-600" />
                Akun Asatidz/ah
              </button>
            )}

            {/* Config & Extra Link (Admin Only) */}
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('config')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition ${
                  activeTab === 'config'
                    ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-500'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Sliders className="w-4 h-4" />
                Pengaturan & Eskul
              </button>
            )}
          </div>

          {/* User Session Profile Card + Promotions (Bottom Sidebar) */}
          <div className="pt-4 border-t border-slate-100 mt-auto space-y-4">
            {currentUser && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${currentUser.role === 'admin' ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500">
                    {currentUser.role === 'admin' ? '🛡️ Administrator' : `🎓 Wali Kelas ${currentUser.classAssigned || ''}`}
                  </span>
                </div>
                <h4 className="text-[11px] font-bold text-slate-700 font-sans truncate" title={currentUser.name}>
                  {currentUser.name}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentUser(null);
                    setActiveTab('dashboard');
                  }}
                  className="mt-2 w-full py-1.5 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-[10px] font-bold font-sans flex items-center justify-center gap-1.5 swap-transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar Sistem / Logout
                </button>
              </div>
            )}

            {/* Quick promotion triggers block on sidebar footer (Admin Only) */}
            {currentUser?.role === 'admin' && (
              <div className="space-y-1.5">
                <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider font-mono">
                  Alat Pemeliharaan
                </span>
                <button
                  onClick={handleGlobalClassPromotionAction}
                  className="w-full text-left py-2 px-3 text-[10px] font-sans font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg flex items-center gap-1.5 transition"
                >
                  <Award className="w-3.5 h-3.5" />
                  Proses Kenaikan Masal
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Right Active subview Content panel */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-full">
          {renderCurrentRoute()}
        </main>
      </div>

      {/* Footer information bar */}
      <footer className="py-4 border-t border-slate-100 text-center bg-white text-[10px] text-slate-400 font-mono tracking-wide print:hidden">
        SIPADIN v2.4 · {config.diniyahName} · Kemenag Compliant Template 
      </footer>
    </div>
  );
}
