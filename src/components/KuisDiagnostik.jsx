import React, { useState, useEffect } from 'react'
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Send,
  Award,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Lightbulb,
  Sparkles
} from 'lucide-react'
import confetti from 'canvas-confetti'
import { kuisDiagnostik5Soal, getDiagnosticCategory } from '../data/kuisDiagnostikData'
import { resolveAccountKey, saveQuizSubmission, syncQuizToFirestore } from '../utils/storage'

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E']

export default function KuisDiagnostik({
  onBack,
  onCompleteScore,
  onNavigateModul,
  currentUser = null,
  isGuest = false
}) {
  const soalList = kuisDiagnostik5Soal || []
  const totalQuestions = soalList.length
  const accountKey = resolveAccountKey(currentUser?.uid)
  const storageKey = `kimiaku-diagnostik-data-${accountKey}`

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)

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

  const [correctCount, setCorrectCount] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        return typeof parsed?.correctCount === 'number' ? parsed.correctCount : 0
      }
    } catch {
      return 0
    }
  })

  // Sinkronisasi saat akun berganti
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
        setCorrectCount(typeof parsed?.correctCount === 'number' ? parsed.correctCount : 0)
      } else {
        setAnswers({})
        setIsSubmitted(false)
        setScore(null)
        setCorrectCount(0)
      }
    } catch (e) {
      console.warn(e)
    }
    setCurrentQuestionIndex(0)
  }, [currentUser?.uid, isGuest])

  const totalAnswered = Object.keys(answers).filter((k) => Boolean(answers[k])).length
  const allAnswered = totalAnswered === totalQuestions
  const activeSoal = soalList[currentQuestionIndex]
  const activeAnswer = activeSoal ? answers[activeSoal.id] : null
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1
  const stepProgressPercent = Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100)

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    const scrollContainer = document.querySelector('.main-content-scroll-area')
    if (scrollContainer) scrollContainer.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectOption = (soalId, optionKey) => {
    if (isSubmitted) return
    const updated = {
      ...answers,
      [soalId]: optionKey
    }
    setAnswers(updated)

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
          correctCount: 0,
          updatedAt: new Date().toISOString()
        })
      )
    } catch (e) {
      console.warn(e)
    }
  }

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1)
      scrollToTop()
    }
  }

  const handleNext = () => {
    if (!activeAnswer || isLastQuestion) return
    setCurrentQuestionIndex((prev) => prev + 1)
    scrollToTop()
  }

  const handleSubmit = () => {
    if (!allAnswered) return

    let correct = 0
    soalList.forEach((soal) => {
      const targetKey = soal.jawabanBenar || soal.kunci
      if (answers[soal.id] === targetKey) {
        correct += 1
      }
    })

    const finalScore = Math.round((correct / totalQuestions) * 100)
    setCorrectCount(correct)
    setScore(finalScore)
    setIsSubmitted(true)

    // Simpan hasil submit permanen
    try {
      const accKey = resolveAccountKey(currentUser?.uid)
      const key = `kimiaku-diagnostik-data-${accKey}`
      localStorage.setItem(
        key,
        JSON.stringify({
          answers,
          isSubmitted: true,
          score: finalScore,
          correctCount: correct,
          totalQuestions,
          submittedAt: new Date().toISOString()
        })
      )
      localStorage.setItem(`kimiaku-diagnostik-completed-${accKey}`, 'true')

      // Sinkronkan ke modul storage kuis resmi dan cloud
      const saved = saveQuizSubmission({
        answers,
        score: finalScore,
        quizType: 'diagnostik',
        activityId: 'kuis-diagnostik',
        kind: 'diagnostik',
        questionVersion: 'v1',
        moduleId: 'diagnostik'
      }, currentUser?.uid)

      if (currentUser) {
        syncQuizToFirestore(currentUser, saved).catch((err) => {
          console.warn('Gagal sinkronisasi kuis diagnostik ke cloud:', err)
        })
      }
    } catch (e) {
      console.warn(e)
    }

    if (onCompleteScore) {
      onCompleteScore(finalScore)
    }

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      })
    } catch {
      // Abaikan jika tidak tersedia
    }

    scrollToTop()
  }

  const handleReset = () => {
    if (window.confirm('Apakah Anda yakin ingin mengulang Kuis Diagnostik? Jawaban akan dikosongkan kembali.')) {
      setAnswers({})
      setIsSubmitted(false)
      setScore(null)
      setCorrectCount(0)
      setCurrentQuestionIndex(0)

      try {
        const accKey = resolveAccountKey(currentUser?.uid)
        const key = `kimiaku-diagnostik-data-${accKey}`
        localStorage.removeItem(key)
      } catch (e) {
        console.warn(e)
      }
      scrollToTop()
    }
  }

  const diagnostic = score !== null ? getDiagnosticCategory(score) : null

  return (
    <div className="kuis-laju-container">
      {/* Header Atas Kuis Diagnostik */}
      <div className="kuis-top-bar">
        {onBack && (
          <button type="button" className="btn-back-home" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Kembali ke Beranda</span>
          </button>
        )}

        <div className="kuis-title-group">
          <div className="kuis-badge-pill">
            <ClipboardCheck size={15} />
            <span>Kuis Diagnostik • Laju Reaksi Fase F</span>
          </div>
          <h1 className="kuis-main-heading">Kuis Diagnostik: Kesiapan Belajar Laju Reaksi</h1>
          <p className="kuis-main-subheading">
            Kerjakan 5 soal pilihan ganda (A–E) secara bertahap satu per satu untuk mendeteksi pemahaman awal serta miskonsepsi umum mengenai teori tumbukan dan faktor kinetika reaksi.
          </p>
        </div>

        <div className="kuis-status-badge">
          {isSubmitted ? (
            <span className="badge-done">Selesai Dikerjakan</span>
          ) : (
            <span className="badge-pending">
              Soal {currentQuestionIndex + 1} dari {totalQuestions}
            </span>
          )}
        </div>
      </div>

      {/* MODE PENGERJAAN BERTAHAP 1 SOAL PER LAYAR (2 KOLOM: Soal Kiri + Peta Kanan) */}
      {!isSubmitted && activeSoal && (
        <div className="quiz-workspace-grid">
          <div className="quiz-main-question-col">
            <div className="kuis-progress-banner">
              <div className="progress-info-row">
                <span>
                  <strong>
                    Soal {currentQuestionIndex + 1} dari {totalQuestions}
                  </strong>{' '}
                  • {activeSoal.topik}
                </span>
                <strong>
                  Terjawab {totalAnswered} / {totalQuestions} ({stepProgressPercent}%)
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${stepProgressPercent}%` }}
                />
              </div>
            </div>

            <div className="soal-card">
              <div className="soal-card-header">
                <div className="soal-number-pill">
                  <span>
                    Soal {currentQuestionIndex + 1} dari {totalQuestions}
                  </span>
                  <span className="soal-tag-faktor">{activeSoal.topik}</span>
                </div>
              </div>

              <p className="soal-pertanyaan-text">{activeSoal.pertanyaan}</p>

              {/* Pilihan Ganda A - E */}
              <div className="opsi-list-grid">
                {activeSoal.opsi.map((opsiItem, optIdx) => {
                  const letter = typeof opsiItem === 'object' ? opsiItem.key : OPTION_LETTERS[optIdx]
                  const text = typeof opsiItem === 'object' ? opsiItem.text : opsiItem
                  const isThisSelected = activeAnswer === letter

                  return (
                    <button
                      key={letter}
                      type="button"
                      className={`opsi-item-btn ${isThisSelected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectOption(activeSoal.id, letter)}
                    >
                      <div className="opsi-letter-box">{letter}</div>
                      <div className="opsi-content-text">{text}</div>
                    </button>
                  )
                })}
              </div>

              {!activeAnswer && (
                <p className="unanswered-warning diag-warning-inline step-validation-note">
                  <AlertCircle size={16} />
                  <span>Pilih salah satu jawaban (A–E) terlebih dahulu untuk melanjutkan ke soal berikutnya.</span>
                </p>
              )}

              {isLastQuestion && activeAnswer && !allAnswered && (
                <p className="unanswered-warning diag-warning-inline step-validation-note">
                  <AlertCircle size={16} />
                  <span>
                    Masih ada {totalQuestions - totalAnswered} soal lain yang belum dijawab. Klik nomor pada Peta Pertanyaan di sebelah kanan untuk melengkapinya sebelum Submit Kuis.
                  </span>
                </p>
              )}

              <div className="step-nav-actions">
                <button
                  type="button"
                  className="btn-step-prev"
                  onClick={handlePrev}
                  disabled={currentQuestionIndex === 0}
                >
                  <ChevronLeft size={18} />
                  <span>Sebelumnya</span>
                </button>

                {!isLastQuestion ? (
                  <button
                    type="button"
                    className="btn-step-next"
                    onClick={handleNext}
                    disabled={!activeAnswer}
                  >
                    <span>Selanjutnya (Next)</span>
                    <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-submit-kuis btn-step-submit"
                    onClick={handleSubmit}
                    disabled={!allAnswered}
                  >
                    <Send size={18} />
                    <span>Submit Kuis Diagnostik</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Panel Peta Pertanyaan & Tips Pengerjaan */}
          <aside className="quiz-side-panel-col" aria-label="Peta Pertanyaan dan Petunjuk Kuis">
            <div className="quiz-map-card">
              <div className="quiz-map-header">
                <div className="quiz-map-title-wrap">
                  <LayoutGrid size={16} className="text-teal" />
                  <h3>Peta Pertanyaan</h3>
                </div>
                <span className="quiz-map-counter">
                  {totalAnswered}/{totalQuestions} Terjawab
                </span>
              </div>

              <div className="quiz-map-grid" role="navigation" aria-label="Peta Nomor Soal">
                {soalList.map((s, idx) => {
                  const isCurrent = idx === currentQuestionIndex
                  const isAnswered = Boolean(answers[s.id])
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`quiz-map-num-btn ${isCurrent ? 'is-current' : ''} ${
                        isAnswered ? 'is-answered' : ''
                      }`}
                      onClick={() => {
                        setCurrentQuestionIndex(idx)
                        scrollToTop()
                      }}
                      aria-label={`Buka Soal ${idx + 1}`}
                      aria-current={isCurrent ? 'step' : undefined}
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>

              <div className="quiz-map-legend">
                <span>
                  <i className="legend-dot current" /> Soal Aktif
                </span>
                <span>
                  <i className="legend-dot answered" /> Sudah Dijawab
                </span>
                <span>
                  <i className="legend-dot empty" /> Belum Dijawab
                </span>
              </div>
            </div>

            <div className="quiz-tips-card">
              <div className="quiz-tips-header">
                <Lightbulb size={16} className="text-amber" />
                <h4>Petunjuk Pengerjaan</h4>
              </div>
              <ul className="quiz-tips-list">
                <li>
                  Tiap halaman menampilkan <strong>1 soal saja</strong> agar fokus belajar lebih terjaga.
                </li>
                <li>
                  Pilih salah satu opsi jawaban (A–E) untuk mengaktifkan tombol <strong>Selanjutnya (Next)</strong>.
                </li>
                <li>
                  Gunakan tombol nomor di <strong>Peta Pertanyaan</strong> untuk melompat atau meninjau kembali soal.
                </li>
                <li>
                  Seluruh 5 soal wajib dijawab sebelum tombol <strong>Submit Kuis</strong> aktif di nomor ke-5.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      )}

      {/* MODE HASIL & ULASAN LENGKAP (Tampil setelah Submit Kuis) */}
      {isSubmitted && score !== null && diagnostic && (
        <>
          <div className="kuis-score-banner diag-score-banner">
            <div className="score-banner-left">
              <div className="score-trophy-box">
                <Award size={34} />
              </div>
              <div className="score-text-info">
                <span className={`diag-category-badge tone-${diagnostic.tone}`}>
                  {diagnostic.label || diagnostic.badge}
                </span>
                <h2 className="score-headline">
                  Skor Anda: {score} / 100 ({correctCount} dari {totalQuestions} Soal Benar)
                </h2>
                <p className="score-feedback">{diagnostic.description}</p>
              </div>
            </div>

            <div className="score-banner-actions">
              <button type="button" className="btn-retry-kuis" onClick={handleReset}>
                <RotateCcw size={16} />
                <span>Ulangi Kuis</span>
              </button>

              {onNavigateModul && (
                <button
                  type="button"
                  className="btn-next-module"
                  onClick={onNavigateModul}
                >
                  <BookOpen size={16} />
                  <span>Lanjut ke Modul POE</span>
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="kuis-questions-list">
            {soalList.map((soal, idx) => {
              const correctKey = soal.jawabanBenar || soal.kunci
              const selectedLetter = answers[soal.id]
              const isCorrect = selectedLetter === correctKey

              // Temukan teks opsi yang dipilih dan kunci
              let selectedText = ''
              let correctText = ''
              soal.opsi.forEach((optItem, optIdx) => {
                const letter = typeof optItem === 'object' ? optItem.key : OPTION_LETTERS[optIdx]
                const text = typeof optItem === 'object' ? optItem.text : optItem
                if (letter === selectedLetter) selectedText = text
                if (letter === correctKey) correctText = text
              })

              return (
                <div
                  key={soal.id}
                  className={`soal-card ${isCorrect ? 'card-correct' : 'card-incorrect'}`}
                >
                  <div className="soal-card-header">
                    <div className="soal-number-pill">
                      <span>Soal {idx + 1}</span>
                      <span className="soal-tag-faktor">{soal.topik}</span>
                    </div>

                    <div
                      className={`status-result-pill ${
                        isCorrect ? 'status-correct' : 'status-incorrect'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 size={16} />
                          <span>Benar (+20 Poin)</span>
                        </>
                      ) : (
                        <>
                          <XCircle size={16} />
                          <span>Salah (0 Poin)</span>
                        </>
                      )}
                    </div>
                  </div>

                  <p className="soal-pertanyaan-text">{soal.pertanyaan}</p>

                  <div className="opsi-list-grid">
                    {soal.opsi.map((optItem, optIdx) => {
                      const letter = typeof optItem === 'object' ? optItem.key : OPTION_LETTERS[optIdx]
                      const text = typeof optItem === 'object' ? optItem.text : optItem
                      const isThisSelected = selectedLetter === letter
                      const isThisCorrect = correctKey === letter

                      let btnClass = 'opsi-item-btn'
                      if (isThisCorrect) {
                        btnClass += ' is-correct-answer'
                      } else if (isThisSelected && !isCorrect) {
                        btnClass += ' is-wrong-selected'
                      } else {
                        btnClass += ' is-dimmed'
                      }

                      return (
                        <button
                          key={letter}
                          type="button"
                          className={btnClass}
                          disabled
                        >
                          <div className="opsi-letter-box">{letter}</div>
                          <div className="opsi-content-text">{text}</div>
                          {isThisCorrect && (
                            <CheckCircle2 size={18} className="opsi-status-icon text-emerald" />
                          )}
                          {isThisSelected && !isThisCorrect && (
                            <XCircle size={18} className="opsi-status-icon text-red" />
                          )}
                        </button>
                      )
                    })}
                  </div>

                  <div className="pembahasan-box diag-review-box">
                    <div className="pembahasan-header">
                      <BookOpen size={16} />
                      <span>Ulasan & Pembahasan Konsep</span>
                    </div>

                    <div className="diag-review-meta">
                      <div className={`diag-meta-row ${isCorrect ? 'is-ok' : 'is-wrong'}`}>
                        <span>Jawaban Anda:</span>
                        <strong>
                          Opsi {selectedLetter}
                          {selectedText ? ` — ${selectedText}` : ''}
                        </strong>
                      </div>
                      <div className="diag-meta-row is-key">
                        <span>Kunci Jawaban:</span>
                        <strong>
                          Opsi {correctKey}
                          {correctText ? ` — ${correctText}` : ''}
                        </strong>
                      </div>
                    </div>

                    <p className="pembahasan-text">{soal.pembahasan}</p>

                    {soal.miskonsepsi && (
                      <p className="text-xs text-amber-800/90 font-medium pt-2 mt-2 border-t border-amber-200/60 flex items-start gap-1.5">
                        <span>⚠️</span>
                        <em>{soal.miskonsepsi}</em>
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="kuis-footer-actions">
            <div className="completed-action-box">
              <button
                type="button"
                className="btn-reset-kuis-bottom"
                onClick={handleReset}
              >
                <RotateCcw size={16} />
                <span>Ulangi Kuis</span>
              </button>

              {onNavigateModul && (
                <button
                  type="button"
                  className="btn-submit-kuis"
                  onClick={onNavigateModul}
                >
                  <BookOpen size={16} />
                  <span>Lanjut Belajar Modul POE</span>
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
