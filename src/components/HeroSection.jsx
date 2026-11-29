import React from 'react'
import {
  ArrowRight,
  Sparkles,
  Atom,
  Flame,
  Activity,
  CheckCircle2,
  Lock,
  Layers,
  ClipboardCheck,
  HelpCircle,
  Play
} from 'lucide-react'

export default function HeroSection({
  progression = {
    diagnostikDone: false,
    modul1Done: false,
    modul2Done: false,
    modul3Done: false,
    evaluasiDone: false
  },
  onOpenStep, // (stepId: 'diagnostik' | 'faktor-laju' | 'teori-tumbukan' | 'makroskopis-fenomena' | 'kuis') => void
  currentUser,
  isGuest
}) {
  const displayName =
    currentUser?.displayName ||
    currentUser?.email?.split('@')[0] ||
    (isGuest ? 'Siswa Tamu' : 'Siswa')

  // Tentukan langkah aktif berikutnya untuk Primary CTA
  let nextStep = {
    id: 'diagnostik',
    label: 'Mulai Langkah 1: Kuis Diagnostik',
    sublabel: 'Ukur pemahaman awal & miskonsepsi (5 Soal)',
    badge: 'Langkah 1 dari 5'
  }

  if (!progression.diagnostikDone) {
    nextStep = {
      id: 'diagnostik',
      label: 'Mulai Langkah 1: Kuis Diagnostik',
      sublabel: 'Uji pemahaman dasar & deteksi miskonsepsi (5 Soal)',
      badge: 'Langkah 1 dari 5'
    }
  } else if (!progression.modul1Done) {
    nextStep = {
      id: 'faktor-laju',
      label: 'Lanjut ke Modul POE 1: Faktor Laju',
      sublabel: 'Pengaruh Suhu, Luas Permukaan, Konsentrasi & Katalis',
      badge: 'Langkah 2 dari 5'
    }
  } else if (!progression.modul2Done) {
    nextStep = {
      id: 'teori-tumbukan',
      label: 'Lanjut ke Modul POE 2: Teori Tumbukan',
      sublabel: 'Orientasi Tumbukan & Energi Aktivasi (Eₐ)',
      badge: 'Langkah 3 dari 5'
    }
  } else if (!progression.modul3Done) {
    nextStep = {
      id: 'makroskopis-fenomena',
      label: 'Lanjut ke Modul POE 3: Fenomena Makroskopis',
      sublabel: 'Eksperimen Produksi Gas & Perubahan Massa Nyata',
      badge: 'Langkah 4 dari 5'
    }
  } else if (!progression.evaluasiDone) {
    nextStep = {
      id: 'kuis',
      label: 'Lanjut ke Langkah 5: Kuis Evaluasi',
      sublabel: 'Uji kompetensi kinetika kimia menyeluruh (10 Soal)',
      badge: 'Langkah 5 dari 5'
    }
  } else {
    nextStep = {
      id: 'diagnostik',
      label: 'Semua Tahapan Tuntas! Tinjau Hasil Belajar',
      sublabel: 'Buka kembali materi POE atau ulangi kuis evaluasi',
      badge: 'Alur Belajar Selesai ✓'
    }
  }

  // 5 Tahapan Roadmap Berurutan
  const roadmapSteps = [
    {
      id: 'diagnostik',
      number: '01',
      title: 'Kuis Diagnostik',
      subtitle: '5 Soal Kesiapan Awal',
      description: 'Mendeteksi pemahaman konsep dasar dan miskonsepsi teori tumbukan.',
      icon: ClipboardCheck,
      color: 'teal',
      isUnlocked: true, // Selalu terbuka
      isCompleted: progression.diagnostikDone,
      isActive: !progression.diagnostikDone
    },
    {
      id: 'faktor-laju',
      number: '02',
      title: 'Modul POE 1',
      subtitle: 'Faktor-Faktor Laju',
      description: 'Pengaruh konsentrasi, luas permukaan, suhu, dan katalis.',
      icon: Flame,
      color: 'emerald',
      isUnlocked: progression.diagnostikDone,
      isCompleted: progression.modul1Done,
      isActive: progression.diagnostikDone && !progression.modul1Done,
      lockRequirement: 'Selesaikan Kuis Diagnostik terlebih dahulu'
    },
    {
      id: 'teori-tumbukan',
      number: '03',
      title: 'Modul POE 2',
      subtitle: 'Teori Tumbukan',
      description: 'Syarat tumbukan efektif, orientasi molekul, dan energi aktivasi (Eₐ).',
      icon: Atom,
      color: 'amber',
      isUnlocked: progression.modul1Done,
      isCompleted: progression.modul2Done,
      isActive: progression.modul1Done && !progression.modul2Done,
      lockRequirement: 'Selesaikan Modul POE 1 terlebih dahulu'
    },
    {
      id: 'makroskopis-fenomena',
      number: '04',
      title: 'Modul POE 3',
      subtitle: 'Makroskopis & Fenomena',
      description: 'Observasi pembentukan gas CO₂, perubahan massa, dan reaksi nyata.',
      icon: Layers,
      color: 'indigo',
      isUnlocked: progression.modul2Done,
      isCompleted: progression.modul3Done,
      isActive: progression.modul2Done && !progression.modul3Done,
      lockRequirement: 'Selesaikan Modul POE 2 terlebih dahulu'
    },
    {
      id: 'kuis',
      number: '05',
      title: 'Kuis Evaluasi',
      subtitle: '10 Soal Evaluasi Akhir',
      description: 'Ukur ketuntasan materi kinetika kimia lengkap dengan kunci & pembahasan.',
      icon: HelpCircle,
      color: 'coral',
      isUnlocked: progression.modul3Done,
      isCompleted: progression.evaluasiDone,
      isActive: progression.modul3Done && !progression.evaluasiDone,
      lockRequirement: 'Selesaikan seluruh Modul POE 1, 2, dan 3 terlebih dahulu'
    }
  ]

  return (
    <section className="hero-section">
      {/* 1. BAGIAN UTAMA HERO (Sapaan Personal Ringkas & Dynamic Primary CTA) */}
      <div className="hero-grid">
        {/* Kolom Kiri: Teks & Dynamic Primary CTA */}
        <div className="hero-content">
          <div className="hero-greeting-pill">
            <span className="greeting-wave">👋</span>
            <span className="greeting-name">Halo, <strong>{displayName}</strong>!</span>
            <span className="greeting-dot">•</span>
            <span className="greeting-sub">Fase F Kelas XI SMA</span>
          </div>

          <h1 className="hero-title">
            Kuasai <span className="highlight-text">Laju Reaksi</span> Lewat Sintaks POE & Visualisasi Partikulat.
          </h1>

          <p className="hero-description">
            Pahami bagaimana suhu, konsentrasi, luas permukaan, dan katalis mengendalikan laju reaksi secara mikroskopis
            dan makroskopis. Pelajari konsep secara mendalam dengan metode saintifik{' '}
            <strong>Predict – Observe – Explain (POE)</strong>.
          </p>

          {/* Dynamic Single Primary CTA (Tidak bertumpuk banyak tombol) */}
          <div className="hero-dynamic-cta-box">
            <button
              type="button"
              className="btn-primary-dynamic-cta"
              onClick={() => onOpenStep(nextStep.id)}
              id="btn-hero-primary-action"
            >
              <div className="btn-cta-icon-wrap">
                <Play size={20} className="fill-current" />
              </div>
              <div className="btn-cta-text-wrap">
                <span className="btn-cta-badge">{nextStep.badge}</span>
                <strong className="btn-cta-label">{nextStep.label}</strong>
                <small className="btn-cta-sub">{nextStep.sublabel}</small>
              </div>
              <ArrowRight size={20} className="btn-cta-arrow" />
            </button>
          </div>

          {/* 3 Karakteristik Utama KimiaKu */}
          <div className="hero-highlights">
            <div className="highlight-item">
              <div className="highlight-icon-wrap emerald">
                <Atom size={18} />
              </div>
              <div className="highlight-text-wrap">
                <strong>Sintaks POE</strong>
                <small>Predict, Observe, Explain</small>
              </div>
            </div>

            <div className="highlight-item">
              <div className="highlight-icon-wrap amber">
                <Activity size={18} />
              </div>
              <div className="highlight-text-wrap">
                <strong>Teori Tumbukan</strong>
                <small>
                  Energi Aktivasi (E<sub>a</sub>) & Orientasi
                </small>
              </div>
            </div>

            <div className="highlight-item">
              <div className="highlight-icon-wrap indigo">
                <Flame size={18} />
              </div>
              <div className="highlight-text-wrap">
                <strong>Bukti Makroskopis</strong>
                <small>Gelembung CO₂, suhu & massa</small>
              </div>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Visualisasi Partikel & Molekuler Dinamis */}
        <div className="hero-visual-card">
          <div className="atom-visual-container">
            {/* Cincin Dinamika Partikel & Laju */}
            <div className="orbital-ring orbital-1">
              <div className="electron electron-1"></div>
            </div>
            <div className="orbital-ring orbital-2">
              <div className="electron electron-2"></div>
            </div>
            <div className="orbital-ring orbital-3">
              <div className="electron electron-3"></div>
            </div>

            {/* Inti Molekuler Interaktif */}
            <div className="nucleus-core">
              <Atom size={44} className="nucleus-icon" />
              <div className="nucleus-glow"></div>
            </div>

            {/* Floating Formula Badges */}
            <div className="floating-formula formula-1">
              <span className="dot-indicator green"></span>
              <span>v = k [A]<sup>m</sup> [B]<sup>n</sup></span>
            </div>

            <div className="floating-formula formula-2">
              <span className="dot-indicator blue"></span>
              <span>E<sub>k</sub> ≥ E<sub>a</sub></span>
            </div>

            <div className="floating-formula formula-3">
              <span className="dot-indicator orange"></span>
              <span>ΔT = +10°C → v × 2</span>
            </div>
          </div>

          <div className="visual-caption">
            <span className="caption-tag">Representasi Partikulat 2D</span>
            <p>Visualisasi tumbukan efektif antarpartikel reaktan sesuai Teori Maxwell-Boltzmann.</p>
          </div>
        </div>
      </div>

      {/* 2. PETA PERJALANAN BELAJAR (LEARNING ROADMAP) 5 TAHAPAN BERURUTAN */}
      <div className="learning-roadmap-section" id="roadmap-belajar">
        <div className="roadmap-header">
          <div className="roadmap-title-row">
            <div className="roadmap-icon-badge">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="roadmap-title">Peta Perjalanan Belajar (Learning Roadmap)</h2>
              <p className="roadmap-subtitle">
                Ikuti alur belajar berurutan berikut untuk menguasai kinetika kimia dari konsep dasar hingga evaluasi tuntas.
              </p>
            </div>
          </div>
        </div>

        <div className="roadmap-cards-grid">
          {roadmapSteps.map((step, idx) => {
            const IconComp = step.icon

            let statusClass = 'is-locked'
            let statusText = 'Terkunci'
            if (step.isCompleted) {
              statusClass = 'is-completed'
              statusText = 'Selesai ✓'
            } else if (step.isActive) {
              statusClass = 'is-active'
              statusText = 'Sedang Aktif'
            } else if (step.isUnlocked) {
              statusClass = 'is-ready'
              statusText = 'Siap Dikerjakan'
            }

            return (
              <div
                key={step.id}
                className={`roadmap-card ${statusClass}`}
                onClick={() => onOpenStep(step.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onOpenStep(step.id)
                  }
                }}
              >
                {/* Header Kartu: Nomor & Status Badge */}
                <div className="roadmap-card-header">
                  <span className="roadmap-step-num">{step.number}</span>
                  <div className={`roadmap-status-pill ${statusClass}`}>
                    {step.isCompleted ? (
                      <>
                        <CheckCircle2 size={13} />
                        <span>{statusText}</span>
                      </>
                    ) : step.isUnlocked ? (
                      <>
                        <span className="status-live-dot" />
                        <span>{statusText}</span>
                      </>
                    ) : (
                      <>
                        <Lock size={12} />
                        <span>{statusText}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Ikon & Judul Tahapan */}
                <div className="roadmap-card-body">
                  <div className={`roadmap-icon-wrap ${step.color}`}>
                    <IconComp size={22} />
                  </div>
                  <h3 className="roadmap-card-title">{step.title}</h3>
                  <strong className="roadmap-card-subtitle">{step.subtitle}</strong>
                  <p className="roadmap-card-desc">{step.description}</p>
                </div>

                {/* Footer Kartu: Keterangan / Tombol Aksi */}
                <div className="roadmap-card-footer">
                  {step.isCompleted ? (
                    <span className="roadmap-link-done">
                      <span>Buka Ulang</span>
                      <ArrowRight size={13} />
                    </span>
                  ) : step.isUnlocked ? (
                    <span className="roadmap-link-active">
                      <span>Mulai Tahap Ini</span>
                      <ArrowRight size={14} />
                    </span>
                  ) : (
                    <span className="roadmap-lock-note">
                      <Lock size={11} />
                      <span>{step.lockRequirement}</span>
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
