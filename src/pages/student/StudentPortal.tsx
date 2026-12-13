import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  LogOut,
  Upload,
  User,
  Wallet,
  X,
  ExternalLink,
} from 'lucide-react';
import api, { TOKEN_KEY, USER_KEY } from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';

interface StudentProfile {
  id: number;
  nama_lengkap: string;
  email: string;
  telepon: string;
  jenjang: string;
  cabang: string;
  nama_ortu: string;
}

interface ReportItem {
  id: number;
  mata_pelajaran: string;
  nama_tutor: string;
  tanggal: string;
  skor: number;
  kehadiran: 'Hadir' | 'Izin' | 'Alpa';
  catatan: string;
}

interface BillItem {
  id: number;
  judul_tagihan: string;
  periode: string;
  nominal: number;
  status: 'belum_bayar' | 'menunggu_verifikasi' | 'lunas';
  bukti_url: string;
  jatuh_tempo: string | null;
  dibayar_pada: string | null;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n || 0);
}

export function StudentPortal() {
  const navigate = useNavigate();
  const { data } = useSite();
  const { umum, tema } = data.settings;

  const [activeTab, setActiveTab] = useState<'report' | 'bayar' | 'profil'>('report');
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [summary, setSummary] = useState({
    totalPertemuan: 0,
    hadirCount: 0,
    rataSkor: 0,
    tagihanBelumLunas: 0,
  });
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [bills, setBills] = useState<BillItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Payment modal
  const [payBill, setPayBill] = useState<BillItem | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Profile edit
  const [editProfile, setEditProfile] = useState({
    nama_lengkap: '',
    telepon: '',
    jenjang: 'SMA / SMK',
    cabang: '',
    nama_ortu: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  async function loadPortal() {
    try {
      const res = await api.get('/student/portal');
      if (res.data?.success && res.data.data) {
        const d = res.data.data;
        setProfile(d.profile);
        setSummary(d.summary);
        setReports(d.reports || []);
        setBills(d.bills || []);
        setEditProfile({
          nama_lengkap: d.profile.nama_lengkap || '',
          telepon: d.profile.telepon || '',
          jenjang: d.profile.jenjang || 'SMA / SMK',
          cabang: d.profile.cabang || '',
          nama_ortu: d.profile.nama_ortu || '',
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPortal();
  }, []);

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    navigate('/login', { replace: true });
  }

  async function handleSubmitPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!payBill || !proofFile) return;
    setPaying(true);
    try {
      const fd = new FormData();
      fd.append('image', proofFile);
      const res = await api.post(`/student/bills/${payBill.id}/pay`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        setFeedback(res.data.message);
        setPayBill(null);
        setProofFile(null);
        setProofPreview(null);
        await loadPortal();
      }
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Gagal mengirim bukti pembayaran.');
    } finally {
      setPaying(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/student/profile', editProfile);
      if (res.data?.success) {
        setFeedback('Profil siswa berhasil diperbarui.');
        await loadPortal();
      }
    } finally {
      setSavingProfile(false);
    }
  }

  const STATUS_BADGE = {
    belum_bayar: { label: 'Belum Bayar', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    menunggu_verifikasi: {
      label: 'Menunggu Verifikasi',
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    lunas: { label: 'Lunas', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/">
              <EduALogo logoUrl={umum.logoUrl} size="sm" brandName={umum.namaBrand} />
            </Link>
            <span
              className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white"
              style={{ backgroundColor: tema.primaryDark }}
            >
              Portal Siswa
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-xs font-semibold text-slate-700 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Welcome Banner */}
        <div
          className="rounded-3xl p-6 sm:p-8 text-white edua-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            background: `linear-gradient(120deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 80%, ${tema.accentColor} 145%)`,
          }}
        >
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold mb-2">
              {profile?.jenjang || 'Siswa EduA'} · {profile?.cabang || 'Bandung'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Halo, {profile?.nama_lengkap || 'Siswa'}!
            </h1>
            <p className="text-white/85 text-sm mt-1">
              Pantau perkembangan belajar, catatan tutor, dan status pembayaran bimbelmu di sini.
            </p>
          </div>
        </div>

        {feedback && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
            <button type="button" onClick={() => setFeedback(null)} className="text-emerald-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <BookOpen className="w-5 h-5 text-blue-700 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.totalPertemuan}</div>
            <div className="text-xs text-slate-500 font-medium">Total Pertemuan</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <Award className="w-5 h-5 text-emerald-600 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.rataSkor}</div>
            <div className="text-xs text-slate-500 font-medium">Rata-rata Skor</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-indigo-600 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">
              {summary.hadirCount} / {summary.totalPertemuan}
            </div>
            <div className="text-xs text-slate-500 font-medium">Kehadiran</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <Wallet className="w-5 h-5 text-rose-600 mb-2" />
            <div className="text-2xl font-extrabold text-slate-900">{summary.tagihanBelumLunas}</div>
            <div className="text-xs text-slate-500 font-medium">Tagihan Aktif</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 w-fit">
          {[
            { id: 'report', label: 'Perkembangan & Report', icon: BookOpen },
            { id: 'bayar', label: 'Tagihan & Pembayaran', icon: CreditCard },
            { id: 'profil', label: 'Profil Saya', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active ? 'text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
                style={active ? { backgroundColor: tema.primaryDark } : undefined}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-slate-400">
            Memuat data portal...
          </div>
        ) : activeTab === 'report' ? (
          <div className="space-y-4">
            {reports.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center text-sm text-slate-500">
                Belum ada laporan belajar. Report akan muncul setelah sesi belajar dimulai.
              </div>
            ) : (
              reports.map((r) => (
                <div
                  key={r.id}
                  className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {r.mata_pelajaran}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            r.kehadiran === 'Hadir'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {r.kehadiran}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-3 flex-wrap">
                        <span>Tutor: {r.nama_tutor}</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(r.tanggal).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase">Skor</div>
                      <div
                        className="text-2xl font-extrabold"
                        style={{ color: tema.primaryDark }}
                      >
                        {r.skor}
                        <span className="text-xs text-slate-400 font-medium">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(0, r.skor))}%`,
                        background: `linear-gradient(90deg, ${tema.primaryDark}, ${tema.btnEnd})`,
                      }}
                    />
                  </div>

                  {r.catatan && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-700">
                      <span className="text-xs font-bold text-slate-500 block mb-0.5">
                        Catatan Tutor:
                      </span>
                      {r.catatan}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        ) : activeTab === 'bayar' ? (
          <div className="space-y-4">
            {bills.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center text-sm text-slate-500">
                Belum ada tagihan pembayaran.
              </div>
            ) : (
              bills.map((b) => {
                const badge = STATUS_BADGE[b.status] || STATUS_BADGE.belum_bayar;
                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-extrabold text-slate-900">
                          {b.judul_tagihan}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                        <span>Periode: {b.periode}</span>
                        {b.jatuh_tempo && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Jatuh tempo:{' '}
                            {new Date(b.jatuh_tempo).toLocaleDateString('id-ID')}
                          </span>
                        )}
                      </div>
                      <div className="text-xl font-extrabold text-slate-900 mt-2">
                        {formatRupiah(b.nominal)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {b.bukti_url && (
                        <a
                          href={b.bukti_url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                        >
                          Lihat Bukti
                        </a>
                      )}
                      {b.status === 'belum_bayar' && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayBill(b);
                            setProofFile(null);
                            setProofPreview(null);
                          }}
                          className="px-5 py-2.5 rounded-full text-sm font-bold edua-btn-primary"
                        >
                          Bayar Sekarang
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs max-w-xl space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">Profil Siswa</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
              <input
                type="text"
                required
                value={editProfile.nama_lengkap}
                onChange={(e) => setEditProfile({ ...editProfile, nama_lengkap: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jenjang</label>
                <select
                  value={editProfile.jenjang}
                  onChange={(e) => setEditProfile({ ...editProfile, jenjang: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                >
                  {['SD / MI', 'SMP / MTs', 'SMA / SMK', 'Mahasiswa', 'Umum & Pegawai'].map((j) => (
                    <option key={j} value={j}>{j}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cabang</label>
                <input
                  type="text"
                  value={editProfile.cabang}
                  onChange={(e) => setEditProfile({ ...editProfile, cabang: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                <input
                  type="text"
                  value={editProfile.telepon}
                  onChange={(e) => setEditProfile({ ...editProfile, telepon: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Orang Tua</label>
                <input
                  type="text"
                  value={editProfile.nama_ortu}
                  onChange={(e) => setEditProfile({ ...editProfile, nama_ortu: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 rounded-full text-sm font-semibold edua-btn-primary disabled:opacity-60"
            >
              {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </form>
        )}
      </main>

      {/* Modal Upload Bukti Bayar */}
      {payBill && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900">Pembayaran Bimbel</h3>
              <button type="button" onClick={() => setPayBill(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-4 space-y-1">
              <div className="text-xs text-slate-500">{payBill.judul_tagihan} — {payBill.periode}</div>
              <div className="text-2xl font-extrabold text-slate-900">{formatRupiah(payBill.nominal)}</div>
              <div className="pt-2 text-xs text-slate-600 border-t border-slate-200 mt-2">
                Transfer ke: <strong>BCA 1234-5678-90</strong><br />
                a.n. <strong>EduA Indonesia</strong>
              </div>
            </div>

            <form onSubmit={handleSubmitPayment} className="space-y-4">
              <label className="block border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-5 text-center cursor-pointer bg-slate-50">
                {proofPreview ? (
                  <img src={proofPreview} alt="Bukti Transfer" className="max-h-40 mx-auto rounded-xl object-contain" />
                ) : (
                  <div className="space-y-1.5">
                    <Upload className="w-7 h-7 text-blue-700 mx-auto" />
                    <div className="text-xs font-bold text-slate-700">Upload Bukti Transfer</div>
                    <div className="text-[11px] text-slate-400">JPG / PNG maks 5 MB</div>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setProofFile(f);
                      setProofPreview(URL.createObjectURL(f));
                    }
                  }}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                disabled={paying || !proofFile}
                className="w-full py-3 rounded-full text-sm font-bold edua-btn-primary disabled:opacity-60"
              >
                {paying ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentPortal;
