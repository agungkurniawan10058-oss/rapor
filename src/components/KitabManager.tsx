/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Kitab } from '../types';
import { Book, Plus, Edit2, Trash2, Heart, ShieldAlert, Check } from 'lucide-react';

interface KitabManagerProps {
  kitabs: Kitab[];
  onAddKitab: (kitab: Omit<Kitab, 'id'>) => void;
  onUpdateKitab: (kitab: Kitab) => void;
  onDeleteKitab: (id: string) => void;
}

export default function KitabManager({
  kitabs,
  onAddKitab,
  onUpdateKitab,
  onDeleteKitab
}: KitabManagerProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingKitab, setEditingKitab] = useState<Kitab | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'Fiqh',
    kkm: 70
  });

  const categories = ["Fiqh", "Aqidah", "Akhlaq", "Tarikh", "Tajwid", "Nahwu", "Sorof", "Al-Qur'an", "Hadits", "Bahasa Arab", "Lainnya"];

  const handleEdit = (kitab: Kitab) => {
    setEditingKitab(kitab);
    setFormData({
      name: kitab.name,
      category: kitab.category,
      kkm: kitab.kkm
    });
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingKitab(null);
    setFormData({
      name: '',
      category: 'Fiqh',
      kkm: 70
    });
    setIsFormOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus Kitab "${name}"? Nilai santri pada mata pelajaran/kitab ini juga akan dihapus dari sistem.`)) {
      onDeleteKitab(id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingKitab) {
      onUpdateKitab({
        ...editingKitab,
        ...formData
      });
    } else {
      onAddKitab(formData);
    }
    setIsFormOpen(false);
    setEditingKitab(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans">Kurikulum & Materi Kitab</h2>
          <p className="text-xs text-slate-500 font-sans">Kelola daftar kitab kuning dan kriteria batas kelulusan minimal (KKM) mata pelajaran.</p>
        </div>
        <button
          onClick={handleAddNew}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-sans text-sm font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Tambah Kitab Baru
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kitabs Table / Cards List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 bg-slate-50/50">
                  <th className="py-3.5 px-6">Nama Kitab / Mata Pelajaran</th>
                  <th className="py-3.5 px-6">Bidang Keilmuan / Kategori</th>
                  <th className="py-3.5 px-6 text-center">Standar KKM</th>
                  <th className="py-3.5 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {kitabs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400 text-sm font-sans italic">
                      Daftar Kitab kosong. Silakan tambahkan kitab terlebih dahulu.
                    </td>
                  </tr>
                ) : (
                  kitabs.map(kitab => (
                    <tr key={kitab.id} className="text-xs font-sans text-slate-700 hover:bg-slate-50/80 transition">
                      <td className="py-4 px-6 flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                          <Book className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-bold text-slate-800">{kitab.name}</span>
                      </td>
                      <td className="py-4 px-6 text-slate-500 font-medium">
                        <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px]">
                          {kitab.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className="font-mono font-bold text-slate-800 text-sm px-2.5 py-1 bg-amber-50 text-amber-700 rounded-md border border-amber-100">
                          {kitab.kkm}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          onClick={() => handleEdit(kitab)}
                          className="p-1 px-2 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-md transition"
                        >
                          <Edit2 className="w-3.5 h-3.5 inline" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(kitab.id, kitab.name)}
                          className="p-1 px-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-md transition"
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

        {/* Informative Help Card / KKM standard notes */}
        <div className="space-y-6">
          <div className="bg-slate-50 border border-slate-150 p-6 rounded-2xl space-y-4">
            <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-emerald-600" />
              Sekilas Aturan KKM
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-sans">
              <strong>Kriteria Ketuntasan Minimal (KKM)</strong> adalah kriteria ambang batas nilai kognitif terendah untuk menyatakan kelulusan mata pelajaran.
            </p>
            <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside font-sans">
              <li>MDT umumnya menyetel batas KKM di angka <strong>70</strong> atau <strong>75</strong>.</li>
              <li>Sistem akan mendeteksi santri yang nilainya <em>di bawah KKM</em> pada Semester 2 untuk dicalonkan otomatis <strong>Tinggal Kelas</strong>.</li>
              <li>Sebaiknya tidak mengubah kurikulum di tengah semester berjalan untuk mencegah ketidaksesuaian data rapor tercetak.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Editor Modal Overlay */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-sm w-full overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                {editingKitab ? 'Edit Konfigurasi Kitab' : 'Tambah Kitab Kajian Baru'}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-500 font-bold p-1 rounded-full hover:bg-slate-200 transition"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Nama Kitab / Bidang Studi</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Safinatun Najah, Aqidatul Awam..."
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Kategori Keilmuan</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 bg-white"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Batas Nilai Lulus (KKM)</label>
                <input
                  type="number"
                  required
                  min={10}
                  max={100}
                  value={formData.kkm}
                  onChange={(e) => setFormData({...formData, kkm: parseInt(e.target.value) || 0})}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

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
                  {editingKitab ? 'Simpan' : 'Tambah Kitab'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
