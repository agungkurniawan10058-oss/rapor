/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Student } from '../types';
import { UserPlus, Search, Edit2, Trash2, CheckCircle2, XCircle, Plus, Eye, ChevronRight } from 'lucide-react';

interface StudentManagerProps {
  students: Student[];
  classesList: string[];
  onAddStudent: (student: Omit<Student, 'id'>) => void;
  onUpdateStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
}

export default function StudentManager({
  students,
  classesList,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent
}: StudentManagerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('Semua');
  const [selectedStatus, setSelectedStatus] = useState('Semua');
  
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  // Fields State
  const [formData, setFormData] = useState({
    nis: '',
    nisn: '',
    name: '',
    gender: 'L' as 'L' | 'P',
    class: classesList[0] || '1 Ula',
    academicYear: '2025/2026',
    birthPlace: '',
    birthDate: '',
    parentName: '',
    status: 'aktif' as 'aktif' | 'lulus' | 'mutasi'
  });

  const [formError, setFormError] = useState('');

  // Handle Edit click
  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      nis: student.nis,
      nisn: student.nisn || '',
      name: student.name,
      gender: student.gender,
      class: student.class,
      academicYear: student.academicYear,
      birthPlace: student.birthPlace || '',
      birthDate: student.birthDate || '',
      parentName: student.parentName,
      status: student.status
    });
    setFormError('');
    setIsFormOpen(true);
  };

  // Open empty form
  const handleAddNew = () => {
    setEditingStudent(null);
    setFormData({
      nis: (Math.max(...students.map(s => parseInt(s.nis) || 20261000), 20261000) + 1).toString(),
      nisn: '',
      name: '',
      gender: 'L',
      class: classesList[0] || '1 Ula',
      academicYear: '2025/2026',
      birthPlace: '',
      birthDate: '',
      parentName: '',
      status: 'aktif'
    });
    setFormError('');
    setIsFormOpen(true);
  };

  // Delete handler with confirmation
  const handleDelete = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data santri "${name}"? Semua data nilai terkait juga akan terpengaruh.`)) {
      onDeleteStudent(id);
    }
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.nis.trim() || !formData.parentName.trim()) {
      setFormError('Harap lengkapi semua field yang berbintang (*)');
      return;
    }

    if (editingStudent) {
      onUpdateStudent({
        ...editingStudent,
        ...formData
      });
    } else {
      onAddStudent(formData);
    }
    setIsFormOpen(false);
    setEditingStudent(null);
  };

  // Filtering Logic
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.nis.includes(searchTerm) || 
                          (student.nisn && student.nisn.includes(searchTerm));
    const matchesClass = selectedClass === 'Semua' || student.class === selectedClass;
    const matchesStatus = selectedStatus === 'Semua' || student.status === selectedStatus;
    
    return matchesSearch && matchesClass && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans">Data Induk Santri</h2>
          <p className="text-xs text-slate-500 font-sans">Manajemen profil santri dan wali santri di Madrasah Diniyah Takmiliyah.</p>
        </div>
        <button
          onClick={handleAddNew}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-sans text-sm font-semibold shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          Kaderisasi Santri Baru
        </button>
      </div>

      {/* Filter and Search Section */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-3xs">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Cari nama santri, NIS, atau NISN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 text-xs font-sans focus:outline-none focus:border-emerald-500 transition"
          />
        </div>
        <div>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-xs font-sans focus:outline-none focus:border-emerald-500 bg-white transition"
          >
            <option value="Semua">Semua Kelas</option>
            {classesList.map(cls => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </div>
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-xs font-sans focus:outline-none focus:border-emerald-500 bg-white transition"
          >
            <option value="Semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="lulus">Lulus</option>
            <option value="mutasi">Mutasi / Pindah</option>
          </select>
        </div>
      </div>

      {/* Main Student Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 bg-slate-50/50">
                <th className="py-3.5 px-6">NIS / NISN</th>
                <th className="py-3.5 px-6">Nama Lengkap</th>
                <th className="py-3.5 px-6">L/P</th>
                <th className="py-3.5 px-6">Kelas</th>
                <th className="py-3.5 px-6">Tahun Ajaran</th>
                <th className="py-3.5 px-6">Wali Santri</th>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-sm font-sans italic">
                    Tidak ditemukan santri yang cocok dengan kriteria filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map(student => (
                  <tr key={student.id} className="text-xs font-sans text-slate-700 hover:bg-slate-50/80 transition">
                    <td className="py-4 px-6">
                      <span className="font-mono text-slate-800 font-medium">{student.nis}</span>
                      {student.nisn && (
                        <span className="block text-[10px] text-slate-400 font-mono">NISN: {student.nisn}</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-bold text-slate-800 text-sm block">{student.name}</span>
                      <span className="text-[10px] text-slate-400">{student.birthPlace || 'Kudus'}, {student.birthDate || '-'}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        student.gender === 'L' ? 'bg-indigo-50 text-indigo-700' : 'bg-pink-50 text-pink-700'
                      }`}>
                        {student.gender === 'L' ? 'L (Banin)' : 'P (Banat)'}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-medium text-slate-800">{student.class}</td>
                    <td className="py-4 px-6 text-slate-500 font-mono text-[11px]">{student.academicYear}</td>
                    <td className="py-4 px-6 text-slate-600 font-medium">{student.parentName}</td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        student.status === 'aktif' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                        student.status === 'lulus' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        {student.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(student)}
                        className="p-1 px-2 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-md transition"
                        title="Edit Profil"
                      >
                        <Edit2 className="w-3.5 h-3.5 inline" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(student.id, student.name)}
                        className="p-1 px-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-md transition"
                        title="Hapus Profil"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" /> Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over or Overlay Modal Form */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-md font-bold text-slate-800 font-sans">
                {editingStudent ? 'Edit Biodata Santri' : 'Daftarkan Santri Baru'}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-500 font-bold p-1 rounded-full hover:bg-slate-200 transition"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 font-semibold font-sans">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">NIS <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.nis}
                    onChange={(e) => setFormData({...formData, nis: e.target.value})}
                    placeholder="Contoh: 20261001"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">NISN (Opsional)</label>
                  <input
                    type="text"
                    value={formData.nisn}
                    onChange={(e) => setFormData({...formData, nisn: e.target.value})}
                    placeholder="Contoh: 0123456789"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Nama Lengkap Santri <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Masukkan nama santri lengkap..."
                  className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Jenis Kelamin <span className="text-rose-500">*</span></label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, gender: 'L'})}
                      className={`py-2 text-xs font-sans rounded-lg border font-medium transition ${
                        formData.gender === 'L' 
                          ? 'border-indigo-500 bg-indigo-50/50 text-indigo-700 font-bold' 
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      L (Banin)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({...formData, gender: 'P'})}
                      className={`py-2 text-xs font-sans rounded-lg border font-medium transition ${
                        formData.gender === 'P' 
                          ? 'border-pink-500 bg-pink-50/50 text-pink-700 font-bold' 
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      P (Banat)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Daftar Kelas <span className="text-rose-500">*</span></label>
                  <select
                    value={formData.class}
                    onChange={(e) => setFormData({...formData, class: e.target.value})}
                    className="w-full px-3 py-2.2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 bg-white"
                  >
                    {classesList.map(cls => (
                      <option key={cls} value={cls}>{cls}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Tempat Lahir</label>
                  <input
                    type="text"
                    value={formData.birthPlace}
                    onChange={(e) => setFormData({...formData, birthPlace: e.target.value})}
                    placeholder="Contoh: Kudus"
                    className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                    className="w-full px-3 py-1.8 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Tahun Ajaran <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formData.academicYear}
                    onChange={(e) => setFormData({...formData, academicYear: e.target.value})}
                    placeholder="Contoh: 2025/2026"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Status Aktif <span className="text-rose-500">*</span></label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                    className="w-full px-3 py-2.2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 bg-white"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="lulus">Lulus</option>
                    <option value="mutasi">Mutasi / Pindah</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Nama Orang Tua / Wali <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={formData.parentName}
                  onChange={(e) => setFormData({...formData, parentName: e.target.value})}
                  placeholder="Masukkan nama ayah/ibu/wali..."
                  className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              {/* Action buttons inside form */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-sans font-medium text-slate-500 hover:text-slate-700 bg-slate-50 hover:bg-slate-150 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-sans font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition"
                >
                  {editingStudent ? 'Simpan Perubahan' : 'Daftarkan Santri'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
