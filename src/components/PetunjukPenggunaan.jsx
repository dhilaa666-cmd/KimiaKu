import React, { useState } from 'react'
import {
  Compass,
  ClipboardCheck,
  Layers,
  HelpCircle,
  Bookmark,
  GraduationCap,
  ChevronDown,
  ChevronRight
} from 'lucide-react'

const SIDEBAR_GUIDE_ITEMS = [
  {
    nomor: 1,
    judul: 'Kuis Diagnostik',
    deskripsi: '5 soal awal konsep dasar Laju Reaksi.',
    icon: ClipboardCheck,
    tone: 'coral',
    targetView: 'diagnostik'
  },
  {
    nomor: 2,
    judul: 'Modul POE',
    deskripsi: 'Pelajari materi & simulasi Predict-Observe-Explain.',
    icon: Layers,
    tone: 'teal',
    targetView: 'modul'
  },
  {
    nomor: 3,
    judul: 'Kuis Evaluasi',
    deskripsi: 'Latihan soal bertahap & pembahasannya.',
    icon: HelpCircle,
    tone: 'indigo',
    targetView: 'kuis'
  },
  {
    nomor: 4,
    judul: 'Referensi & Pustaka',
    deskripsi: 'Sumber resmi Kemendikdasmen & literatur.',
    icon: Bookmark,
    tone: 'amber',
    targetView: 'referensi'
  },
  {
    nomor: 5,
    judul: 'Panel Guru',
    deskripsi: 'Pantau perkembangan belajar siswa.',
    icon: GraduationCap,
    tone: 'purple',
    targetView: 'guru',
    teacherOnly: true
  }
]

export default function PetunjukPenggunaan({ onNavigate, isTeacher = false }) {
  const [isOpen, setIsOpen] = useState(false)

  const visibleItems = SIDEBAR_GUIDE_ITEMS.filter(
    (item) => !item.teacherOnly || isTeacher
  )

  return (
    <section className="sidebar-petunjuk-card" aria-label="Petunjuk Penggunaan">
      <button
        type="button"
        className="sidebar-petunjuk-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <div className="sidebar-petunjuk-title-wrap">
          <Compass size={15} className="text-teal" />
          <strong>Petunjuk Penggunaan</strong>
        </div>
        <span className="sidebar-petunjuk-action">
          <span>{isOpen ? 'Tutup' : 'Lihat Detail'}</span>
          <ChevronDown
            size={14}
            className={`sidebar-petunjuk-chevron ${isOpen ? 'is-open' : ''}`}
          />
        </span>
      </button>

      {!isOpen && (
        <p className="sidebar-petunjuk-hint">
          Klik <strong>Lihat Detail</strong> untuk panduan alur belajar cepat.
        </p>
      )}

      {isOpen && (
        <ol className="sidebar-petunjuk-list">
          {visibleItems.map((item) => {
            const IconComponent = item.icon
            return (
              <li key={item.nomor}>
                <button
                  type="button"
                  className="sidebar-petunjuk-item"
                  onClick={() => onNavigate && onNavigate(item.targetView)}
                  title={`Buka ${item.judul}`}
                >
                  <span className={`sidebar-petunjuk-num tone-${item.tone}`}>
                    {item.nomor}
                  </span>
                  <div className="sidebar-petunjuk-item-text">
                    <span className="sidebar-petunjuk-item-title">
                      <IconComponent size={12} />
                      <span>{item.judul}</span>
                    </span>
                    <small className="sidebar-petunjuk-item-desc">
                      {item.deskripsi}
                    </small>
                  </div>
                  <ChevronRight size={13} className="sidebar-petunjuk-arrow" />
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
