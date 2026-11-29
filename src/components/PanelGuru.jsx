import React, { useState, useEffect, useMemo } from 'react'
import {
  GraduationCap, Users, CheckCircle2, XCircle, HelpCircle, Clock,
  ArrowLeft, Award, FileText, Atom, Sparkles, CheckCheck,
  MessageSquare, ShieldAlert, RotateCw, Cloud, Database,
  Unlock, Check, Trash2, Download, ClipboardList, Save
} from 'lucide-react'
import {
  fetchClassQuizSubmissions,
  fetchClassPoeSubmissions,
  getStudentIdentity,
  saveTeacherPoeGrading,
  deleteQuizSubmissionFromCloudAndLocal,
  deletePoeSubmissionFromCloudAndLocal,
  resetAllClassTestSubmissions
} from '../utils/storage.js'
import * as lajuData from '../data/lajuReaksiData'
import { MODULES_DATA } from '../data/modulesData'
import { checkIsTeacher } from '../lib/authConfig'

export { getStudentIdentity }

const kuisDiagnostikList = Array.isArray(lajuData.kuisDiagnostik) ? lajuData.kuisDiagnostik : []

const kuisEvaluasiList = (() => {
  if (Array.isArray(lajuData.kuisEvaluasi)) return lajuData.kuisEvaluasi
  if (Array.isArray(lajuData.soalEvaluasi)) return lajuData.soalEvaluasi
  if (Array.isArray(lajuData.quizQuestions)) return lajuData.quizQuestions
  if (Array.isArray(lajuData.kuisLajuReaksi)) return lajuData.kuisLajuReaksi
  const found = Object.entries(lajuData).find(
    ([k, v]) => k !== 'kuisDiagnostik' && Array.isArray(v) && v.length >= 5 && v[0]?.pertanyaan
  )
  return found ? found[1] : []
})()

function getQuizCategory(quiz) {
  if (!quiz) return 'evaluasi'
  const t = String(quiz.quizType || quiz.type || quiz.quizCategory || quiz.jenisKuis || '').toLowerCase()
  if (t.includes('diag')) return 'diagnostik'
  if (t.includes('eval')) return 'evaluasi'

  const idStr = String(quiz.id || '').toLowerCase()
  const titleStr = String(quiz.activity || quiz.quizTitle || quiz.title || '').toLowerCase()
  if (idStr.includes('diag') || titleStr.includes('diagnostik')) return 'diagnostik'
  if (idStr.includes('eval') || titleStr.includes('evaluasi')) return 'evaluasi'
  if (quiz.totalQuestions === 5) return 'diagnostik'
  if (quiz.totalQuestions === 10) return 'evaluasi'

  if (quiz.answers && typeof quiz.answers === 'object') {
    const keys = Object.keys(quiz.answers)
    const diagIds = new Set(kuisDiagnostikList.map((s) => String(s.id)))
    if (keys.length > 0 && keys.every((k) => diagIds.has(String(k)))) return 'diagnostik'
  }
  return 'evaluasi'
}

const S = {
  dangerBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 10px',
    borderRadius: '8px', border: '1px solid #fecdd3', background: '#fff1f2',
    color: '#e11d48', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer'
  },
  saveBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 16px',
    borderRadius: '10px', border: 'none', background: '#059669', color: '#fff',
    fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer'
  },
  csvBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px',
    borderRadius: '10px', border: 'none', background: '#0f172a', color: '#fff',
    fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer'
  },
  input: {
    width: '100%', padding: '8px 10px', borderRadius: '8px',
    border: '1px solid #cbd5e1', fontSize: '0.88rem'
  }
}

