import React, { useState } from 'react'
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Send,
  Award,
  ArrowLeft,
  BookOpen,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Lightbulb
} from 'lucide-react'
import { DIAGNOSTIK_SOAL, getDiagnosticCategory } from '../data/kuisDiagnostikData'

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E']

export default function KuisDiagnostik({ onBack }) {
  const soalList = DIAGNOSTIK_SOAL
  const totalQuestions = soalList.length

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [score, setScore] = useState(null)
  const [correctCount, setCorrectCount] = useState(0)

  const totalAnswered = Object.keys(answers).length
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
    setAnswers((prev) => ({
      ...prev,
      [soalId]: optionKey
    }))
  }

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1)
    }
  }

  const handleNext = () => {
    if (!activeAnswer || isLastQuestion) return
    setCurrentQuestionIndex((prev) => prev + 1)
  }

  const handleSubmit = () => {
    if (!allAnswered) return

    let correct = 0
    soalList.forEach((soal) => {
      if (answers[soal.id] === soal.jawabanBenar) {
        correct += 1
      }
    })

    const finalScore = Math.round((correct / totalQuestions) * 100)
    setCorrectCount(correct)
    setScore(finalScore)
    setIsSubmitted(true)
    scrollToTop()
  }

  const handleReset = () => {
    setAnswers({})
    setIsSubmitted(false)
    setScore(null)
    setCorrectCount(0)
    setCurrentQuestionIndex(0)
    scrollToTop()
  }

  const diagnostic = score !== null ? getDiagnosticCategory(score) : null

  return (
    <div className="kuis-laju-container">
      {/* Header Atas Kuis Diagnostik */}
      <div className="kuis-top-bar">
        {onBack && (
          <button type="button" className="btn-back-kuis" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Kembali ke Beranda</span>
          </button>
        )}

        <div className="kuis-title-group">
          <div className="kuis-badge-pill">
            <ClipboardCheck size={15} />
            <span>Kuis Diagnostik • Laju Reaksi Fase F</span>
          </div>
          <h1 className="kuis-main-heading">Kuis Diagnostik Konsep & Miskonsepsi</h1>
          <p className="kuis-main-subheading">
            Kerjakan 5 soal pilihan ganda (A–E) secara bertahap untuk mendeteksi pemahaman dasar serta miskonsepsi umum mengenai teori tumbukan dan faktor laju reaksi.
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

      {/* MODE PENGERJAAN BERTAHAP 2 KOLOM: Soal Aktif (Kiri) + Peta Pertanyaan & Petunjuk (Kanan) */}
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
                {activeSoal.opsi.map((opsiTeks, optIdx) => {
                  const letter = OPTION_LETTERS[optIdx]
                  const isThisSelected = activeAnswer === letter

                  return (
                    <button
                      key={letter}
                      type="button"
                      className={`opsi-item-btn ${isThisSelected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectOption(activeSoal.id, letter)}
                    >
                      <div className="opsi-letter-box">{letter}</div>
                      <div className="opsi-content-text">{opsiTeks}</div>
                    </button>
                  )
                })}
              </div>

              {!activeAnswer && (
                <p className="unanswered-warning diag-warning-inline step-validation-note">
                  <AlertCircle size={16} />
                  <span>Pilih salah satu jawaban (A–E) terlebih dahulu untuk melanjutkan.</span>
                </p>
              )}
              {isLastQuestion && activeAnswer && !allAnswered && (
                <p className="unanswered-warning diag-warning-inline step-validation-note">
                  <AlertCircle size={16} />
                  <span>
                    Masih ada {totalQuestions - totalAnswered} soal lain yang belum dijawab. Klik nomor pada Peta Pertanyaan untuk melengkapinya sebelum Submit Kuis.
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
                    <span>Selanjutnya</span>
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
                    <span>Submit Kuis</span>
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
                      onClick={() => setCurrentQuestionIndex(idx)}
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
                  Pilih salah satu opsi jawaban untuk mengaktifkan tombol <strong>Selanjutnya</strong>.
                </li>
                <li>
                  Gunakan kotak nomor di <strong>Peta Pertanyaan</strong> untuk berpindah atau meninjau ulang soal.
                </li>
                <li>
                  Kunci jawaban dan pembahasan lengkap terbuka otomatis setelah ke-5 soal di-<strong>Submit</strong>.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      )}

      {/* MODE HASIL & ULASAN LENGKAP (Hanya muncul setelah Submit Kuis) */}
      {isSubmitted && score !== null && diagnostic && (
        <>
          <div className="kuis-score-banner diag-score-banner">
            <div className="score-banner-left">
              <div className="score-trophy-box">
                <Award size={34} />
              </div>
              <div className="score-text-info">
                <span className={`diag-category-badge tone-${diagnostic.tone}`}>
                  {diagnostic.label}
                </span>
                <h2 className="score-headline">
                  Skor Anda: {score} / 100 ({correctCount} dari {totalQuestions} Benar)
                </h2>
                <p className="score-feedback">{diagnostic.description}</p>
              </div>
            </div>

            <div className="score-banner-actions">
              <button type="button" className="btn-retry-kuis" onClick={handleReset}>
                <RotateCcw size={16} />
                <span>Ulangi Kuis</span>
              </button>
            </div>
          </div>

          <div className="kuis-questions-list">
            {soalList.map((soal, idx) => {
              const selectedLetter = answers[soal.id]
              const isCorrect = selectedLetter === soal.jawabanBenar
              const selectedOptionIndex = selectedLetter ? OPTION_LETTERS.indexOf(selectedLetter) : -1
              const correctOptionIndex = OPTION_LETTERS.indexOf(soal.jawabanBenar)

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
                    {soal.opsi.map((opsiTeks, optIdx) => {
                      const letter = OPTION_LETTERS[optIdx]
                      const isThisSelected = selectedLetter === letter
                      const isThisCorrect = soal.jawabanBenar === letter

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
                          <div className="opsi-content-text">{opsiTeks}</div>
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
                          {selectedOptionIndex >= 0 ? ` — ${soal.opsi[selectedOptionIndex]}` : ''}
                        </strong>
                      </div>
                      <div className="diag-meta-row is-key">
                        <span>Kunci Jawaban:</span>
                        <strong>
                          Opsi {soal.jawabanBenar}
                          {correctOptionIndex >= 0 ? ` — ${soal.opsi[correctOptionIndex]}` : ''}
                        </strong>
                      </div>
                    </div>

                    <p className="pembahasan-text">{soal.pembahasan}</p>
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
            </div>
          </div>
        </>
      )}
    </div>
  )
}
