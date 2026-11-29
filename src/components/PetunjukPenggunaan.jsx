import React from 'react'
import {
  Compass,
  ClipboardCheck,
  Layers,
  HelpCircle,
  Bookmark,
  GraduationCap,
  ChevronRight
} from 'lucide-react'

const PANDUAN_LANGKAH = [
  {
    nomor: 1,
    judul: 'Kuis Diagnostik',
    deskripsi:
      'Kerjakan 5 soal awal untuk mengukur pemahaman konsep dasar Laju Reaksi.',
    icon: ClipboardCheck,
    tone: 'coral',
    targetView: 'diagnostik'
  },
  {
    nomor: 2,
    judul: 'Materi & Eksplorasi (POE)',
    deskripsi:
      'Pelajari konsep laju reaksi dan lakukan simulasi interaktif (Predict-Observe-Explain).',
    icon: Layers,
    tone: 'teal',
    targetView: 'modul'
  },
  {
    nomor: 3,
    judul: 'Soal Evaluasi',
    deskripsi:
      'Uji pemahaman akhir melalui latihan soal bertahap dan lihat pembahasannya.',
    icon: HelpCircle,
    tone: 'indigo',
    targetView: 'kuis'
  },
  {
    nomor: 4,
    judul: 'Referensi & Pustaka',
    deskripsi:
      'Akses sumber buku resmi Kemendikdasmen dan literatur pendukung.',
    icon: Bookmark,
    tone: 'amber',
    targetView: 'referensi'
  },
  {
    nomor: 5,
    judul: 'Panel Guru',
    deskripsi:
      'Fitur khusus pendidik untuk memantau perkembangan belajar siswa.',
    icon: GraduationCap,
    tone: 'purple',
    targetView: 'guru',
    teacherOnly: true
  }
]

export default function PetunjukPenggunaan({ onNavigate, isTeacher = false }) {
  return (
    <section className="petunjuk-card" aria-labelledby="petunjuk-heading">
      <div className="petunjuk-card-header">
        <div className="petunjuk-badge">
          <Compass size={14} />
          <span>Alur Belajar KimiaKu</span>
        </div>
        <h2 id="petunjuk-heading" className="petunjuk-title">
          Petunjuk Penggunaan
        </h2>
        <p className="petunjuk-subtitle">
          Ikuti langkah berurutan berikut untuk memaksimalkan pemahaman materi Laju Reaksi Fase F:
        </p>
      </div>

      <ol className="petunjuk-steps-list">
        {PANDUAN_LANGKAH.map((step) => {
          const IconComponent = step.icon
          const canNavigate = Boolean(onNavigate && (!step.teacherOnly || isTeacher))

          return (
            <li key={step.nomor} className="petunjuk-step-item">
              <div className={`petunjuk-step-num tone-${step.tone}`} aria-hidden="true">
                {step.nomor}
              </div>

              <div className="petunjuk-step-body">
                <div className="petunjuk-step-title-row">
                  <span className={`petunjuk-step-icon tone-${step.tone}`}>
                    <IconComponent size={15} />
                  </span>
                  <h3 className="petunjuk-step-title">{step.judul}</h3>
                </div>
                <p className="petunjuk-step-desc">{step.deskripsi}</p>

                {canNavigate && (
                  <button
                    type="button"
                    className="petunjuk-step-link"
                    onClick={() => onNavigate(step.targetView)}
                  >
                    <span>Buka {step.judul}</span>
                    <ChevronRight size={13} />
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
