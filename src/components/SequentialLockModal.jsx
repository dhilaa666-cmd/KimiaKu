import React from 'react'
import {
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  BookOpen,
  Sparkles,
  HelpCircle,
  X,
  ClipboardCheck,
  Flame,
  Atom,
  Layers
} from 'lucide-react'

export default function SequentialLockModal({
  isOpen,
  onClose,
  targetStep, // { id: 'modul-1' | 'modul-2' | 'modul-3' | 'kuis', title: string, requiredStepName: string, requiredStepAction: () => void }
  progression, // { diagnostikDone, modul1Done, modul2Done, modul3Done, evaluasiDone }
  onUnlockDemo
}) {
  if (!isOpen) return null

  const stepsList = [
    {
      id: 'diagnostik',
      number: 1,
      title: 'Kuis Diagnostik',
      desc: '5 Soal Kesiapan Awal & Miskonsepsi',
      isDone: progression.diagnostikDone,
      icon: ClipboardCheck
    },
    {
      id: 'faktor-laju',
      number: 2,
      title: 'Modul POE 1: Faktor Laju Reaksi',
      desc: 'Pengaruh Suhu, Luas Permukaan, Konsentrasi & Katalis',
      isDone: progression.modul1Done,
      icon: Flame
    },
    {
      id: 'teori-tumbukan',
      number: 3,
      title: 'Modul POE 2: Teori Tumbukan',
      desc: 'Orientasi Efektif & Energi Aktivasi (Eₐ)',
      isDone: progression.modul2Done,
      icon: Atom
    },
    {
      id: 'makroskopis-fenomena',
      number: 4,
      title: 'Modul POE 3: Fenomena Makroskopis',
      desc: 'Eksperimen Produksi Gas, Massa & Pembuktian Nyata',
      isDone: progression.modul3Done,
      icon: Layers
    },
    {
      id: 'kuis',
      number: 5,
      title: 'Kuis Evaluasi Akhir',
      desc: '10 Soal Evaluasi Pemahaman Menyeluruh',
      isDone: progression.evaluasiDone,
      icon: HelpCircle
    }
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative overflow-hidden">
        {/* Dekorasi Aksen Atas */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-rose-500 to-teal-500" />

        {/* Tombol Tutup */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          title="Tutup dialog"
        >
          <X size={18} />
        </button>

        {/* Header Modal */}
        <div className="flex items-start gap-4 mb-5 pt-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 shadow-inner">
            <Lock size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded">
                Tahapan Terkunci
              </span>
              <span className="text-xs text-gray-400">Penguncian Berantai (Sequential)</span>
            </div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              {targetStep?.title ? `${targetStep.title} Belum Terbuka` : 'Langkah Belum Terbuka'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
              KimiaKu menerapkan alur belajar berurutan. Anda perlu menyelesaikan <strong>{targetStep?.requiredStepName || 'langkah sebelumnya'}</strong> terlebih dahulu untuk membuka tahapan ini.
            </p>
          </div>
        </div>

        {/* Daftar Roadmap Mini Status */}
        <div className="space-y-2 mb-6 bg-gray-50/80 rounded-2xl p-3 sm:p-4 border border-gray-200/80">
          <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider px-1 mb-2">
            Status Alur Pembelajaran Anda:
          </div>
          {stepsList.map((step) => {
            const IconComp = step.icon
            return (
              <div
                key={step.id}
                className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border text-xs transition-all ${
                  step.isDone
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : 'bg-white border-gray-200/70 text-gray-600'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-5 h-5 rounded-md flex items-center justify-center font-bold text-[10px] ${
                    step.isDone ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {step.number}
                  </span>
                  <span className="font-semibold">{step.title}</span>
                </div>

                <div className="shrink-0">
                  {step.isDone ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600 text-[11px]">
                      <CheckCircle2 size={13} />
                      Selesai
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-gray-400 text-[11px]">
                      <Lock size={12} />
                      Terkunci
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer Aksi */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100">
          {onUnlockDemo && (
            <button
              type="button"
              onClick={onUnlockDemo}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-3.5 py-2 rounded-xl transition-all"
              title="Buka seluruh kunci untuk keperluan demo/presentasi penguji"
            >
              <Unlock size={13} />
              <span>Buka Semua Kunci (Mode Preview/Demo)</span>
            </button>
          )}

          <div className="w-full sm:w-auto flex items-center gap-2 justify-end">
            {targetStep?.requiredStepAction && (
              <button
                type="button"
                onClick={() => {
                  onClose()
                  targetStep.requiredStepAction()
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-4 py-2 rounded-xl shadow-md transition-all"
              >
                <span>Buka {targetStep.requiredStepName}</span>
                <ArrowRight size={13} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
