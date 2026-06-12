/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserAccount } from '../types';
import { Users, UserPlus, Key, Trash2, Edit2, Shield, Calendar, Phone, Check, AlertCircle } from 'lucide-react';

interface UserManagerProps {
  users: UserAccount[];
  classesList: string[];
  onAddUser: (user: Omit<UserAccount, 'id'>) => void;
  onUpdateUser: (user: UserAccount) => void;
  onDeleteUser: (id: string) => void;
}

export default function UserManager({
  users,
  classesList,
  onAddUser,
  onUpdateUser,
  onDeleteUser
}: UserManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'asatidz'>('asatidz');
  const [classAssigned, setClassAssigned] = useState('');
  const [phone, setPhone] = useState('');

  const [toastMessage, setToastMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Start adding a new user (clears form)
  const [isAdding, setIsAdding] = useState(false);

  const resetForm = () => {
    setName('');
    setUsername('');
    setPassword('');
    setRole('asatidz');
    setClassAssigned('');
    setPhone('');
    setEditingId(null);
    setIsAdding(false);
    setErrorMessage('');
  };

  const startEdit = (user: UserAccount) => {
    setEditingId(user.id);
    setName(user.name);
    setUsername(user.username);
    setPassword(user.password || '');
    setRole(user.role);
    setClassAssigned(user.classAssigned || '');
    setPhone(user.phone || '');
    setIsAdding(false);
    setErrorMessage('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim() || !username.trim() || !password.trim()) {
      setErrorMessage('Nama, Username, dan Password wajib diisi.');
      return;
    }

    // Check if username already exists matching other users
    const lowerUsername = username.trim().toLowerCase();
    const isDuplicate = users.some(u => u.username.toLowerCase() === lowerUsername && u.id !== editingId);
    if (isDuplicate) {
      setErrorMessage('Username ini sudah terdaftar oleh pengguna lain!');
      return;
    }

    const userData = {
      name: name.trim(),
      username: username.trim(),
      password: password.trim(),
      role,
      classAssigned: role === 'asatidz' ? classAssigned : undefined,
      phone: phone.trim() || undefined
    };

    if (editingId) {
      onUpdateUser({
        ...userData,
        id: editingId
      });
      setToastMessage('Akun asatidz berhasil diperbarui!');
    } else {
      onAddUser(userData);
      setToastMessage('Akun asatidz baru berhasil ditambahkan!');
    }

    resetForm();
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleDeleteUser = (id: string, userName: string) => {
    if (id === 'admin') {
      alert('Akun Administrator Utama tidak boleh dihapus demi keamanan sistem.');
      return;
    }
    if (confirm(`Apakah Anda yakin ingin menghapus akun "${userName}"? Pengguna ini tidak akan bisa login lagi.`)) {
      onDeleteUser(id);
      setToastMessage('Akun berhasil dihapus.');
      setTimeout(() => setToastMessage(''), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 font-sans flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" />
            Manajemen Akun Asatidz & Administrator
          </h2>
          <p className="text-xs text-slate-500 font-sans">
            Kelola hak akses ustadz/ustadzah (wali kelas) dan administrator institusi madin.
          </p>
        </div>

        {!isAdding && !editingId && (
          <button
            onClick={() => {
              resetForm();
              setIsAdding(true);
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-sans font-bold shadow-md hover:shadow-lg transition flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Tambah Akun Baru
          </button>
        )}
      </div>

      {toastMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs font-sans text-emerald-700 font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600" />
          {toastMessage}
        </div>
      )}

      {/* Adding or Editing Form */}
      {(isAdding || editingId) && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-2xl">
          <h3 className="text-sm font-bold text-slate-800 font-sans mb-4 flex items-center gap-2 border-b border-slate-100 pb-2">
            <Shield className="w-4 h-4 text-emerald-600" />
            {editingId ? 'Edit Akun Pengguna' : 'Tambah Akun Pengguna Baru'}
          </h3>

          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs font-sans text-rose-700 font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 font-sans">Nama Lengkap Guru (Ustadz/ah)</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ustadz M. Syakir, S.H.I."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-sans border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 font-sans">Nomor Telepon/WA (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: 081234567..."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 bg-slate-50/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 font-sans">Username Login</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: syakir123"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 bg-slate-50/50 block lowercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 font-sans">Password</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: rahasia99"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 bg-slate-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1 font-sans">Hak Akses (Role)</label>
                <select
                  value={role}
                  onChange={(e) => {
                    const nextRole = e.target.value as 'admin' | 'asatidz';
                    setRole(nextRole);
                    if (nextRole === 'admin') setClassAssigned('');
                  }}
                  className="w-full px-3 py-2 text-xs font-sans border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 bg-slate-50/50"
                >
                  <option value="asatidz">Asatidz / Wali Kelas</option>
                  <option value="admin">Administrator (Akses Penuh)</option>
                </select>
              </div>
            </div>

            {role === 'asatidz' && (
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 font-sans">Wali Kelas Khusus</label>
                <p className="text-[10px] text-slate-500 mb-2 font-sans">
                  Pilih kelas yang akan dikawal asatidz ini. Mereka dapat memasukkan nilai dengan mengutamakan rombel kelas terpilih.
                </p>
                <select
                  value={classAssigned}
                  onChange={(e) => setClassAssigned(e.target.value)}
                  className="px-3 py-1.8 text-xs font-sans border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-500 bg-white"
                >
                  <option value="">-- Bukan Wali Kelas / Pengajar Umum --</option>
                  {classesList.map(cls => (
                    <option key={cls} value={cls}>Kelas {cls}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 border border-slate-200 text-slate-600 font-semibold font-sans rounded-lg text-xs hover:bg-slate-50 transition"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold font-sans rounded-lg text-xs hover:shadow transition"
              >
                {editingId ? 'Simpan Perubahan' : 'Buat Akun'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Accounts List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map(user => {
          const isAdmin = user.role === 'admin';
          return (
            <div 
              key={user.id} 
              className={`bg-white border rounded-2xl p-5 space-y-4 hover:shadow-md transition relative flex flex-col justify-between ${
                isAdmin 
                  ? 'border-emerald-200 shadow-emerald-50/50 shadow-sm' 
                  : 'border-slate-100 shadow-3xs'
              }`}
            >
              <div className="space-y-2.5">
                {/* Header Tag */}
                <div className="flex justify-between items-start">
                  <span className={`px-2.5 py-1 text-[9px] font-mono font-bold uppercase rounded-md tracking-wider ${
                    isAdmin 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : 'bg-indigo-100 text-indigo-800'
                  }`}>
                    {isAdmin ? '🛡️ Administrator' : '🎓 Asatidz/ah'}
                  </span>

                  <span className="text-[10px] text-slate-400 font-mono">ID: {user.username}</span>
                </div>

                {/* Account details */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 font-sans line-clamp-1">{user.name}</h4>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500 font-mono">
                    <Key className="w-3 h-3 text-slate-400" />
                    <span>Username: <strong>{user.username}</strong> / Password: <strong>{user.password}</strong></span>
                  </div>
                </div>

                {/* Meta details */}
                <div className="space-y-1.5 pt-2 border-t border-slate-50 text-[10px] font-sans">
                  {user.classAssigned ? (
                    <div className="flex items-center gap-2 text-slate-700 bg-slate-50 px-2.5 py-1 rounded-md">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Wali Kelas: <strong className="text-emerald-800 font-semibold">{user.classAssigned}</strong></span>
                    </div>
                  ) : !isAdmin ? (
                    <div className="flex items-center gap-2 text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md italic">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Pengajar Umum (Tanpa Kelas)</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50/50 px-2.5 py-1 rounded-md">
                      <Shield className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Akses Penuh Seluruh Kelas</span>
                    </div>
                  )}

                  {user.phone && (
                    <div className="flex items-center gap-2 text-slate-600 px-2.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span className="font-mono">{user.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-50 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => startEdit(user)}
                  className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-slate-50 rounded-lg transition"
                  title="Edit details"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                {user.id !== 'admin' && (
                  <button
                    type="button"
                    onClick={() => handleDeleteUser(user.id, user.name)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Hapus akun"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