export default function PanelGuru({
  onBackToDashboard,
  currentUser,
  onUnlockAllModules,
  isTeacherUnlocked = false
}) {
  const [activeTab, setActiveTab] = useState('diagnostik')
  const [quizList, setQuizList] = useState([])
  const [poeList, setPoeList] = useState([])
  const [dataSource, setDataSource] = useState('local')
  const [isLoading, setIsLoading] = useState(true)
  const [isResetting, setIsResetting] = useState(false)

  const [selectedDiagId, setSelectedDiagId] = useState(null)
  const [selectedEvalId, setSelectedEvalId] = useState(null)
  const [selectedPoeIndex, setSelectedPoeIndex] = useState(0)

  const [poeGradeInput, setPoeGradeInput] = useState('')
  const [poeFeedbackInput, setPoeFeedbackInput] = useState('')
  const [isSavingPoeGrade, setIsSavingPoeGrade] = useState(false)
  const [poeSaveMessage, setPoeSaveMessage] = useState('')

  const isTeacher = checkIsTeacher(currentUser)

  const loadClassSubmissions = async () => {
    setIsLoading(true)
    try {
      const [quizRes, poeRes] = await Promise.all([
        fetchClassQuizSubmissions(),
        fetchClassPoeSubmissions()
      ])
      const qSubs = quizRes?.submissions || []
      const pSubs = poeRes?.submissions || []
      setQuizList(qSubs)
      setPoeList(pSubs)
      setDataSource(quizRes?.source === 'cloud' || poeRes?.source === 'cloud' ? 'cloud' : 'local')

      const validQ = qSubs.filter((q) => q && (q.isSubmitted || typeof q.score === 'number'))
      const diags = validQ.filter((q) => getQuizCategory(q) === 'diagnostik')
      const evals = validQ.filter((q) => getQuizCategory(q) === 'evaluasi')
      if (diags.length > 0 && !diags.some((d) => d.id === selectedDiagId)) setSelectedDiagId(diags[0].id)
      if (evals.length > 0 && !evals.some((e) => e.id === selectedEvalId)) setSelectedEvalId(evals[0].id)
    } catch (err) {
      console.warn('Gagal memuat rekaman kelas:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isTeacher) loadClassSubmissions()
  }, [isTeacher])

  const submittedQuizzes = useMemo(
    () => quizList.filter((q) => q && (q.isSubmitted || typeof q.score === 'number')),
    [quizList]
  )
  const diagnostikQuizzes = useMemo(
    () => submittedQuizzes.filter((q) => getQuizCategory(q) === 'diagnostik'),
    [submittedQuizzes]
  )
  const evaluasiQuizzes = useMemo(
    () => submittedQuizzes.filter((q) => getQuizCategory(q) === 'evaluasi'),
    [submittedQuizzes]
  )
  const submittedPoeList = useMemo(
    () => poeList.filter((p) => p && (p.isSubmitted || p.predictText || p.observeNotes || p.explainText)),
    [poeList]
  )

  const currentPoeRecord = submittedPoeList[selectedPoeIndex] || submittedPoeList[0] || null

  useEffect(() => {
    if (currentPoeRecord) {
      setPoeGradeInput(currentPoeRecord.grade !== null && currentPoeRecord.grade !== undefined ? String(currentPoeRecord.grade) : '')
      setPoeFeedbackInput(currentPoeRecord.feedback || '')
      setPoeSaveMessage('')
    }
  }, [currentPoeRecord?.id, currentPoeRecord?.ownerId, currentPoeRecord?.moduleId, selectedPoeIndex])

  const classRecapRows = useMemo(() => {
    const map = new Map()
    const getRow = (rec) => {
      const id = getStudentIdentity(rec)
      const key = (id.email || id.name || 'anon').toLowerCase()
      if (!map.has(key)) {
        map.set(key, { key, name: id.name, email: id.email, diagScore: null, evalScore: null, modules: new Set(), poeGrades: [] })
      }
      return map.get(key)
    }
    diagnostikQuizzes.forEach((q) => {
      const r = getRow(q)
      if (typeof q.score === 'number') r.diagScore = r.diagScore === null ? q.score : Math.max(r.diagScore, q.score)
    })
    evaluasiQuizzes.forEach((q) => {
      const r = getRow(q)
      if (typeof q.score === 'number') r.evalScore = r.evalScore === null ? q.score : Math.max(r.evalScore, q.score)
    })
    submittedPoeList.forEach((p) => {
      const r = getRow(p)
      if (p.moduleId) r.modules.add(p.moduleId)
      if (typeof p.grade === 'number') r.poeGrades.push(p.grade)
    })
    return Array.from(map.values()).map((r) => ({
      ...r,
      moduleCount: Math.min(3, r.modules.size),
      avgPoe: r.poeGrades.length > 0 ? Math.round(r.poeGrades.reduce((a, b) => a + b, 0) / r.poeGrades.length) : null
    }))
  }, [diagnostikQuizzes, evaluasiQuizzes, submittedPoeList])

  if (!isTeacher) {
    return (
      <div className="isolated-page-view access-denied-view">
        <div className="access-denied-card">
          <div className="access-denied-icon-wrap"><ShieldAlert size={36} color="#E11D48" /></div>
          <h2 className="access-denied-title">Akses Ditolak: Khusus Guru</h2>
          <p className="access-denied-desc">Halaman Panel Guru ini hanya dapat diakses oleh akun Guru resmi KimiaKu.</p>
          <button type="button" className="btn-access-denied-back" onClick={onBackToDashboard}>Kembali ke Beranda</button>
        </div>
      </div>
    )
  }

  const avgEvaluasiScore = evaluasiQuizzes.length > 0
    ? Math.round(evaluasiQuizzes.reduce((acc, c) => acc + (typeof c.score === 'number' ? c.score : 0), 0) / evaluasiQuizzes.length)
    : null

  const selectedDiagAttempt = diagnostikQuizzes.find((q) => q.id === selectedDiagId) || diagnostikQuizzes[0] || null
  const selectedEvalAttempt = evaluasiQuizzes.find((q) => q.id === selectedEvalId) || evaluasiQuizzes[0] || null
  const currentModuleInfo = MODULES_DATA.find((m) => m.id === (currentPoeRecord?.moduleId || 'faktor-laju'))

  const handleDeleteQuiz = async (quiz) => {
    if (!window.confirm(`Hapus data kuis milik "${getStudentIdentity(quiz).name}" (${quiz.id})?`)) return
    await deleteQuizSubmissionFromCloudAndLocal(quiz.id, quiz.ownerId)
    await loadClassSubmissions()
  }

  const handleDeletePoe = async (poe) => {
    if (!poe || !window.confirm(`Hapus tugas POE milik "${getStudentIdentity(poe).name}"?`)) return
    await deletePoeSubmissionFromCloudAndLocal(poe.id, poe.ownerId, poe.moduleId)
    setSelectedPoeIndex(0)
    await loadClassSubmissions()
  }

  const handleResetAllClassData = async () => {
    if (!window.confirm('PERINGATAN: Hapus SELURUH data uji coba Kuis & POE siswa dari Firestore dan browser ini?')) return
    setIsResetting(true)
    try {
      await resetAllClassTestSubmissions()
      setSelectedDiagId(null)
      setSelectedEvalId(null)
      setSelectedPoeIndex(0)
      await loadClassSubmissions()
    } finally {
      setIsResetting(false)
    }
  }

  const handleSavePoeGrading = async (e) => {
    e.preventDefault()
    if (!currentPoeRecord) return
    setIsSavingPoeGrade(true)
    setPoeSaveMessage('')
    try {
      await saveTeacherPoeGrading({
        ownerId: currentPoeRecord.ownerId,
        moduleId: currentPoeRecord.moduleId,
        recordId: currentPoeRecord.id,
        grade: poeGradeInput === '' ? null : Number(poeGradeInput),
        feedback: poeFeedbackInput
      })
      setPoeSaveMessage('Nilai & umpan balik tersimpan!')
      await loadClassSubmissions()
    } finally {
      setIsSavingPoeGrade(false)
    }
  }

  const handleDownloadCsv = () => {
    const headers = ['No', 'Nama Siswa', 'Email', 'Skor Diagnostik (%)', 'Modul POE', 'Rata-rata POE', 'Skor Evaluasi (%)', 'Status']
    const rows = classRecapRows.map((r, i) => [
      i + 1,
      `"${String(r.name || '').replace(/"/g, '""')}"`,
      `"${String(r.email || '').replace(/"/g, '""')}"`,
      r.diagScore ?? '-',
      `"${r.moduleCount}/3 Modul"`,
      r.avgPoe ?? '-',
      r.evalScore ?? '-',
      `"${r.evalScore === null ? 'Belum Evaluasi' : r.evalScore >= 70 ? 'Tuntas' : 'Perlu Pengayaan'}"`
    ].join(','))
    const blob = new Blob(['\uFEFF' + [headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Rekap_Nilai_KimiaKu_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const renderQuizSection = (items, selectedAttempt, onSelect, questionBank, label, emptyMsg) => {
    const pts = questionBank.length > 0 ? Math.round(100 / questionBank.length) : 10
    return (
      <div className="panel-guru-card-wrap">
        <div className="card-section-header">
          <div className="header-title-row">
            <FileText size={18} className="text-coral" />
            <h2 className="section-title">Daftar Hasil {label} Siswa</h2>
          </div>
          <span className="header-tag">{items.length} Rekaman Ditemukan</span>
        </div>

        {items.length > 0 ? (
          <div className="table-responsive-wrap">
            <table className="guru-submissions-table">
              <thead>
                <tr>
                  <th>Nama Siswa</th>
                  <th>ID Percobaan</th>
                  <th>Jenis</th>
                  <th>Skor</th>
                  <th>Waktu</th>
                  <th>Status</th>
                  <th>Tindakan</th>
                </tr>
              </thead>
              <tbody>
                {items.map((quiz) => {
                  const st = getStudentIdentity(quiz)
                  const isSel = selectedAttempt?.id === quiz.id
                  return (
                    <tr key={quiz.id} className={`submission-row ${isSel ? 'selected-row' : ''}`}>
                      <td>
                        <div className="student-profile-cell">
                          <div className="student-avatar-initial">{(st.name[0] || 'S').toUpperCase()}</div>
                          <div className="student-info-col"><strong>{st.name}</strong><small>{st.email}</small></div>
                        </div>
                      </td>
                      <td><code className="attempt-code">{quiz.id}</code></td>
                      <td><span className="activity-pill">{label}</span></td>
                      <td>
                        <span className={`score-pill ${typeof quiz.score === 'number' && quiz.score >= 70 ? 'pass' : 'fail'}`}>
                          {typeof quiz.score === 'number' ? `${quiz.score}%` : '-'}
                        </span>
                      </td>
                      <td>
                        <div className="time-cell">
                          <Clock size={13} />
                          <span>{quiz.completedAt ? new Date(quiz.completedAt).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) : '-'} WIB</span>
                        </div>
                      </td>
                      <td>
                        <span className={`sync-indicator-pill ${quiz.isFromCloud ? 'terkirim' : 'lokal'}`}>
                          {quiz.isFromCloud ? 'Cloud' : (quiz.syncStatus || 'Lokal')}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button type="button" className={`btn-open-detail ${isSel ? 'active' : ''}`} onClick={() => onSelect(quiz.id)}>
                            {isSel ? 'Ditinjau' : 'Rincian'}
                          </button>
                          <button type="button" onClick={() => handleDeleteQuiz(quiz)} style={S.dangerBtn} title="Hapus data ini">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="guru-empty-state">
            <HelpCircle size={40} className="empty-icon text-muted" />
            <h3>Belum Ada Hasil {label}</h3>
            <p>{emptyMsg}</p>
          </div>
        )}

        {selectedAttempt && (
          <div className="guru-quiz-detail-section">
            <div className="card-section-header">
              <div className="header-title-row">
                <Award size={18} className="text-coral" />
                <h3 className="section-title">
                  Rincian ({label}): {getStudentIdentity(selectedAttempt).name} ({selectedAttempt.score ?? 0}%)
                </h3>
              </div>
              <span className="header-tag">ID: {selectedAttempt.id}</span>
            </div>

            <div className="guru-answers-grid">
              {questionBank.map((soal, idx) => {
                const choice = selectedAttempt.answers?.[soal.id]
                const ok = choice === soal.jawabanBenar
                return (
                  <div key={soal.id} className={`guru-answer-item ${ok ? 'correct' : 'incorrect'}`}>
                    <div className="answer-item-header">
                      <span className="question-num-tag">Nomor {idx + 1} • {soal.faktor || label}</span>
                      <span className={`eval-badge ${ok ? 'eval-pass' : 'eval-fail'}`}>
                        {ok ? <><CheckCircle2 size={14} /><span>Benar (+{pts})</span></> : <><XCircle size={14} /><span>Salah (0)</span></>}
                      </span>
                    </div>
                    <p className="question-excerpt">{soal.pertanyaan}</p>
                    <div className="answer-comparison-box">
                      <div className="comp-row">
                        <span>Pilihan Siswa:</span>
                        <strong className={ok ? 'text-emerald' : 'text-red'}>{choice ?? 'Tidak Dijawab'}</strong>
                      </div>
                      <div className="comp-row">
                        <span>Kunci Jawaban:</span>
                        <strong>Opsi {soal.jawabanBenar}</strong>
                      </div>
                    </div>
                    {soal.pembahasan && (
                      <div className="guru-tindak-lanjut-box">
                        <strong>Konsep Kunci:</strong>
                        <p>{soal.pembahasan}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="panel-guru-container">
      <div className="panel-guru-topbar">
        <button type="button" className="btn-back-dashboard" onClick={onBackToDashboard}>
          <ArrowLeft size={18} /><span>Kembali ke Beranda</span>
        </button>

        <div className="topbar-right-cluster">
          <button
            type="button"
            className={`btn-guru-unlock-all ${isTeacherUnlocked ? 'active-unlocked' : ''}`}
            onClick={() => onUnlockAllModules && onUnlockAllModules()}
          >
            {isTeacherUnlocked ? <><Check size={14} className="text-emerald" /><span>Mode Preview Aktif</span></> : <><Unlock size={14} /><span>Buka Semua Kunci</span></>}
          </button>

          <div className={`guru-source-pill ${dataSource === 'cloud' ? 'cloud' : 'local'}`}>
            {dataSource === 'cloud' ? <><Cloud size={14} className="text-emerald" /><span>Cloud Firestore</span></> : <><Database size={14} className="text-amber" /><span>Lokal</span></>}
          </div>

          <button type="button" className="btn-guru-refresh" onClick={loadClassSubmissions} disabled={isLoading}>
            <RotateCw size={14} className={isLoading ? 'spin' : ''} /><span>{isLoading ? 'Memuat...' : 'Segarkan'}</span>
          </button>

          <button type="button" onClick={handleResetAllClassData} disabled={isResetting} style={S.dangerBtn}>
            <Trash2 size={14} /><span>{isResetting ? 'Mereset...' : 'Reset Data Uji Coba'}</span>
          </button>

          <div className="panel-guru-badge">
            <GraduationCap size={16} /><span>Panel Guru • Fase F</span>
          </div>
        </div>
      </div>

      <div className="panel-guru-hero-card">
        <div className="guru-hero-info">
          <div className="guru-role-pill"><Users size={14} /><span>Asesmen Kelas Kimia Fase F</span></div>
          <h1 className="guru-hero-title">Evaluasi Hasil Kuis & Tugas Sintaks POE</h1>
          <p className="guru-hero-desc">
            Pantau konsepsi awal pada <strong>Kuis Diagnostik</strong>, beri skor & umpan balik pada tahapan <strong>Predict–Observe–Explain</strong>, serta rekap ketuntasan <strong>Kuis Evaluasi</strong>.
          </p>
        </div>

        <div className="guru-hero-stats">
          <div className="guru-stat-box"><span className="stat-num">{diagnostikQuizzes.length}</span><span className="stat-label">Diagnostik</span></div>
          <div className="guru-stat-box"><span className="stat-num">{submittedPoeList.length}</span><span className="stat-label">Tugas POE</span></div>
          <div className="guru-stat-box"><span className="stat-num">{evaluasiQuizzes.length}</span><span className="stat-label">Evaluasi</span></div>
          <div className="guru-stat-box"><span className="stat-num">{avgEvaluasiScore !== null ? `${avgEvaluasiScore}%` : '-'}</span><span className="stat-label">Rata-rata Evaluasi</span></div>
        </div>
      </div>

      <div className="guru-section-tabs" style={{ flexWrap: 'wrap' }}>
        <button type="button" className={`guru-tab-btn ${activeTab === 'diagnostik' ? 'active' : ''}`} onClick={() => setActiveTab('diagnostik')}>
          <FileText size={16} /><span>1. Kuis Diagnostik ({diagnostikQuizzes.length})</span>
        </button>
        <button type="button" className={`guru-tab-btn ${activeTab === 'poe' ? 'active' : ''}`} onClick={() => setActiveTab('poe')}>
          <Atom size={16} /><span>2. Jawaban Sintaks POE ({submittedPoeList.length})</span>
        </button>
        <button type="button" className={`guru-tab-btn ${activeTab === 'evaluasi' ? 'active' : ''}`} onClick={() => setActiveTab('evaluasi')}>
          <Award size={16} /><span>3. Kuis Evaluasi ({evaluasiQuizzes.length})</span>
        </button>
        <button type="button" className={`guru-tab-btn ${activeTab === 'rekap' ? 'active' : ''}`} onClick={() => setActiveTab('rekap')}>
          <ClipboardList size={16} /><span>4. Rekap Nilai Kelas ({classRecapRows.length})</span>
        </button>
      </div>

      {activeTab === 'diagnostik' && renderQuizSection(
        diagnostikQuizzes, selectedDiagAttempt, setSelectedDiagId, kuisDiagnostikList, 'Kuis Diagnostik',
        'Siswa belum menyelesaikan Kuis Diagnostik (5 soal konsepsi awal).'
      )}

      {activeTab === 'poe' && (
        <div className="panel-guru-card-wrap">
          <div className="card-section-header">
            <div className="header-title-row"><Atom size={18} className="text-coral" /><h2 className="section-title">Penilaian Tugas Sintaks POE Siswa</h2></div>
            <span className="header-tag">Predict – Observe – Explain</span>
          </div>

          {submittedPoeList.length === 0 ? (
            <div className="guru-empty-state">
              <Sparkles size={40} className="empty-icon text-muted" />
              <h3>Belum Ada Tugas POE yang Dikirimkan</h3>
              <p>Kiriman jawaban Predict–Observe–Explain siswa akan muncul di sini.</p>
            </div>
          ) : (
            <div className="guru-poe-view-layout">
              <div className="poe-submissions-sidebar">
                <span className="sidebar-list-label">Daftar Kiriman POE Siswa:</span>
                {submittedPoeList.map((sub, idx) => {
                  const st = getStudentIdentity(sub)
                  const mod = MODULES_DATA.find((m) => m.id === sub.moduleId)
                  const graded = sub.grade !== null && sub.grade !== undefined && sub.grade !== ''
                  return (
                    <button
                      key={`${sub.ownerId || 'g'}_${sub.moduleId || idx}_${idx}`}
                      type="button"
                      className={`poe-mod-selector-btn ${idx === selectedPoeIndex ? 'active' : ''} submitted`}
                      onClick={() => setSelectedPoeIndex(idx)}
                    >
                      <div className="selector-icon-col"><CheckCheck size={16} className={graded ? 'text-emerald' : 'text-amber'} /></div>
                      <div className="selector-info-col">
                        <strong className="selector-mod-title">{st.name}</strong>
                        <small className="selector-mod-sub">{mod?.title || sub.moduleId}</small>
                        <small className="selector-status">{graded ? `Nilai: ${sub.grade}/100` : 'Menunggu Review'}</small>
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="poe-submission-detail-pane">
                {currentPoeRecord && (
                  <div className="poe-review-card">
                    <div className="review-card-header">
                      <div>
                        <span className="review-badge-modul">{currentModuleInfo?.badge || 'Modul'}: {currentModuleInfo?.title}</span>
                        <h3 className="review-student-name">Siswa: <strong>{getStudentIdentity(currentPoeRecord).name}</strong></h3>
                        <small className="review-meta-time">{getStudentIdentity(currentPoeRecord).email}</small>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="review-score-stamp">
                          <CheckCircle2 size={16} className="text-emerald" />
                          <span>{currentPoeRecord.grade != null ? `Terverifikasi (${currentPoeRecord.grade})` : 'Menunggu Review'}</span>
                        </div>
                        <button type="button" onClick={() => handleDeletePoe(currentPoeRecord)} style={S.dangerBtn}>
                          <Trash2 size={14} /><span>Hapus</span>
                        </button>
                      </div>
                    </div>

                    <div className="poe-review-step-box predict">
                      <div className="review-step-header"><span className="step-badge predict">1. PREDICT (Dugaan Awal)</span></div>
                      <div className="review-step-content"><p className="student-written-text">{currentPoeRecord.predictText || '(Kosong)'}</p></div>
                    </div>

                    <div className="poe-review-step-box observe">
                      <div className="review-step-header"><span className="step-badge observe">2. OBSERVE (Catatan Pengamatan)</span></div>
                      <div className="review-step-content"><p className="student-written-text">{currentPoeRecord.observeNotes || '(Kosong)'}</p></div>
                    </div>

                    <div className="poe-review-step-box explain">
                      <div className="review-step-header"><span className="step-badge explain">3. EXPLAIN (Penjelasan Ilmiah)</span></div>
                      <div className="review-step-content"><p className="student-written-text highlight">{currentPoeRecord.explainText || '(Kosong)'}</p></div>
                    </div>

                    <form onSubmit={handleSavePoeGrading} className="guru-feedback-editor-box">
                      <div className="feedback-header"><MessageSquare size={16} className="text-coral" /><strong>Penilaian & Umpan Balik Guru:</strong></div>
                      <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: '12px', margin: '10px 0' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: '4px' }}>Nilai (0–100)</label>
                          <input type="number" min="0" max="100" placeholder="85" value={poeGradeInput} onChange={(e) => setPoeGradeInput(e.target.value)} style={S.input} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, marginBottom: '4px' }}>Catatan Umpan Balik</label>
                          <textarea rows={2} placeholder="Tuliskan masukan untuk siswa..." value={poeFeedbackInput} onChange={(e) => setPoeFeedbackInput(e.target.value)} style={S.input} />
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button type="submit" disabled={isSavingPoeGrade} style={S.saveBtn}>
                          <Save size={15} /><span>{isSavingPoeGrade ? 'Menyimpan...' : 'Simpan Nilai & Verifikasi'}</span>
                        </button>
                        {poeSaveMessage && <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#059669' }}>{poeSaveMessage}</span>}
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'evaluasi' && renderQuizSection(
        evaluasiQuizzes, selectedEvalAttempt, setSelectedEvalId, kuisEvaluasiList, 'Kuis Evaluasi',
        'Siswa belum menyelesaikan Kuis Evaluasi Akhir (10 soal).'
      )}

      {activeTab === 'rekap' && (
        <div className="panel-guru-card-wrap">
          <div className="card-section-header">
            <div className="header-title-row"><ClipboardList size={18} className="text-coral" /><h2 className="section-title">Rekapitulasi Nilai Kelas</h2></div>
            <button type="button" onClick={handleDownloadCsv} disabled={classRecapRows.length === 0} style={S.csvBtn}>
              <Download size={15} /><span>Unduh Rekap (.CSV)</span>
            </button>
          </div>

          {classRecapRows.length > 0 ? (
            <div className="table-responsive-wrap">
              <table className="guru-submissions-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Nama Siswa</th>
                    <th>Diagnostik</th>
                    <th>Modul POE</th>
                    <th>Nilai POE</th>
                    <th>Evaluasi</th>
                    <th>Status (KKM 70)</th>
                  </tr>
                </thead>
                <tbody>
                  {classRecapRows.map((row, idx) => {
                    const passed = row.evalScore !== null && row.evalScore >= 70
                    return (
                      <tr key={row.key} className="submission-row">
                        <td><strong>{idx + 1}</strong></td>
                        <td>
                          <div className="student-profile-cell">
                            <div className="student-avatar-initial">{(row.name[0] || 'S').toUpperCase()}</div>
                            <div className="student-info-col"><strong>{row.name}</strong><small>{row.email}</small></div>
                          </div>
                        </td>
                        <td><strong>{row.diagScore !== null ? `${row.diagScore}%` : '-'}</strong></td>
                        <td><span className="activity-pill">{row.moduleCount} / 3 Modul</span></td>
                        <td><strong>{row.avgPoe !== null ? row.avgPoe : '-'}</strong></td>
                        <td>
                          <span className={`score-pill ${row.evalScore === null ? '' : passed ? 'pass' : 'fail'}`}>
                            {row.evalScore !== null ? `${row.evalScore}%` : '-'}
                          </span>
                        </td>
                        <td>
                          <span className={`sync-indicator-pill ${row.evalScore === null ? 'lokal' : passed ? 'terkirim' : 'fail'}`}>
                            {row.evalScore === null ? 'Belum Evaluasi' : passed ? 'Tuntas' : 'Perlu Pengayaan'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="guru-empty-state">
              <Users size={40} className="empty-icon text-muted" />
              <h3>Belum Ada Data Rekapitulasi</h3>
              <p>Data nilai siswa akan terkumpul otomatis di tabel ini.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
