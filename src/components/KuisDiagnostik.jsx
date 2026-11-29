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
  AlertCircle
} from 'lucide-react'
import { DIAGNOSTIK_SOAL, getDiagnosticCategory } from '../data/kuisDiagnostikData'

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E']

export default function KuisDiagnostik({ onBack }) {
  const soalList = DIAGNOSTIK_SOAL
  const totalQuestions = soalList.length

  const [answers, setAnswers] = useState({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [score, setScore] = useState(null)
  const [correctCount, setCorrectCount] = useState(0)

  const totalAnswered = Object.keys(answers).length
  const allAnswered = totalAnswered === totalQuestions
  const progressPercent = Math.round((totalAnswered / totalQuestions) * 100)

  const handleSelectOption = (soalId, letter) => {
    if (isSubmitted) return
    setAnswers((prev) => ({
      ...prev,
      [soalId]: letter
    }))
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

    window.scrollTo({ top: 0, behavior: 'smooth' })
    const scrollContainer = document.querySelector('.main-content-scroll-area')
    if (scrollContainer) scrollContainer.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleReset = () => {
    setAnswers({})
    setIsSubmitted(false)
    setScore(null)
    setCorrectCount(0)

    window.scrollTo({ top: 0, behavior: 'smooth' })
    const scrollContainer = document.querySelector('.main-content-scroll-area')
    if (scrollContainer) scrollContainer.scrollTo({ top: 0, behavior: 'smooth' })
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
            Uji pemahaman dasar Anda mengenai teori tumbukan efektif, luas permukaan, konsentrasi, suhu, dan katalis melalui 5 soal pilihan ganda (A–E).
          </p>
        </div>

        <div className="kuis-status-badge">
          {isSubmitted ? (
            <span className="badge-done">Selesai Dikerjakan</span>
          ) : (
            <span className="badge-pending">
              Terjawab {totalAnswered} / {totalQuestions}
            </span>
          )}
        </div>
      </div>

      {/* Ringkasan Skor & Kategori Diagnostik (Hanya muncul setelah Submit) */}
      {isSubmitted && score !== null && diagnostic && (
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
      )}

      {/* Progress Bar Pengerjaan (Hanya saat belum Submit) */}
      {!isSubmitted && (
        <div className="kuis-progress-banner">
          <div className="progress-info-row">
            <span>Progres Pengerjaan Kuis Diagnostik</span>
            <strong>
              {totalAnswered} dari {totalQuestions} soal terjawab ({progressPercent}%)
            </strong>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Daftar 5 Soal Pilihan Ganda (A–E) */}
      <div className="kuis-questions-list">
        {soalList.map((soal, idx) => {
          const selectedLetter = answers[soal.id]
          const isCorrect = selectedLetter === soal.jawabanBenar
          const selectedOptionIndex = selectedLetter ? OPTION_LETTERS.indexOf(selectedLetter) : -1
          const correctOptionIndex = OPTION_LETTERS.indexOf(soal.jawabanBenar)

          return (
            <div
              key={soal.id}
              className={`soal-card ${
                isSubmitted
                  ? isCorrect
                    ? 'card-correct'
                    : 'card-incorrect'
                  : ''
              }`}
            >
              <div className="soal-card-header">
                <div className="soal-number-pill">
                  <span>Soal {idx + 1}</span>
                  <span className="soal-tag-faktor">{soal.topik}</span>
                </div>

                {isSubmitted && (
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
                )}
              </div>

              <p className="soal-pertanyaan-text">{soal.pertanyaan}</p>

              {/* Pilihan Ganda A - E */}
              <div className="opsi-list-grid">
                {soal.opsi.map((opsiTeks, optIdx) => {
                  const letter = OPTION_LETTERS[optIdx]
                  const isThisSelected = selectedLetter === letter
                  const isThisCorrect = soal.jawabanBenar === letter

                  let btnClass = 'opsi-item-btn'
                  if (isSubmitted) {
                    if (isThisCorrect) {
                      btnClass += ' is-correct-answer'
                    } else if (isThisSelected && !isCorrect) {
                      btnClass += ' is-wrong-selected'
                    } else {
                      btnClass += ' is-dimmed'
                    }
                  } else if (isThisSelected) {
                    btnClass += ' is-selected'
                  }

                  return (
                    <button
                      key={letter}
                      type="button"
                      className={btnClass}
                      onClick={() => handleSelectOption(soal.id, letter)}
                      disabled={isSubmitted}
                    >
                      <div className="opsi-letter-box">{letter}</div>
                      <div className="opsi-content-text">{opsiTeks}</div>
                      {isSubmitted && isThisCorrect && (
                        <CheckCircle2 size={18} className="opsi-status-icon text-emerald" />
                      )}
                      {isSubmitted && isThisSelected && !isThisCorrect && (
                        <XCircle size={18} className="opsi-status-icon text-red" />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Kartu Ulasan: Jawaban Siswa, Kunci Jawaban & Pembahasan (TERSEMBUNYI sebelum Submit) */}
              {isSubmitted && (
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
              )}
            </div>
          )
        })}
      </div>

      {/* Footer Tombol Submit / Ulangi */}
      <div className="kuis-footer-actions">
        {!isSubmitted ? (
          <div className="submit-action-box">
            {!allAnswered && (
              <p className="unanswered-warning diag-warning-inline">
                <AlertCircle size={16} />
                <span>
                  Wajib menjawab seluruh 5 soal terlebih dahulu sebelum mengirim. Masih ada{' '}
                  <strong>{totalQuestions - totalAnswered} soal</strong> yang belum dijawab.
                </span>
              </p>
            )}

            <button
              type="button"
              className="btn-submit-kuis"
              onClick={handleSubmit}
              disabled={!allAnswered}
            >
              <Send size={18} />
              <span>Submit Kuis</span>
            </button>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  )
}
