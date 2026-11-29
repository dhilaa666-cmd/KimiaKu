import React, { useState, useEffect } from 'react'
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Send,
  Award,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Lightbulb,
  Check,
  BookOpen
} from 'lucide-react'
import confetti from 'canvas-confetti'
import { kuisDiagnostik5Soal } from '../data/kuisDiagnostikData'
import { resolveAccountKey } from '../utils/storage'

export default function KuisDiagnostik({
  onBack,
  onCompleteScore,
  onNavigateModul,
  currentUser = null,
  isGuest = false
}) {
  const soalList = kuisDiagnostik5Soal || []
  const accountKey = resolveAccountKey(currentUser?.uid)
  const storageKey = `kimiaku-diagnostik-data-${accountKey}`

  // State awal dari localStorage per akun
  const [answers, setAnswers] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        return parsed?.answers || {}
      }
    } catch (e) {
      console.warn(e)
    }
    return {}
  })

  const [isSubmitted, setIsSubmitted] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        return Boolean(parsed?.isSubmitted)
      }
    } catch (e) {
      console.warn(e)
    }
    return false
  })

  const [score, setScore] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        return typeof parsed?.score === 'number' ? parsed.score : null
      }
    } catch (e) {
      console.warn(e)
    }
    return null
  })

  const [validationWarning, setValidationWarning] = useState(null)
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  // Sinkronisasi saat akun berubah (UID aktif)
  useEffect(() => {
    const accKey = resolveAccountKey(currentUser?.uid)
    const key = `kimiaku-diagnostik-data-${accKey}`
    try {
      const saved = localStorage.getItem(key)
      if (saved) {
        const parsed = JSON.parse(saved)
        setAnswers(parsed?.answers || {})
        setIsSubmitted(Boolean(parsed?.isSubmitted))
        setScore(typeof parsed?.score === 'number' ? parsed.score : null)
      } else {
        setAnswers({})
        setIsSubmitted(false)
        setScore(null)
      }
    } catch (e) {
      console.warn(e)
    }
    setValidationWarning(null)
  }, [currentUser?.uid, isGuest])

  // Menghitung jumlah soal yang sudah diisi
  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] !== undefined && answers[k] !== null && answers[k] !== ''
  ).length
  const isAllAnswered = answeredCount === soalList.length

  const handleSelectOption = (soalId, optKey) => {
    if (isSubmitted) return
    const updated = {
      ...answers,
      [soalId]: optKey
    }
    setAnswers(updated)
    setValidationWarning(null)

    // Simpan draf
    try {
      const accKey = resolveAccountKey(currentUser?.uid)
      const key = `kimiaku-diagnostik-data-${accKey}`
      localStorage.setItem(
        key,
        JSON.stringify({
          answers: updated,
          isSubmitted: false,
          score: null,
          updatedAt: new Date().toISOString()
        })
      )
    } catch (e) {
      console.warn(e)
    }
  }

  const handleAttemptSubmit = () => {
    if (!isAllAnswered) {
      const missing = soalList.length - answeredCount
      setValidationWarning(
        `Anda belum menyelesaikan semua soal (${answeredCount}/${soalList.length} terisi). Masih ada ${missing} soal yang belum dijawab. Harap jawab seluruh soal terlebih dahulu.`
      )
      window.scrollTo({ top: 300, behavior: 'smooth' })
      return
    }
    setValidationWarning(null)
    setShowConfirmModal(true)
  }

  const handleConfirmSubmit = () => {
    setShowConfirmModal(false)

    // Hitung skor (5 soal, tiap soal 20 poin)
    let correctCount = 0
    soalList.forEach((s) => {
      const correctKey = s.kunci || s.jawabanBenar
      if (answers[s.id] === correctKey) {
        correctCount++
      }
    })
    const finalScore = Math.round((correctCount / soalList.length) * 100)

    setScore(finalScore)
    setIsSubmitted(true)

    // Simpan hasil ke localStorage
    try {
      const accKey = resolveAccountKey(currentUser?.uid)
      const key = `kimiaku-diagnostik-data-${accKey}`
      localStorage.setItem(
        key,
        JSON.stringify({
          answers,
          isSubmitted: true,
          score: finalScore,
          correctCount,
          totalQuestions: soalList.length,
          submittedAt: new Date().toISOString()
        })
      )
      // Simpan flag global bahwa diagnostik sudah selesai
      localStorage.setItem(`kimiaku-diagnostik-completed-${accKey}`, 'true')
    } catch (e) {
      console.warn(e)
    }

    if (onCompleteScore) {
      onCompleteScore(finalScore)
    }

    // Efek konfeti perayaan
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      })
    } catch {
      // Abaikan jika tidak tersedia
    }

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleResetQuiz = () => {
    if (window.confirm('Apakah Anda yakin ingin mengulang Kuis Diagnostik? Jawaban akan dikosongkan kembali.')) {
      setAnswers({})
      setIsSubmitted(false)
      setScore(null)
      setValidationWarning(null)

      try {
        const accKey = resolveAccountKey(currentUser?.uid)
        const key = `kimiaku-diagnostik-data-${accKey}`
        localStorage.removeItem(key)
      } catch (e) {
        console.warn(e)
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  // Menentukan kategori pemahaman awal siswa
  const getKategoriPemahaman = (val) => {
    if (val >= 80) {
      return {
        badge: 'Pemahaman Sangat Baik',
        color: '#059669',
        bgColor: '#ecfdf5',
        borderColor: '#a7f3d0',
        desc: 'Luar biasa! Konsep awal Anda mengenai teori tumbukan dan faktor-faktor laju reaksi sudah sangat matang. Silakan perdalam melalui simulasi sub-mikroskopis di Modul POE.'
      }
    }
    if (val >= 60) {
      return {
        badge: 'Pemahaman Cukup / Moderat',
        color: '#d97706',
        bgColor: '#fffbeb',
        borderColor: '#fde68a',
        desc: 'Bagus! Anda sudah memahami sebagian besar prinsip kinetika kimia. Namun perhatikan beberapa detail miskonsepsi (misalnya peran suhu vs konsentrasi terhadap kecepatan partikel) pada modul materi.'
      }
    }
    return {
      badge: 'Perlu Penguatan Konsep',
      color: '#e11d48',
      bgColor: '#fff1f2',
      borderColor: '#fecdd3',
      desc: 'Tidak masalah! Kuis diagnostik ini dirancang untuk mendeteksi kesiapan belajar Anda. Cermati pembahasan tiap nomor di bawah ini dan ikuti alur eksperimen di Modul POE.'
    }
  }

  return (
    <div className="kuis-diagnostik-container max-w-4xl mx-auto px-4 py-6">
      {/* Tombol Navigasi Atas */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-rose-600 transition-colors"
        >
          <ArrowLeft size={17} />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 font-bold border border-rose-200">
            Kuis Diagnostik Awal
          </span>
          <span className="text-xs text-gray-400">Fase F • Kelas XI</span>
        </div>
      </div>

      {/* Header Info */}
      <div className="bg-gradient-to-r from-rose-500/10 via-orange-500/5 to-transparent border border-rose-200/60 rounded-2xl p-6 mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-rose-500 to-orange-400 text-white flex items-center justify-center shrink-0 shadow-md">
            <Sparkles size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-100/70 px-2 py-0.5 rounded">
                Prasyarat Pembelajaran
              </span>
              <span className="text-xs text-gray-500">Tepat 5 Soal Konseptual</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight mb-2">
              Kuis Diagnostik: Kesiapan Belajar Laju Reaksi
            </h1>
            <p className="text-sm text-gray-600 leading-relaxed">
              Kuis ini mengidentifikasi pemahaman awal dan miskonsepsi umum mengenai teori tumbukan efektif, luas
              permukaan, konsentrasi, suhu, dan katalis sebelum Anda mempelajari Modul POE dan Kuis Evaluasi.
            </p>
          </div>
        </div>
      </div>

      {/* Tampilan Hasil Kuis Jika Sudah Submit */}
      {isSubmitted && typeof score === 'number' && (
        <div className="diagnostik-score-banner rounded-2xl p-6 mb-8 border transition-all" style={{
          backgroundColor: getKategoriPemahaman(score).bgColor,
          borderColor: getKategoriPemahaman(score).borderColor
        }}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl flex flex-col items-center justify-center text-white shadow-lg shrink-0" style={{
                backgroundColor: getKategoriPemahaman(score).color
              }}>
                <Award size={26} />
                <span className="text-2xl font-black">{score}</span>
                <span className="text-[10px] font-bold opacity-80">/100</span>
              </div>
              <div>
                <span className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-1 text-white shadow-sm" style={{
                  backgroundColor: getKategoriPemahaman(score).color
                }}>
                  {getKategoriPemahaman(score).badge}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  Hasil Kuis Diagnostik Anda
                </h3>
                <p className="text-sm text-gray-700 leading-snug">
                  {getKategoriPemahaman(score).desc}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 flex-wrap justify-end">
              <button
                type="button"
                onClick={handleResetQuiz}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 shadow-sm transition-all"
              >
                <RotateCcw size={14} />
                <span>Ulangi Kuis</span>
              </button>

              {onNavigateModul && (
                <button
                  type="button"
                  onClick={onNavigateModul}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-600/20 transition-all"
                >
                  <BookOpen size={14} />
                  <span>Lanjut ke Modul POE</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Peringatan Belum Selesai Mengisi */}
      {validationWarning && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 flex items-start gap-3 animate-shake">
          <AlertTriangle size={20} className="shrink-0 mt-0.5 text-rose-600" />
          <div className="text-sm">
            <strong className="font-bold block mb-0.5">Soal Belum Lengkap!</strong>
            <span>{validationWarning}</span>
          </div>
        </div>
      )}

      {/* Progress Bar Pengisian (Saat belum submit) */}
      {!isSubmitted && (
        <div className="mb-8 p-4 rounded-xl bg-white border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-gray-600 mb-2">
            <span>Status Pengisian Soal</span>
            <span>
              {answeredCount} dari {soalList.length} Soal Dijawab (
              {Math.round((answeredCount / soalList.length) * 100)}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{ width: `${(answeredCount / soalList.length) * 100}%` }}
            />
          </div>
          {!isAllAnswered && (
            <p className="text-[11px] text-amber-700 mt-2 font-medium flex items-center gap-1.5">
              <Lightbulb size={13} />
              <span>Seluruh 5 soal wajib dijawab sebelum tombol "Submit Kuis Diagnostik" dapat diproses.</span>
            </p>
          )}
        </div>
      )}

      {/* Daftar Soal */}
      <div className="space-y-6">
        {soalList.map((item, index) => {
          const userChoice = answers[item.id]
          const correctKey = item.kunci || item.jawabanBenar
          const isCorrect = userChoice === correctKey
          const isAnswered = Boolean(userChoice)

          // Konversi opsi jika berbentuk string array atau object array
          const renderedOptions = item.opsi.map((opt, optIdx) => {
            if (typeof opt === 'string') {
              const letter = String.fromCharCode(65 + optIdx)
              return { key: letter, text: opt }
            }
            return opt
          })

          return (
            <div
              key={item.id}
              className={`soal-card rounded-2xl border p-5 sm:p-6 transition-all ${
                isSubmitted
                  ? isCorrect
                    ? 'border-emerald-300 bg-emerald-50/20'
                    : 'border-rose-300 bg-rose-50/20'
                  : isAnswered
                  ? 'border-rose-200 bg-white shadow-sm'
                  : 'border-gray-200 bg-white'
              }`}
            >
              {/* Header Nomor & Topik */}
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-gray-900 text-white text-xs font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <span className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                    {item.topik}
                  </span>
                </div>

                {isSubmitted && (
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    {isCorrect ? (
                      <span className="text-emerald-700 bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 size={13} />
                        Benar (+20)
                      </span>
                    ) : (
                      <span className="text-rose-700 bg-rose-100 border border-rose-300 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <XCircle size={13} />
                        Salah (0)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Teks Pertanyaan */}
              <p className="text-gray-900 font-semibold text-sm sm:text-base leading-relaxed mb-4">
                {item.pertanyaan}
              </p>

              {/* Pilihan Ganda (A, B, C, D, E) */}
              <div className="space-y-2.5 mb-4">
                {renderedOptions.map((opt) => {
                  const isSelected = userChoice === opt.key
                  const isKunci = correctKey === opt.key

                  let optionClasses = 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  let badgeClasses = 'bg-gray-100 text-gray-700 border-gray-300'

                  if (!isSubmitted) {
                    if (isSelected) {
                      optionClasses = 'border-rose-500 bg-rose-50/70 shadow-sm ring-1 ring-rose-500'
                      badgeClasses = 'bg-rose-500 text-white border-rose-500'
                    }
                  } else {
                    // Tampilan sesudah submit (kunci & jawaban siswa)
                    if (isKunci) {
                      optionClasses = 'border-emerald-500 bg-emerald-50/80 ring-1 ring-emerald-500 font-medium'
                      badgeClasses = 'bg-emerald-600 text-white border-emerald-600'
                    } else if (isSelected && !isCorrect) {
                      optionClasses = 'border-rose-400 bg-rose-50/80 ring-1 ring-rose-400'
                      badgeClasses = 'bg-rose-500 text-white border-rose-500'
                    } else {
                      optionClasses = 'border-gray-200 opacity-60'
                    }
                  }

                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(item.id, opt.key)}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-all ${optionClasses} ${
                        isSubmitted ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md border flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${badgeClasses}`}
                      >
                        {opt.key}
                      </span>
                      <span className="text-xs sm:text-sm text-gray-800 leading-snug flex-1">
                        {opt.text}
                      </span>

                      {/* Ikon penanda pasca-submit */}
                      {isSubmitted && isKunci && (
                        <span className="text-emerald-700 text-xs font-bold flex items-center gap-1 shrink-0 bg-emerald-100 px-2 py-0.5 rounded">
                          <Check size={13} />
                          Kunci Benar
                        </span>
                      )}
                      {isSubmitted && isSelected && !isCorrect && (
                        <span className="text-rose-700 text-xs font-bold flex items-center gap-1 shrink-0 bg-rose-100 px-2 py-0.5 rounded">
                          <XCircle size={13} />
                          Jawaban Anda
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Ulasan & Pembahasan (Hanya tampil setelah submit) */}
              {isSubmitted && (
                <div className="mt-4 pt-4 border-t border-gray-200/80 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                    <Lightbulb size={15} className="text-amber-500" />
                    <span>Pembahasan & Analisis Miskonsepsi:</span>
                  </div>

                  <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 text-xs sm:text-sm text-amber-900 leading-relaxed">
                    <p className="mb-2">
                      <strong className="font-bold">Kunci Jawaban: {correctKey}</strong>. {item.pembahasan}
                    </p>
                    {item.miskonsepsi && (
                      <p className="text-xs text-amber-800/90 font-medium pt-2 border-t border-amber-200/60">
                        ⚠️ <em>{item.miskonsepsi}</em>
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Bagian Tombol Aksi di Bawah Soal */}
      <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
        {!isSubmitted ? (
          <>
            <div className="text-xs text-gray-500">
              {isAllAnswered ? (
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 size={14} />
                  Semua 5 soal telah diisi. Silakan periksa kembali sebelum submit.
                </span>
              ) : (
                <span>Harap mengisi seluruh 5 soal sebelum melakukan submit.</span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAttemptSubmit}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-md transition-all ${
                isAllAnswered
                  ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
              }`}
            >
              <Send size={16} />
              <span>Submit Kuis Diagnostik</span>
            </button>
          </>
        ) : (
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleResetQuiz}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
            >
              <RotateCcw size={14} />
              <span>Ulangi Kuis Diagnostik</span>
            </button>

            {onNavigateModul && (
              <button
                type="button"
                onClick={onNavigateModul}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/25 transition-all"
              >
                <span>Lanjut ke Modul POE</span>
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Submit */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <HelpCircle size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Kirim Jawaban Kuis Diagnostik?
            </h3>
            <p className="text-sm text-gray-600 mb-6 leading-relaxed">
              Seluruh 5 soal telah terisi. Setelah dikirim, sistem akan langsung mengoreksi jawaban,
              menghitung skor awal, dan membuka ulasan pembahasan kunci jawaban.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="px-5 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md transition-all"
              >
                Ya, Submit Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
