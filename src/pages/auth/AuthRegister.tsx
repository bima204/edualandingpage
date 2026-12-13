import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail, User, Phone } from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';
import { WaveFooter } from '@/components/common/WaveBackground';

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
    <div className="min-h-screen edua-hero-bg flex flex-col justify-between relative overflow-hidden">
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 relative z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>

      <main className="max-w-lg w-full mx-auto px-4 sm:px-6 py-8 relative z-10">
        <div className="bg-white rounded-3xl p-8 edua-card-shadow border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
            <span
              className="px-2.5 py-1 rounded-full text-[10px] font-bold text-white uppercase tracking-wider"
              style={{ backgroundColor: tema.accentColor }}
            >
              Akun Siswa
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Daftar Akun <span style={{ color: tema.accentColor }}>Edu</span>
            <span style={{ color: tema.primaryDark }}>A</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Buat akun untuk melihat perkembangan belajar, report tutor, dan pembayaran bimbel.
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={form.nama_lengkap}
                  onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
                  placeholder="Nama siswa / peserta"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="email@aktif.com"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  No. WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={form.telepon}
                    onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                    placeholder="0812xxxx"
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jenjang Belajar
                </label>
                <select
                  value={form.jenjang}
                  onChange={(e) => setForm({ ...form, jenjang: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  {JENJANG_OPTIONS.map((j) => (
                    <option key={j} value={j}>{j}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Orang Tua (Opsional)
                </label>
                <input
                  type="text"
                  value={form.nama_ortu}
                  onChange={(e) => setForm({ ...form, nama_ortu: e.target.value })}
                  placeholder="Khusus SD/SMP/SMA"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kata Sandi (min. 6 karakter) *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Buat kata sandi"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold edua-btn-primary disabled:opacity-60"
            >
              <span>{loading ? 'Mendaftarkan...' : 'Daftar & Masuk Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 mt-5">
            Sudah punya akun?{' '}
            <Link
              to="/login"
              className="font-bold hover:underline"
              style={{ color: tema.primaryDark }}
            >
              Masuk di sini
            </Link>
          </p>
          <p className="text-center text-[11px] text-slate-400 mt-4">{footer.copyright}</p>
        </div>
      </main>

      <WaveFooter className="-mb-1" />
    </div>
  );
}

export default AuthRegister;
