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
  X
} from 'lucide-react'

export default function LockedEvaluasiModal({
  isOpen,
  onClose,
  hasCompletedDiagnostik = false,
  hasAccessedPoe = false,
  onGoToDiagnostik,
  onGoToPoe,
  onUnlockDemo
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 relative overflow-hidden">
        {/* Dekorasi Aksen */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-500 via-rose-500 to-orange-400" />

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
                Akses Terkunci
              </span>
              <span className="text-xs text-gray-400">Alur Pembelajaran Berurutan</span>
            </div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              Kuis Evaluasi Belum Terbuka
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">
              Untuk mengukur pemahaman secara optimal, selesaikan 2 prasyarat alur belajar KimiaKu di bawah ini terlebih dahulu:
            </p>
          </div>
        </div>

        {/* Daftar Ceklis Prasyarat */}
        <div className="space-y-3 mb-6 bg-gray-50/80 rounded-2xl p-4 border border-gray-200/80">
          {/* Syarat 1: Kuis Diagnostik */}
          <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white border border-gray-200/70 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {hasCompletedDiagnostik ? (
                  <CheckCircle2 size={19} className="text-emerald-500" />
                ) : (
                  <XCircle size={19} className="text-rose-400" />
                )}
              </div>
              <div>
                <strong className="text-xs sm:text-sm font-bold text-gray-900 block">
                  Syarat 1: Kerjakan Kuis Diagnostik
                </strong>
                <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
                  Submit 5 soal diagnostik awal untuk mengukur pemahaman konsep dasar dan miskonsepsi.
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center">
              {hasCompletedDiagnostik ? (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                  Selesai ✓
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    if (onGoToDiagnostik) onGoToDiagnostik()
                  }}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                >
                  <span>Kerjakan</span>
                  <ArrowRight size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Syarat 2: Modul POE */}
          <div className="flex items-start justify-between gap-3 p-3 rounded-xl bg-white border border-gray-200/70 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {hasAccessedPoe ? (
                  <CheckCircle2 size={19} className="text-emerald-500" />
                ) : (
                  <XCircle size={19} className="text-rose-400" />
                )}
              </div>
              <div>
                <strong className="text-xs sm:text-sm font-bold text-gray-900 block">
                  Syarat 2: Eksplorasi Modul POE
                </strong>
                <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
                  Buka dan pelajari halaman materi atau simulasi kinetika kimia berbasis Predict-Observe-Explain.
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center">
              {hasAccessedPoe ? (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                  Selesai ✓
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    if (onGoToPoe) onGoToPoe()
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                >
                  <span>Buka Modul</span>
                  <ArrowRight size={12} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer Aksi: Batal / Mode Demo */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={onUnlockDemo}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-3.5 py-2 rounded-xl transition-all"
            title="Buka akses kuis evaluasi untuk keperluan presentasi, demo dosen, atau penguji"
          >
            <Unlock size={13} />
            <span>Lewati Prasyarat (Mode Demo)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}
