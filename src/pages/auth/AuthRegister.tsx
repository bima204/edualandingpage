import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';

const JENJANG_OPTIONS = ['SD / MI', 'SMP / MTs', 'SMA / SMK', 'Mahasiswa', 'Umum & Pegawai'];

export function AuthRegister() {
  const navigate = useNavigate();
  const { data } = useSite();
  const { umum, tema, footer } = data.settings;

  const [form, setForm] = useState({
    nama_lengkap: '',
    email: '',
    telepon: '',
    jenjang: 'SMA / SMK',
    cabang: 'Bandung Pusat',
    nama_ortu: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register', form);
      if (res.data?.success && res.data.token) {
        localStorage.setItem(TOKEN_KEY, res.data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
        navigate('/siswa', { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Pendaftaran gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-[1040px] lg:h-[670px] bg-white rounded-[2rem] edua-card-shadow border border-slate-200/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Photo Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative h-full overflow-hidden flex-col justify-between p-9 text-white">
          <img
            src="/images/program-sma-utbk.jpg"
            alt="Program bimbingan belajar EduA Indonesia"
            className="absolute inset-0 w-full h-full object-cover object-top"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(175deg, ${tema.primaryDark}cc 0%, ${tema.primaryDark}99 42%, ${tema.primaryDark}ee 100%)`,
            }}
          />

          <div className="relative z-10">
            <div className="inline-block bg-white/95 backdrop-blur-sm px-4 py-2 rounded-2xl shadow-md">
              <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
            </div>
          </div>

          <div className="relative z-10 space-y-5">
            <div>
              <span
                className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white mb-3"
                style={{ backgroundColor: tema.accentColor }}
              >
                Pendaftaran Siswa Baru
              </span>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
                Mulai perjalanan belajar lebih percaya diri.
              </h2>
              <p className="text-white/80 text-sm mt-2 leading-relaxed">
                Tersedia program privat & kelompok kecil untuk SD, SMP, SMA, Mahasiswa, dan Umum/Pegawai.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/15">
              {[
                'Gratis konsultasi kebutuhan belajar',
                'Bisa pilih tatap muka atau online',
                'Akses langsung ke report belajar siswa',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-xs font-medium text-white/90">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Clean Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="flex items-center justify-between mb-6">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Beranda</span>
              </Link>
              <div className="lg:hidden">
                <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
              </div>
            </div>

            {/* Segmented Mode Switch */}
            <div className="grid grid-cols-2 p-1 rounded-full bg-slate-100 border border-slate-200/70 mb-6">
              <Link
                to="/login"
                className="py-2 rounded-full text-xs font-bold text-center text-slate-600 hover:text-slate-900 transition-colors"
              >
                Masuk
              </Link>
              <div
                className="py-2 rounded-full text-xs font-bold text-center text-white shadow-xs"
                style={{ backgroundColor: tema.primaryDark }}
              >
                Daftar Akun
              </div>
            </div>

            <div className="mb-5">
              <h1 className="text-2xl sm:text-[1.7rem] font-extrabold text-slate-900 tracking-tight">
                Buat akun siswa baru
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Isi data singkat di bawah untuk mengakses portal belajar & pembayaran.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nama Lengkap *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={form.nama_lengkap}
                    onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
                    placeholder="Nama siswa / peserta"
                    className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="email@aktif.com"
                      className="w-full pl-11 pr-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    No. WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={form.telepon}
                      onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                      placeholder="0812xxxx"
                      className="w-full pl-11 pr-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Jenjang Belajar
                  </label>
                  <select
                    value={form.jenjang}
                    onChange={(e) => setForm({ ...form, jenjang: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                  >
                    {JENJANG_OPTIONS.map((j) => (
                      <option key={j} value={j}>{j}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Orang Tua (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.nama_ortu}
                    onChange={(e) => setForm({ ...form, nama_ortu: e.target.value })}
                    placeholder="Khusus SD / SMP / SMA"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kata Sandi (min. 6 karakter) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Buat kata sandi"
                    className="w-full pl-11 pr-12 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 flex items-center justify-between pl-6 pr-2 py-2.5 rounded-full text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
                style={{
                  background: `linear-gradient(90deg, ${tema.btnStart} 0%, ${tema.btnEnd} 100%)`,
                }}
              >
                <span>{loading ? 'Mendaftarkan...' : 'Daftar & Masuk Portal'}</span>
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: tema.accentColor }}
                >
                  <ArrowRight className="w-4 h-4 text-white" />
                </span>
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <span>{footer.copyright}</span>
            <Link
              to="/login"
              className="font-bold hover:underline"
              style={{ color: tema.primaryDark }}
            >
              Sudah punya akun? Masuk
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthRegister;
