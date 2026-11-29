import React, { useState } from 'react'
import {
  Compass,
  ClipboardCheck,
  Layers,
  HelpCircle,
  Bookmark,
  GraduationCap,
  ChevronDown,
  ChevronRight,
  Sparkles
} from 'lucide-react'

const SIDEBAR_GUIDE_ITEMS = [
  {
    nomor: 1,
    judul: 'Kuis Diagnostik',
    deskripsi: '5 soal awal ukur konsep dasar.',
    icon: ClipboardCheck,
    tone: 'coral',
    targetView: 'diagnostik'
  },
  {
    nomor: 2,
    judul: 'Modul POE',
    deskripsi: 'Materi & simulasi partikel interaktif.',
    icon: Layers,
    tone: 'teal',
    targetView: 'modul'
  },
  {
    nomor: 3,
    judul: 'Kuis Evaluasi',
    deskripsi: '10 soal evaluasi & pembahasan.',
    icon: HelpCircle,
    tone: 'indigo',
    targetView: 'kuis'
  },
  {
    nomor: 4,
    judul: 'Referensi & Pustaka',
    deskripsi: 'Buku resmi Kemendikdasmen.',
    icon: Bookmark,
    tone: 'amber',
    targetView: 'referensi'
  },
  {
    nomor: 5,
    judul: 'Panel Guru',
    deskripsi: 'Pantau hasil belajar siswa.',
    icon: GraduationCap,
    tone: 'purple',
    targetView: 'guru',
    teacherOnly: true
  }
]

export default function PetunjukPenggunaan({ onNavigate, isTeacher = false, onOpenTour }) {
  const [isOpen, setIsOpen] = useState(false)

  const visibleItems = SIDEBAR_GUIDE_ITEMS.filter(
    (item) => !item.teacherOnly || isTeacher
  )

  return (
    <section className="sidebar-petunjuk-card" aria-label="Petunjuk Penggunaan">
      <div className="sidebar-petunjuk-head">
        <div className="sidebar-petunjuk-title-wrap">
          <Compass size={15} className="text-teal" />
          <strong>Petunjuk Penggunaan</strong>
        </div>

        <button
          type="button"
          className="sidebar-petunjuk-action-btn"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
        >
          <span>{isOpen ? 'Tutup' : 'Alur'}</span>
          <ChevronDown
            size={13}
            className={`sidebar-petunjuk-chevron ${isOpen ? 'is-open' : ''}`}
          />
        </button>
      </div>

      <p className="sidebar-petunjuk-hint">
        Pelajari alur fitur KimiaKu dari Kuis Diagnostik hingga Evaluasi Akhir.
      </p>

      {onOpenTour && (
        <button
          type="button"
          className="sidebar-petunjuk-tour-btn"
          onClick={onOpenTour}
        >
          <Sparkles size={13} />
          <span>Mulai Tur Panduan</span>
        </button>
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
