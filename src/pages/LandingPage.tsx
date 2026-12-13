import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Facebook,
  GraduationCap,
  Image as ImageIcon,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Send,
  Star,
  Target,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import api from '@/services/api';
import { useSite } from '@/services/siteContext';
import { EduALogo } from '@/components/common/EduALogo';
import { IconRenderer } from '@/components/common/IconRenderer';
import type { GaleriItem } from '@/types/site';

const NAV_LINKS = [
  { label: 'Program', href: '#program' },
  { label: 'Keunggulan', href: '#fitur' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Visi & Misi', href: '#visi-misi' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Kontak', href: '#kontak' },
];

const JENJANG_SHOWCASE = [
  {
    badge: 'SD & SMP',
    title: 'Pendampingan Sekolah & PR Harian',
    desc: 'Belajar ceria bersama tutor sabar untuk siswa berseragam SD & SMP. Fokus paham konsep, bukan sekadar hafal rumus.',
    image: '/images/program-sd-smp.jpg',
    tags: ['Calistung', 'Matematika', 'IPA', 'B. Inggris'],
    accent: '#e31e24',
  },
  {
    badge: 'SMA / SMK & UTBK',
    title: 'Persiapan Ujian, Rapor & Lolos PTN',
    desc: 'Bimbingan intensif siswa SMA untuk mendalami mapel jurusan, ujian sekolah, dan latihan soal UTBK/SNBT bersama tutor terbaik.',
    image: '/images/program-sma-utbk.jpg',
    tags: ['Matematika', 'Fisika & Kimia', 'UTBK/SNBT', 'Tryout'],
    accent: '#142d88',
  },
  {
    badge: 'Mahasiswa, Umum & Pegawai',
    title: 'Kelas Akademik, Bahasa & Karier',
    desc: 'Mentoring fleksibel untuk mahasiswa, fresh graduate, dan karyawan yang ingin upgrade skill, TOEFL, Excel, atau persiapan CPNS.',
    image: '/images/program-mahasiswa-umum.jpg',
    tags: ['Mata Kuliah', 'TOEFL / IELTS', 'Excel Kerja', 'CPNS / BUMN'],
    accent: '#0f2167',
  },
];

function renderEditorialHeadline(judul: string, accentColor: string) {
  const sentences = judul.split('. ');
  const firstSentence = sentences[0] || judul;
  const restSentences = sentences.slice(1).join('. ');

  const words = firstSentence.trim().split(' ');
  const highlightWord = words.length > 1 ? words.pop()! : '';
  const leadWords = words.join(' ');
  const cleanHighlight = highlightWord.endsWith('.')
    ? highlightWord
    : `${highlightWord}${restSentences ? '.' : ''}`;

  return (
    <h1 className="text-[2.2rem] sm:text-5xl lg:text-[3.6rem] xl:text-[4rem] font-extrabold leading-[1.09] tracking-[-0.03em] text-slate-900">
      <span className="text-slate-500 font-bold">{leadWords} </span>
      {cleanHighlight && (
        <span className="relative inline-block text-slate-900 whitespace-nowrap">
          {cleanHighlight}
          <svg
            viewBox="0 0 220 20"
            className="absolute -bottom-2 left-0 w-full h-3.5 sm:h-4 pointer-events-none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M4 13 C 58 4, 148 3, 216 11"
              stroke={accentColor}
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </span>
      )}
      {restSentences && <span className="block mt-1.5 text-slate-900">{restSentences}</span>}
    </h1>
  );
}

export function LandingPage() {
  const { data } = useSite();
  const { settings, fitur, galeri } = data;
  const { umum, tema, hero, tombol, tentang, visi_misi, statistik, cta, kontak, footer } = settings;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<GaleriItem | null>(null);
  const [activeCategory, setActiveCategory] = useState('Semua');

  const [form, setForm] = useState({ nama: '', email: '', telepon: '', subjek: '', pesan: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const categories = ['Semua', ...Array.from(new Set(galeri.map((g) => g.kategori).filter(Boolean)))];
  const filteredGallery =
    activeCategory === 'Semua' ? galeri : galeri.filter((g) => g.kategori === activeCategory);

  const heroMainImage = hero.gambarHeroUrl || '/images/hero-bimbel.jpg';

  const renderLinkButton = (
    href: string,
    children: React.ReactNode,
    className: string,
    style?: React.CSSProperties
  ) => {
    const isInternal = href.startsWith('/');
    if (isInternal) {
      return (
        <Link to={href} className={className} style={style}>
          {children}
        </Link>
      );
    }
    return (
      <a
        href={href}
        className={className}
        style={style}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noreferrer' : undefined}
      >
        {children}
      </a>
    );
  };

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormFeedback(null);
    try {
      const res = await api.post('/contact', form);
      if (res.data?.success) {
        setFormFeedback({ type: 'ok', text: res.data.message || 'Pendaftaran / pesan berhasil dikirim!' });
        setForm({ nama: '', email: '', telepon: '', subjek: '', pesan: '' });
      }
    } catch (err: any) {
      setFormFeedback({
        type: 'err',
        text: err.response?.data?.message || 'Gagal mengirim pesan. Coba lagi.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Minimalist Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
          <a href="#beranda" className="flex items-center gap-2.5 shrink-0">
            <EduALogo logoUrl={umum.logoUrl} size="md" brandName={umum.namaBrand} />
          </a>

          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className="hidden sm:inline-flex text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors"
            >
              Masuk
            </Link>

            {renderLinkButton(
              tombol.navLink || '/daftar',
              <>
                <span>{tombol.navTeks || 'Daftar Sekarang'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>,
              'hidden sm:inline-flex items-center gap-2 pl-5 pr-4 py-2.5 rounded-full text-sm font-semibold shadow-sm transition-transform hover:-translate-y-0.5',
              {
                backgroundColor: tombol.navBg || tema.primaryDark,
                color: tombol.navText || '#ffffff',
              }
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-slate-100 overflow-hidden"
            >
              <div className="px-4 py-4 space-y-1.5">
                {NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {item.label}
                  </a>
                ))}
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Masuk / Daftar Akun
                </Link>
                {renderLinkButton(
                  tombol.navLink || '/daftar',
                  <>
                    <span>{tombol.navTeks || 'Daftar Sekarang'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>,
                  'mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold text-white',
                  { backgroundColor: tombol.navBg || tema.primaryDark }
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* HERO SECTION — Bimbel Advertising with Real Tutor & Student Photos */}
      <section id="beranda" className="relative edua-hero-bg pt-10 md:pt-14 overflow-hidden">
        {/* Diagonal Slanted Brand Ribbon across the bottom */}
        <div
          className="pointer-events-none absolute inset-x-[-10%] bottom-[-60px] h-[200px] sm:h-[250px] lg:h-[290px] -rotate-[7deg] origin-center z-0"
          style={{
            background: `linear-gradient(100deg, ${tema.btnStart} 0%, ${tema.primaryColor} 60%, ${tema.btnEnd} 100%)`,
          }}
        >
          <div className="w-full h-1.5 opacity-95" style={{ backgroundColor: tema.accentColor }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pb-16 lg:pb-24">
          {/* Pill eyebrow badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2.5 p-1 pr-4 rounded-full bg-white border border-slate-200/90 shadow-xs mb-6"
          >
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: tema.accentColor }}
            >
              {umum.namaBrand}
            </span>
            <span className="text-xs font-semibold text-slate-600">{hero.eyebrow}</span>
          </motion.div>

          {/* Giant Editorial Headline */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="max-w-4xl mb-9 lg:mb-11"
          >
            {renderEditorialHeadline(hero.judul, tema.accentColor)}
          </motion.div>

          {/* Split Content: Left Copy & Pill CTA | Right Layered Tutor & Student Photos */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="lg:col-span-5 space-y-6 pt-1"
            >
              <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-md">
                {hero.subjudul}
              </p>

              {/* Level Badges */}
              <div className="flex flex-wrap gap-2">
                {['SD', 'SMP', 'SMA / SMK', 'Mahasiswa', 'Umum & Pegawai'].map((jenjang) => (
                  <span
                    key={jenjang}
                    className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-xs"
                  >
                    {jenjang}
                  </span>
                ))}
              </div>

              {/* Pill Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {tombol.ctaUtamaTampil &&
                  renderLinkButton(
                    tombol.ctaUtamaLink || '/daftar',
                    <>
                      <span>{tombol.ctaUtamaTeks || 'Daftar Kelas Trial'}</span>
                      <span
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: tema.accentColor }}
                      >
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </>,
                    'inline-flex items-center gap-3 pl-6 pr-2 py-2 rounded-full text-sm font-bold shadow-lg transition-transform hover:-translate-y-0.5',
                    {
                      background: `linear-gradient(90deg, ${tema.btnStart} 0%, ${tema.btnEnd} 100%)`,
                      color: tema.btnText || '#ffffff',
                    }
                  )}

                {tombol.ctaSekunderTampil &&
                  renderLinkButton(
                    tombol.ctaSekunderLink || '#program',
                    <>
                      <BookOpen className="w-4 h-4 text-slate-500" />
                      <span>{tombol.ctaSekunderTeks || 'Lihat Program'}</span>
                    </>,
                    'inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-sm font-semibold border shadow-xs transition-all hover:shadow-md hover:-translate-y-0.5',
                    {
                      backgroundColor: tombol.ctaSekunderBg || '#ffffff',
                      color: tombol.ctaSekunderText || '#0f172a',
                      borderColor: tombol.ctaSekunderBorder || '#e2e8f0',
                    }
                  )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {(hero.badgeList || []).filter(Boolean).map((badge, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 border border-slate-200/90 shadow-xs text-xs font-semibold text-slate-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{badge}</span>
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Right: Cascading Real Tutor & Student Photo Collage */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="lg:col-span-7 relative"
            >
              <div className="relative min-h-[340px] sm:min-h-[395px] w-full max-w-[660px] ml-auto">
                {/* Main Hero Photo: Tutor & Siswa Berseragam SMA */}
                <div className="relative sm:absolute right-0 top-0 w-full sm:w-[76%] bg-white p-2 rounded-3xl edua-mockup-shadow border border-slate-100 z-20">
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3]">
                    <img
                      src={heroMainImage}
                      alt="Tutor EduA Indonesia membimbing siswa berseragam SMA"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent p-4">
                      <span
                        className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white mb-1"
                        style={{ backgroundColor: tema.accentColor }}
                      >
                        Bimbel SMA & UTBK
                      </span>
                      <p className="text-sm font-bold text-white leading-snug">
                        Tutor sabar & berpengalaman mendampingi belajar siswa
                      </p>
                    </div>
                  </div>
                </div>

                {/* Overlapping Photo Card Left-Bottom: SD & SMP */}
                <div className="hidden sm:block absolute left-0 bottom-[-14px] w-[42%] bg-white p-1.5 rounded-2xl edua-mockup-shadow border border-slate-100 z-30 -rotate-2 hover:rotate-0 transition-transform duration-300">
                  <div className="relative rounded-xl overflow-hidden aspect-[4/3]">
                    <img
                      src="/images/program-sd-smp.jpg"
                      alt="Tutor EduA membimbing siswa berseragam SD dan SMP"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 to-transparent p-2.5">
                      <span className="text-[10px] font-bold text-white">Kelas SD & SMP</span>
                    </div>
                  </div>
                </div>

                {/* Floating Chip Top-Right: Rating & Trust */}
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-2.5 absolute -right-2 -top-6 z-30 bg-white rounded-full pl-2 pr-4 py-1.5 edua-mockup-shadow border border-slate-100"
                >
                  <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center">
                    <Star className="w-4 h-4 fill-amber-400" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold text-slate-900 leading-tight">
                      4.9 / 5.0 Rating
                    </div>
                    <div className="text-[9px] text-slate-400">5.000+ siswa terbimbing</div>
                  </div>
                </motion.div>

                {/* Floating Chip Bottom-Right: Mahasiswa & Pegawai */}
                <motion.div
                  animate={{ y: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
                  className="hidden sm:flex items-center gap-2.5 absolute right-4 -bottom-5 z-30 bg-white rounded-2xl px-3.5 py-2 edua-mockup-shadow border border-slate-100"
                >
                  <div
                    className="w-8 h-8 rounded-xl text-white flex items-center justify-center shrink-0"
                    style={{ backgroundColor: tema.primaryDark }}
                  >
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-900 leading-tight">
                      Mahasiswa & Pegawai
                    </div>
                    <div className="text-[10px] text-slate-500">Jadwal malam & weekend tersedia</div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Statistics Strip */}
      <section className="py-12 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {(statistik.items || []).map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="text-center p-5 rounded-2xl bg-slate-50/80 border border-slate-100"
              >
                <div
                  className="text-3xl sm:text-4xl font-extrabold tracking-tight"
                  style={{ color: idx % 2 === 1 ? tema.accentColor : tema.primaryDark }}
                >
                  {item.angka}
                </div>
                <div className="text-sm font-medium text-slate-600 mt-1.5">{item.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Program Jenjang Belajar — Big Photo Cards */}
      <section id="program" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p
                className="text-xs font-bold tracking-[0.18em] uppercase mb-2.5"
                style={{ color: tema.accentColor }}
              >
                PROGRAM JENJANG BELAJAR
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                Tersedia lengkap untuk SD, SMP, SMA, Mahasiswa & Umum.
              </h2>
            </div>
            <a
              href="#kontak"
              className="inline-flex items-center gap-2 text-sm font-bold hover:underline shrink-0"
              style={{ color: tema.primaryDark }}
            >
              <span>Tanya jadwal & biaya</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {JENJANG_SHOWCASE.map((prog, idx) => (
              <motion.div
                key={prog.badge}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="group bg-white rounded-3xl overflow-hidden border border-slate-200/80 edua-soft-shadow hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={prog.image}
                    alt={prog.title}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <span
                    className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-xs font-bold text-white shadow-sm"
                    style={{ backgroundColor: prog.accent }}
                  >
                    {prog.badge}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-extrabold text-slate-900 mb-2">{prog.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">{prog.desc}</p>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {prog.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    to="/daftar"
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-sm font-bold text-white transition-opacity hover:opacity-95"
                    style={{ backgroundColor: prog.accent }}
                  >
                    <span>Daftar {prog.badge}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Keunggulan / Daftar Program Detail (dari Database CMS) */}
      <section id="fitur" className="py-20 bg-slate-50/70 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p
              className="text-xs font-bold tracking-[0.18em] uppercase mb-2.5"
              style={{ color: tema.primaryColor }}
            >
              KELAS & KEUNGGULAN
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
              Pilihan Kelas yang Menyesuaikan Kebutuhanmu
            </h2>
            <p className="text-slate-600">
              Mulai dari pendampingan PR harian hingga persiapan ujian PTN, TOEFL, dan peningkatan skill kerja.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {fitur.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 edua-soft-shadow hover:-translate-y-1 transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{
                      backgroundColor: `${item.warna_badge || tema.primaryColor}14`,
                      color: item.warna_badge || tema.primaryColor,
                    }}
                  >
                    <IconRenderer name={item.ikon} className="w-5 h-5" />
                  </div>
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
                    style={{
                      backgroundColor: `${item.warna_badge || tema.primaryColor}12`,
                      color: item.warna_badge || tema.primaryColor,
                    }}
                  >
                    {item.kategori}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.judul}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.deskripsi}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tentang Kami */}
      <section id="tentang" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl overflow-hidden edua-card-shadow border border-slate-100 bg-white p-2.5">
                <img
                  src={tentang.gambarUrl || '/images/program-sma-utbk.jpg'}
                  alt={tentang.judul}
                  className="w-full aspect-[4/3] object-cover object-top rounded-2xl"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-7"
            >
              <p
                className="text-xs font-bold tracking-[0.18em] uppercase mb-3"
                style={{ color: tema.accentColor }}
              >
                {tentang.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-5">
                {tentang.judul}
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">{tentang.deskripsi}</p>
              {tentang.paragraf2 && (
                <p className="text-slate-600 leading-relaxed mb-6">{tentang.paragraf2}</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(tentang.poinKeunggulan || []).filter(Boolean).map((poin, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70"
                  >
                    <Check
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: tema.accentColor }}
                    />
                    <span className="text-sm font-medium text-slate-700">{poin}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section id="visi-misi" className="py-20 bg-slate-50/70 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p
              className="text-xs font-bold tracking-[0.18em] uppercase mb-2.5"
              style={{ color: tema.accentColor }}
            >
              {visi_misi.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
              {visi_misi.judulSection}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-5 rounded-3xl p-8 text-white edua-card-shadow flex flex-col justify-between"
              style={{
                background: `linear-gradient(145deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 100%)`,
              }}
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-5 text-white">
                  <Target className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-extrabold mb-3">{visi_misi.visiJudul}</h3>
                <p className="text-white/90 leading-relaxed text-[15px]">{visi_misi.visiIsi}</p>
              </div>
              <div
                className="mt-8 h-1.5 w-20 rounded-full"
                style={{ backgroundColor: tema.accentColor }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="lg:col-span-7 bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5 text-white shadow-sm"
                style={{ backgroundColor: tema.accentColor }}
              >
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 mb-4">{visi_misi.misiJudul}</h3>
              <ul className="space-y-3.5">
                {(visi_misi.misiList || []).filter(Boolean).map((misi, idx) => (
                  <li key={idx} className="flex items-start gap-3.5">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5"
                      style={{ backgroundColor: tema.primaryDark }}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-slate-700 leading-relaxed text-[15px]">{misi}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Galeri Suasana Belajar & Tutor */}
      <section id="galeri" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p
                className="text-xs font-bold tracking-[0.18em] uppercase mb-2.5"
                style={{ color: tema.primaryColor }}
              >
                GALERI TUTOR & SISWA
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                Suasana Belajar di {umum.namaBrand}
              </h2>
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                      activeCategory === cat
                        ? 'text-white border-transparent shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                    style={
                      activeCategory === cat ? { backgroundColor: tema.primaryDark } : undefined
                    }
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {filteredGallery.length === 0 ? (
            <div className="bg-slate-50 rounded-3xl border border-dashed border-slate-200 p-12 text-center">
              <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500">
                Belum ada foto galeri. Admin dapat mengunggah foto melalui Panel Admin.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredGallery.map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedPhoto(item)}
                  initial={{ opacity: 0, scale: 0.98 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="group text-left bg-white rounded-2xl overflow-hidden border border-slate-200/80 edua-soft-shadow hover:-translate-y-1 transition-all"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={item.url_gambar}
                      alt={item.judul}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: tema.accentColor }}
                    >
                      {item.kategori}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{item.judul}</h3>
                    {item.deskripsi && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.deskripsi}</p>
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-3xl p-8 sm:p-12 md:p-14 text-white relative overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8"
            style={{
              background: `linear-gradient(120deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 78%, ${tema.accentColor} 140%)`,
            }}
          >
            <div className="max-w-2xl relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-4">
                <GraduationCap className="w-4 h-4" />
                <span>SD · SMP · SMA · Mahasiswa · Umum & Pegawai</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
                {cta.judul}
              </h2>
              <p className="text-white/90 text-sm sm:text-base leading-relaxed">{cta.subjudul}</p>
            </div>
            <div className="relative z-10 shrink-0">
              {renderLinkButton(
                cta.tombolLink || '/daftar',
                <>
                  <span>{cta.tombolTeks || 'Daftar Sekarang'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>,
                'inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold shadow-lg transition-transform hover:-translate-y-0.5',
                {
                  backgroundColor: cta.tombolBg || '#ffffff',
                  color: cta.tombolText || tema.primaryDark,
                }
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Kontak & Pendaftaran */}
      <section id="kontak" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p
                  className="text-xs font-bold tracking-[0.18em] uppercase mb-2.5"
                  style={{ color: tema.primaryColor }}
                >
                  {kontak.eyebrow}
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
                  {kontak.judul}
                </h2>
                <p className="text-slate-600 text-sm leading-relaxed">{kontak.subjudul}</p>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: tema.accentColor }} />
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase">Alamat</div>
                    <div className="text-sm font-medium text-slate-800 mt-0.5">{kontak.alamat}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <Mail className="w-5 h-5 shrink-0 mt-0.5" style={{ color: tema.primaryColor }} />
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase">Email</div>
                    <a
                      href={`mailto:${kontak.email}`}
                      className="text-sm font-medium text-slate-800 mt-0.5 hover:underline"
                    >
                      {kontak.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <Phone className="w-5 h-5 shrink-0 mt-0.5" style={{ color: tema.primaryColor }} />
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase">Telepon</div>
                    <div className="text-sm font-medium text-slate-800 mt-0.5">{kontak.telepon}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <Clock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: tema.primaryColor }} />
                  <div>
                    <div className="text-xs font-bold text-slate-500 uppercase">Jam Layanan</div>
                    <div className="text-sm font-medium text-slate-800 mt-0.5">
                      {kontak.jamOperasional}
                    </div>
                  </div>
                </div>
              </div>

              {kontak.whatsapp && (
                <a
                  href={`https://wa.me/${kontak.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Daftar via WhatsApp</span>
                </a>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white rounded-3xl p-7 sm:p-9 edua-card-shadow border border-slate-100">
                <h3 className="text-xl font-extrabold text-slate-900 mb-1.5">
                  Formulir Daftar / Tanya Program
                </h3>
                <p className="text-sm text-slate-500 mb-6">
                  Isi data singkat berikut, tim EduA Indonesia akan segera menghubungi Anda.
                </p>

                {formFeedback && (
                  <div
                    className={`mb-5 p-3.5 rounded-xl text-sm font-medium border ${
                      formFeedback.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {formFeedback.text}
                  </div>
                )}

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Nama Siswa / Orang Tua *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.nama}
                        onChange={(e) => setForm({ ...form, nama: e.target.value })}
                        placeholder="Nama lengkap"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="nama@email.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        No. WhatsApp / Telepon
                      </label>
                      <input
                        type="text"
                        value={form.telepon}
                        onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                        placeholder="0812xxxx"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Jenjang / Program
                      </label>
                      <input
                        type="text"
                        value={form.subjek}
                        onChange={(e) => setForm({ ...form, subjek: e.target.value })}
                        placeholder="SD / SMP / SMA / Mahasiswa / Umum"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Pesan / Kebutuhan Belajar *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={form.pesan}
                      onChange={(e) => setForm({ ...form, pesan: e.target.value })}
                      placeholder="Contoh: Butuh tutor privat Matematika SMA seminggu 2x tatap muka / online..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-sm font-semibold edua-btn-primary disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Mengirim...' : 'Kirim Pendaftaran'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-100">
            <div className="md:col-span-5">
              <EduALogo logoUrl={umum.logoUrl} size="md" brandName={umum.namaBrand} />
              <p className="text-sm text-slate-500 mt-4 max-w-sm leading-relaxed">
                {footer.deskripsi}
              </p>
              <div className="flex items-center gap-3 mt-5">
                {kontak.instagram && (
                  <a
                    href={kontak.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                )}
                {kontak.facebook && (
                  <a
                    href={kontak.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                    aria-label="Facebook"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                {kontak.youtube && (
                  <a
                    href={kontak.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                    aria-label="YouTube"
                  >
                    <Youtube className="w-4 h-4" />
                  </a>
                )}
                {kontak.linkedin && (
                  <a
                    href={kontak.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-sm font-bold text-slate-900 mb-3">Navigasi</h4>
              <ul className="space-y-2 text-sm text-slate-500">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="hover:text-slate-900 transition-colors">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="text-sm font-bold text-slate-900 mb-3">Portal Siswa & Orang Tua</h4>
              <p className="text-sm text-slate-500 mb-4">
                Pantau perkembangan belajar, laporan tutor, kehadiran, dan pembayaran bimbel langsung dari akun siswa Anda.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                  style={{ color: tema.primaryDark }}
                >
                  <span>Masuk Akun</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/daftar"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                  style={{ color: tema.accentColor }}
                >
                  <span>Daftar Siswa</span>
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <span>{footer.copyright}</span>
            <span>{umum.tagline}</span>
          </div>
        </div>
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${tema.primaryDark} 0%, ${tema.btnEnd} 65%, ${tema.accentColor} 100%)`,
          }}
        />
      </footer>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl"
            >
              <div className="relative bg-slate-900">
                <img
                  src={selectedPhoto.url_gambar}
                  alt={selectedPhoto.judul}
                  className="w-full max-h-[70vh] object-contain"
                />
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5">
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: tema.accentColor }}
                >
                  {selectedPhoto.kategori}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">{selectedPhoto.judul}</h3>
                {selectedPhoto.deskripsi && (
                  <p className="text-sm text-slate-600 mt-1">{selectedPhoto.deskripsi}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LandingPage;
