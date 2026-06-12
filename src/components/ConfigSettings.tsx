/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DiniyahConfig, Extracurricular } from '../types';
import { Settings, Shield, Plus, Trash, Sparkles, Check, Play, MapPin } from 'lucide-react';

interface ConfigSettingsProps {
  config: DiniyahConfig;
  onUpdateConfig: (newConfig: DiniyahConfig) => void;
  extracurriculars: Extracurricular[];
  onAddExtra: (item: Omit<Extracurricular, 'id'>) => void;
  onDeleteExtra: (id: string) => void;
}

export default function ConfigSettings({
  config,
  onUpdateConfig,
  extracurriculars,
  onAddExtra,
  onDeleteExtra
}: ConfigSettingsProps) {
  // Config form local states
  const [localConfig, setLocalConfig] = useState<DiniyahConfig>(config);
  
  // Custom class input state
  const [newClassInput, setNewClassInput] = useState('');
  
  // Extracurricular input state
  const [newExtraInput, setNewExtraInput] = useState('');

  const [toastMessage, setToastMessage] = useState('');

  // Handle file import and convert to Base64
  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalConfig(prev => ({
          ...prev,
          logoBase64: reader.result as string,
          useKopLogo: true
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle general settings submit
  const handleConfigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig(localConfig);
    
    setToastMessage('Pengaturan instansi berhasil disimpan!');
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Add a class level
  const handleAddClass = () => {
    if (!newClassInput.trim() || localConfig.classesList.includes(newClassInput.trim())) return;
    const updatedClasses = [...localConfig.classesList, newClassInput.trim()];
    const nextConfig = { ...localConfig, classesList: updatedClasses };
    setLocalConfig(nextConfig);
    onUpdateConfig(nextConfig);
    setNewClassInput('');
  };

  // Remove a class level
  const handleRemoveClass = (cls: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus tingkatan kelas "${cls}"?`)) {
      const updatedClasses = localConfig.classesList.filter(item => item !== cls);
      const nextConfig = { ...localConfig, classesList: updatedClasses };
      setLocalConfig(nextConfig);
      onUpdateConfig(nextConfig);
    }
  };

  // Add extracurricular
  const handleAddExtraItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExtraInput.trim()) return;
    onAddExtra({ name: newExtraInput.trim() });
    setNewExtraInput('');
    
    setToastMessage('Ekstrakurikuler berhasil ditambahkan!');
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Settings Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 font-sans flex items-center gap-2">
          <Settings className="w-5 h-5 text-emerald-600" />
          Konfigurasi Instansi & Menu Ekstrakurikuler
        </h2>
        <p className="text-xs text-slate-500 font-sans">Sesuaikan profil Madrasah Diniyah Takmiliyah, tanda tangan, tingkatan ujian, dan daftar kegiatan ekstrakurikuler.</p>
      </div>

      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-xs font-sans text-emerald-700 font-bold flex items-center gap-1.5 animate-pulse">
          <Check className="w-4 h-4 text-emerald-600" />
          {toastMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Big Panel: School Identity Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-xs p-6 space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-800 font-sans">Pengaturan Profil & Pejabat Madin</h3>
          </div>

          <form onSubmit={handleConfigSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Nama Lembaga (MDT)</label>
              <input
                type="text"
                required
                value={localConfig.diniyahName}
                onChange={(e) => setLocalConfig({...localConfig, diniyahName: e.target.value})}
                placeholder="Contoh: MDT Hidayatul Mubtadi'in"
                className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Alamat Lengkap Instansi</label>
              <textarea
                required
                value={localConfig.address}
                onChange={(e) => setLocalConfig({...localConfig, address: e.target.value})}
                placeholder="Alamat lengkap, nomor telepon, dan email madrasah..."
                rows={2}
                className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Nama Kepala Madrasah</label>
                <input
                  type="text"
                  required
                  value={localConfig.headName}
                  onChange={(e) => setLocalConfig({...localConfig, headName: e.target.value})}
                  placeholder="K.H. Ahmad Muzakki..."
                  className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">NIP / NIY Kepala Madrasah</label>
                <input
                  type="text"
                  value={localConfig.headNip}
                  onChange={(e) => setLocalConfig({...localConfig, headNip: e.target.value})}
                  placeholder="NIP/NIG. 1982..."
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Kota/Kabupaten Surat</label>
                <input
                  type="text"
                  required
                  value={localConfig.city}
                  onChange={(e) => setLocalConfig({...localConfig, city: e.target.value})}
                  placeholder="Contoh: Kudus"
                  className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Tanggal Penerbitan Rapor</label>
                <input
                  type="date"
                  required
                  value={localConfig.issueDate}
                  onChange={(e) => setLocalConfig({...localConfig, issueDate: e.target.value})}
                  className="w-full px-3 py-1.8 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>

            {/* NEW SECTION: LOGO & KOP SURAT CONFIGURATION */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <h4 className="text-xs font-bold font-sans text-slate-800 uppercase tracking-tight">Kop Rapor & Logo Madrasah</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Baris Yayasan / Lembaga Naungan KOP</label>
                  <input
                    type="text"
                    value={localConfig.customKopTitle || ''}
                    onChange={(e) => setLocalConfig({...localConfig, customKopTitle: e.target.value})}
                    placeholder="Contoh: YAYASAN HIDAYATUL MUBTADI'IN KUDUS"
                    className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1 font-sans">Baris Sub-judul KOP (Kemenag / BKPMDT)</label>
                  <input
                    type="text"
                    value={localConfig.customKopSubtitle || ''}
                    onChange={(e) => setLocalConfig({...localConfig, customKopSubtitle: e.target.value})}
                    placeholder="Contoh: BADAN KOORDINASI MADRASAH DINIYAH TAKMILIYAH (BKMDT)"
                    className="w-full px-3 py-2 text-xs font-sans rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
                {/* Drag and Drop Box */}
                <div className="md:col-span-1 flex flex-col justify-center items-center p-3 border-2 border-dashed border-slate-300 rounded-xl bg-white hover:border-emerald-500 transition relative">
                  {localConfig.logoBase64 || localConfig.logoUrl ? (
                    <div className="flex flex-col items-center gap-1.5 matches-relative">
                      <img 
                        src={localConfig.logoBase64 || localConfig.logoUrl} 
                        alt="Logo Preview" 
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 object-contain rounded"
                      />
                      <button
                        type="button"
                        onClick={() => setLocalConfig({ ...localConfig, logoBase64: '', logoUrl: '' })}
                        className="text-[9px] text-rose-600 font-bold font-sans hover:underline"
                      >
                        Hapus Logo
                      </button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <p className="text-[10px] text-slate-500 font-sans font-semibold">Tarik & Lepas Logo Sini</p>
                      <p className="text-[8px] text-slate-400 font-mono mt-0.5">Atau Klik untuk Pilih File</p>
                    </div>
                  )}
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleLogoFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>

                {/* URL and enable option */}
                <div className="md:col-span-2 space-y-3 flex flex-col justify-between">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 font-sans mb-1">Atau masukkan URL Logo Eksternal</label>
                    <input
                      type="text"
                      value={localConfig.logoUrl || ''}
                      onChange={(e) => setLocalConfig({...localConfig, logoUrl: e.target.value})}
                      placeholder="https://example.com/logo.png"
                      className="w-full px-3 py-1.5 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-emerald-500 transition bg-white"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="useKopLogoCheckbox"
                      checked={!!localConfig.useKopLogo}
                      onChange={(e) => setLocalConfig({...localConfig, useKopLogo: e.target.checked})}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 text-xs"
                    />
                    <label htmlFor="useKopLogoCheckbox" className="text-xs font-semibold text-slate-700 font-sans cursor-pointer selection:bg-none">
                      Aktifkan Logo & KOP pada Lembaran Rapor
                    </label>
                  </div>
                </div>
              </div>

              {/* Useful Preset options */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLocalConfig({
                    ...localConfig,
                    logoBase64: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23059669"/><circle cx="50" cy="50" r="41" fill="none" stroke="%23fbbf24" stroke-width="2"/><path d="M30 65 L70 65 L60 45 L40 45 Z" fill="%23ffffff"/><path d="M50 20 L53 30 L63 30 L55 36 L58 46 L50 40 L42 46 L45 36 L37 30 L47 30 Z" fill="%23fbbf24"/><rect x="48" y="50" width="4" height="15" fill="%23059669"/></svg>`,
                    logoUrl: '',
                    useKopLogo: true
                  })}
                  className="px-2.5 py-1 text-[10px] bg-slate-50 border border-slate-200 text-slate-700 font-sans font-semibold rounded hover:bg-slate-100 transition shadow-2xs"
                >
                  Gunakan Logo Default Islam / Kemenag
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-sans font-bold shadow-md transition"
              >
                Simpan Profil Instansi
              </button>
            </div>
          </form>
        </div>

        {/* Right Columns: Classes levels and Extracurricular List (The exact menu ekstrakurikuler requested) */}
        <div className="space-y-6">
          {/* EXTRACURRICULAR REGISTER BOX */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase">
                Menu Ekstrakurikuler (Eskul)
              </h3>
              <p className="text-[10px] text-slate-400 font-sans">Daftarkan kegiatan ekstra pendukung bakat santri.</p>
            </div>

            {/* Extracurricular additions form */}
            <form onSubmit={handleAddExtraItem} className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Contoh: Rebana, Kaligrafi, Sepak Bola..."
                value={newExtraInput}
                onChange={(e) => setNewExtraInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs font-sans border border-slate-150 rounded-lg focus:outline-none focus:border-emerald-500 bg-slate-50/50"
              />
              <button
                type="submit"
                className="px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg hover:shadow transition text-xs font-bold font-sans"
              >
                Tambah
              </button>
            </form>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {extracurriculars.length === 0 ? (
                <div className="text-center text-xs text-slate-400 italic py-4">Belum ada ekstrakurikuler.</div>
              ) : (
                extracurriculars.map(extra => (
                  <div key={extra.id} className="p-2 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center text-xs font-sans text-slate-700">
                    <span className="font-semibold">{extra.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`Apakah Anda yakin ingin menghapus ekstrakurikuler "${extra.name}"?`)) {
                          onDeleteExtra(extra.id);
                        }
                      }}
                      className="p-1 text-rose-500 hover:bg-rose-100 rounded"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* CLASS MANAGEMENT BOX */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6 space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase">
                Tingkatan Jenjang Kelas
              </h3>
              <p className="text-[10px] text-slate-400 font-sans">Kelola level kelas untuk kenaikan otomatis.</p>
            </div>

            {/* Classes level entries */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Contoh: 1 Ula, 2 Ula..."
                value={newClassInput}
                onChange={(e) => setNewClassInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs font-sans border border-slate-150 rounded-lg focus:outline-none focus:border-emerald-500 bg-slate-50/50"
              />
              <button
                type="button"
                onClick={handleAddClass}
                className="px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg hover:shadow transition text-xs font-bold font-sans"
              >
                Tambah
              </button>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {localConfig.classesList.map(cls => (
                <div key={cls} className="p-2 bg-slate-50 rounded-lg border border-slate-100 flex justify-between items-center text-xs font-sans text-slate-700">
                  <span className="font-semibold">{cls}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveClass(cls)}
                    className="p-1 text-rose-500 hover:bg-rose-100 rounded"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
