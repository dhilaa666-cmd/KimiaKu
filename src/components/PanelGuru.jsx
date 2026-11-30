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
import { kuisDiagnostik5Soal } from '../data/kuisDiagnostikData'
import { kuisDiagnostik as kuisEvaluasi10Soal } from '../data/lajuReaksiData'
import { MODULES_DATA } from '../data/modulesData'
import { checkIsTeacher } from '../lib/authConfig'

export { getStudentIdentity }

const diagBank = Array.isArray(kuisDiagnostik5Soal) ? kuisDiagnostik5Soal.slice(0, 5) : []
const evalBank = Array.isArray(kuisEvaluasi10Soal) ? kuisEvaluasi10Soal : []

const MODULE_SLOTS = (Array.isArray(MODULES_DATA) && MODULES_DATA.length >= 3
  ? MODULES_DATA.slice(0, 3)
  : [
    { id: 'faktor-laju', title: 'Faktor-Faktor Laju Reaksi' },
    { id: 'teori-tumbukan', title: 'Teori Tumbukan & Energi Aktivasi' },
    { id: 'makroskopis-fenomena', title: 'Tampilan Makroskopis & Fenomena Laju' }
  ]
).map((m, idx) => ({
  id: m.id,
  shortLabel: `Modul ${idx + 1}`,
  title: m.title,
  poeScenario: m.poeScenario || null
}))

function isGuestRecord(rec) {
  if (!rec) return true
  if (rec.isGuest === true) return true
  const owner = String(rec.ownerId || rec.uid || rec.userId || '').toLowerCase()
  if (owner === 'guest' || owner === 'guest-user' || owner.startsWith('guest')) return true

  const identity = getStudentIdentity(rec) || {}
  const name = String(identity.name || '').trim().toLowerCase()
  const email = String(identity.email || '').trim().toLowerCase()

  if (name === 'siswa tamu' || name === 'tamu') return true
  if (email.includes('mode tamu') || email === 'guest' || email === 'tamu') return true
  return false
}

function getQuizCategory(quiz) {
  if (!quiz) return 'evaluasi'

  if (quiz.answers && typeof quiz.answers === 'object') {
    const keys = Object.keys(quiz.answers)
    if (keys.length > 5) return 'evaluasi'
    if (keys.some((k) => /^kuis-([6-9]|10)$/.test(String(k)))) return 'evaluasi'
  }
  if (Number(quiz.totalQuestions) > 5) return 'evaluasi'

  const explicit = String(
    quiz.quizType || quiz.type || quiz.kind || quiz.activityId || quiz.moduleId || ''
  ).toLowerCase()
  if (explicit.includes('eval')) return 'evaluasi'
  if (explicit.includes('diag')) return 'diagnostik'

  const idStr = String(quiz.id || '').toLowerCase()
  const titleStr = String(quiz.activity || quiz.quizTitle || quiz.title || '').toLowerCase()
  if (idStr.includes('eval') || titleStr.includes('evaluasi')) return 'evaluasi'
  if (idStr.includes('diag') || titleStr.includes('diagnostik')) return 'diagnostik'

  if (Number(quiz.totalQuestions) === 5) return 'diagnostik'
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
  const [selectedStudentKey, setSelectedStudentKey] = useState(null)
  const [selectedPoeModuleId, setSelectedPoeModuleId] = useState(MODULE_SLOTS[0].id)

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
      const qSubs = (quizRes?.submissions || []).filter((q) => !isGuestRecord(q))
      const pSubs = (poeRes?.submissions || []).filter((p) => !isGuestRecord(p))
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
    () => quizList.filter((q) => q && !isGuestRecord(q) && (q.isSubmitted || typeof q.score === 'number')),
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
    () =>
      poeList.filter(
        (p) =>
          p &&
          !isGuestRecord(p) &&
          (p.isSubmitted || p.predictText || p.observeNotes || p.explainText)
      ),
    [poeList]
  )

  // Kelompokkan kiriman POE per Siswa agar tidak berulang di sidebar
  const poeStudentsList = useMemo(() => {
    const map = new Map()
    submittedPoeList.forEach((sub) => {
      const st = getStudentIdentity(sub)
      const key = (st.email || st.name || sub.ownerId || 'unknown').toLowerCase()
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: st.name,
          email: st.email,
          ownerId: sub.ownerId,
          recordsByModule: {}
        })
      }
      const entry = map.get(key)
      const modId = String(sub.moduleId || MODULE_SLOTS[0].id)
      entry.recordsByModule[modId] = sub
    })
    return Array.from(map.values())
  }, [submittedPoeList])

  const selectedStudentGroup =
    poeStudentsList.find((s) => s.key === selectedStudentKey) || poeStudentsList[0] || null

  const currentPoeRecord = selectedStudentGroup
    ? selectedStudentGroup.recordsByModule[selectedPoeModuleId] || null
    : null

  const currentModuleSlot =
    MODULE_SLOTS.find((m) => m.id === selectedPoeModuleId) || MODULE_SLOTS[0]

  // Pilih otomatis modul pertama yang sudah diisi siswa saat berganti siswa
  const handleSelectPoeStudent = (studentGroup) => {
    setSelectedStudentKey(studentGroup.key)
    if (!studentGroup.recordsByModule[selectedPoeModuleId]) {
      const firstAvailable = MODULE_SLOTS.find((m) => studentGroup.recordsByModule[m.id])
      if (firstAvailable) setSelectedPoeModuleId(firstAvailable.id)
    }
  }

  useEffect(() => {
    if (currentPoeRecord) {
      setPoeGradeInput(
        currentPoeRecord.grade !== null && currentPoeRecord.grade !== undefined
          ? String(currentPoeRecord.grade)
          : ''
      )
      setPoeFeedbackInput(currentPoeRecord.feedback || '')
      setPoeSaveMessage('')
    } else {
      setPoeGradeInput('')
      setPoeFeedbackInput('')
      setPoeSaveMessage('')
    }
  }, [currentPoeRecord?.id, selectedStudentGroup?.key, selectedPoeModuleId])

  const classRecapRows = useMemo(() => {
    const map = new Map()
    const getRow = (rec) => {
      const id = getStudentIdentity(rec)
      const key = (id.email || id.name || 'anon').toLowerCase()
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: id.name,
          email: id.email,
          diagScore: null,
          evalScore: null,
          modules: new Set(),
          poeGrades: []
        })
      }
      return map.get(key)
    }
    diagnostikQuizzes.forEach((q) => {
      const r = getRow(q)
      if (typeof q.score === 'number')
        r.diagScore = r.diagScore === null ? q.score : Math.max(r.diagScore, q.score)
    })
    evaluasiQuizzes.forEach((q) => {
      const r = getRow(q)
      if (typeof q.score === 'number')
        r.evalScore = r.evalScore === null ? q.score : Math.max(r.evalScore, q.score)
    })
    submittedPoeList.forEach((p) => {
      const r = getRow(p)
      if (p.moduleId) r.modules.add(p.moduleId)
      if (typeof p.grade === 'number') r.poeGrades.push(p.grade)
    })
    return Array.from(map.values()).map((r) => ({
      ...r,
      moduleCount: Math.min(3, r.modules.size),
      avgPoe:
        r.poeGrades.length > 0
          ? Math.round(r.poeGrades.reduce((a, b) => a + b, 0) / r.poeGrades.length)
          : null
    }))
  }, [diagnostikQuizzes, evaluasiQuizzes, submittedPoeList])

  if (!isTeacher) {
    return (
      <div className="isolated-page-view access-denied-view">
        <div className="access-denied-card">
          <div className="access-denied-icon-wrap">
            <ShieldAlert size={36} color="#E11D48" />
          </div>
          <h2 className="access-denied-title">Akses Ditolak: Khusus Guru</h2>
          <p className="access-denied-desc">
            Halaman Panel Guru ini hanya dapat diakses oleh akun Guru resmi KimiaKu.
          </p>
          <button type="button" className="btn-access-denied-back" onClick={onBackToDashboard}>
            Kembali ke Beranda
          </button>
        </div>
      </div>
    )
  }

  const avgEvaluasiScore =
    evaluasiQuizzes.length > 0
      ? Math.round(
        evaluasiQuizzes.reduce(
          (acc, c) => acc + (typeof c.score === 'number' ? c.score : 0),
          0
        ) / evaluasiQuizzes.length
      )
      : null

  const selectedDiagAttempt =
    diagnostikQuizzes.find((q) => q.id === selectedDiagId) || diagnostikQuizzes[0] || null
  const selectedEvalAttempt =
    evaluasiQuizzes.find((q) => q.id === selectedEvalId) || evaluasiQuizzes[0] || null

  const handleDeleteQuiz = async (quiz) => {
    if (!window.confirm(`Hapus data kuis milik "${getStudentIdentity(quiz).name}" (${quiz.id})?`))
      return
    await deleteQuizSubmissionFromCloudAndLocal(quiz.id, quiz.ownerId)
    await loadClassSubmissions()
  }

  const handleDeletePoe = async (poe) => {
    if (
      !poe ||
      !window.confirm(
        `Hapus jawaban ${currentModuleSlot.shortLabel} milik "${getStudentIdentity(poe).name}"?`
      )
    )
      return
    await deletePoeSubmissionFromCloudAndLocal(poe.id, poe.ownerId, poe.moduleId)
    await loadClassSubmissions()
  }

  const handleResetAllClassData = async () => {
    if (
      !window.confirm(
        'PERINGATAN: Hapus SELURUH data uji coba Kuis & POE siswa dari Firestore dan browser ini?'
      )
    )
      return
    setIsResetting(true)
    try {
      await resetAllClassTestSubmissions()
      setSelectedDiagId(null)
      setSelectedEvalId(null)
      setSelectedStudentKey(null)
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
    const headers = [
      'No',
      'Nama Siswa',
      'Email',
      'Skor Diagnostik (%)',
      'Modul POE',
      'Rata-rata POE',
      'Skor Evaluasi (%)',
      'Status'
    ]
    const rows = classRecapRows.map((r, i) =>
      [
        i + 1,
        `"${String(r.name || '').replace(/"/g, '""')}"`,
        `"${String(r.email || '').replace(/"/g, '""')}"`,
        r.diagScore ?? '-',
        `"${r.moduleCount}/3 Modul"`,
        r.avgPoe ?? '-',
        r.evalScore ?? '-',
        `"${r.evalScore === null ? 'Belum Evaluasi' : r.evalScore >= 70 ? 'Tuntas' : 'Perlu Pengayaan'}"`
      ].join(',')
    )
    const blob = new Blob(['\uFEFF' + [headers.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;'
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Rekap_Nilai_KimiaKu_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const resolveQuestionBankForAttempt = (attempt, defaultBank) => {
    if (!attempt || !attempt.answers || typeof attempt.answers !== 'object') {
      return defaultBank
    }
    const answerKeys = Object.keys(attempt.answers)
    if (answerKeys.length === 0) return defaultBank

    // 1. Cek kecocokan langsung dengan bank soal bawaan (diag-1..5 atau kuis-1..10)
    const hasMatchInDefault = defaultBank.some((s) => answerKeys.includes(String(s.id)))
    if (hasMatchInDefault) return defaultBank

    // 2. Fallback untuk rekaman diagnostik lama (23/11/26) yang memakai ID kuis-1..kuis-5
    const matchedEvalQuestions = evalBank.filter((s) => answerKeys.includes(String(s.id)))
    if (matchedEvalQuestions.length > 0) return matchedEvalQuestions

    // 3. Fallback jika kunci tersimpan sebagai indeks angka ('0'..'4' atau '1'..'5')
    if (answerKeys.every((k) => /^\d+$/.test(String(k)))) {
      const targetPool = answerKeys.length <= 5 ? evalBank.slice(0, 5) : evalBank
      return targetPool.map((s, i) => ({
        ...s,
        _fallbackKey: answerKeys.includes('0') ? String(i) : String(i + 1)
      }))
    }

    return defaultBank
  }

  const renderQuizSection = (items, selectedAttempt, onSelect, questionBank, label, emptyMsg) => {
    const activeBank = resolveQuestionBankForAttempt(selectedAttempt, questionBank)
    const pts = activeBank.length > 0 ? Math.round(100 / activeBank.length) : 10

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
                          <div className="student-avatar-initial">
                            {(st.name[0] || 'S').toUpperCase()}
                          </div>
                          <div className="student-info-col">
                            <strong>{st.name}</strong>
                            <small>{st.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <code className="attempt-code">{quiz.id}</code>
                      </td>
                      <td>
                        <span className="activity-pill">{label}</span>
                      </td>
                      <td>
                        <span
                          className={`score-pill ${typeof quiz.score === 'number' && quiz.score >= 70 ? 'pass' : 'fail'
                            }`}
                        >
                          {typeof quiz.score === 'number' ? `${quiz.score}%` : '-'}
                        </span>
                      </td>
                      <td>
                        <div className="time-cell">
                          <Clock size={13} />
                          <span>
                            {quiz.completedAt
                              ? new Date(quiz.completedAt).toLocaleString('id-ID', {
                                dateStyle: 'short',
                                timeStyle: 'short'
                              })
                              : '-'}{' '}
                            WIB
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`sync-indicator-pill ${quiz.isFromCloud ? 'terkirim' : 'lokal'
                            }`}
                        >
                          {quiz.isFromCloud ? 'Cloud' : quiz.syncStatus || 'Lokal'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className={`btn-open-detail ${isSel ? 'active' : ''}`}
                            onClick={() => onSelect(quiz.id)}
                          >
                            {isSel ? 'Ditinjau' : 'Rincian'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteQuiz(quiz)}
                            style={S.dangerBtn}
                            title="Hapus data ini"
                          >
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
                  Rincian ({label}): {getStudentIdentity(selectedAttempt).name} (
                  {selectedAttempt.score ?? 0}%)
                </h3>
              </div>
              <span className="header-tag">ID: {selectedAttempt.id}</span>
            </div>

            <div className="guru-answers-grid">
              {activeBank.map((soal, idx) => {
                const choice =
                  selectedAttempt.answers?.[soal.id] ??
                  (soal._fallbackKey !== undefined
                    ? selectedAttempt.answers?.[soal._fallbackKey]
                    : undefined)
                const targetKey = soal.jawabanBenar || soal.kunci
                const ok = choice === targetKey
                return (
                  <div
                    key={soal.id}
                    className={`guru-answer-item ${ok ? 'correct' : 'incorrect'}`}
                  >
                    <div className="answer-item-header">
                      <span className="question-num-tag">
                        Nomor {idx + 1} • {soal.faktor || soal.kategori || label}
                      </span>
                      <span className={`eval-badge ${ok ? 'eval-pass' : 'eval-fail'}`}>
                        {ok ? (
                          <>
                            <CheckCircle2 size={14} />
                            <span>Benar (+{pts})</span>
                          </>
                        ) : (
                          <>
                            <XCircle size={14} />
                            <span>Salah (0)</span>
                          </>
                        )}
                      </span>
                    </div>
                    <p className="question-excerpt">{soal.pertanyaan}</p>
                    <div className="answer-comparison-box">
                      <div className="comp-row">
                        <span>Pilihan Siswa:</span>
                        <strong className={ok ? 'text-emerald' : 'text-red'}>
                          {choice ?? 'Tidak Dijawab'}
                        </strong>
                      </div>
                      <div className="comp-row">
                        <span>Kunci Jawaban:</span>
                        <strong>Opsi {targetKey}</strong>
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
          <ArrowLeft size={18} />
          <span>Kembali ke Beranda</span>
        </button>

        <div className="topbar-right-cluster">
          <button
            type="button"
            className={`btn-guru-unlock-all ${isTeacherUnlocked ? 'active-unlocked' : ''}`}
            onClick={() => onUnlockAllModules && onUnlockAllModules()}
          >
            {isTeacherUnlocked ? (
              <>
                <Check size={14} className="text-emerald" />
                <span>Mode Preview Aktif</span>
              </>
            ) : (
              <>
                <Unlock size={14} />
                <span>Buka Semua Kunci</span>
              </>
            )}
          </button>

          <div className={`guru-source-pill ${dataSource === 'cloud' ? 'cloud' : 'local'}`}>
            {dataSource === 'cloud' ? (
              <>
                <Cloud size={14} className="text-emerald" />
                <span>Cloud Firestore</span>
              </>
            ) : (
              <>
                <Database size={14} className="text-amber" />
                <span>Lokal</span>
              </>
            )}
          </div>

          <button
            type="button"
            className="btn-guru-refresh"
            onClick={loadClassSubmissions}
            disabled={isLoading}
          >
            <RotateCw size={14} className={isLoading ? 'spin' : ''} />
            <span>{isLoading ? 'Memuat...' : 'Segarkan'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetAllClassData}
            disabled={isResetting}
            style={S.dangerBtn}
          >
            <Trash2 size={14} />
            <span>{isResetting ? 'Mereset...' : 'Reset Data Uji Coba'}</span>
          </button>

          <div className="panel-guru-badge">
            <GraduationCap size={16} />
            <span>Panel Guru • Fase F</span>
          </div>
        </div>
      </div>

      <div className="panel-guru-hero-card">
        <div className="guru-hero-info">
          <div className="guru-role-pill">
            <Users size={14} />
            <span>Asesmen Kelas Kimia Fase F</span>
          </div>
          <h1 className="guru-hero-title">Evaluasi Hasil Kuis & Tugas Sintaks POE</h1>
          <p className="guru-hero-desc">
            Pantau konsepsi awal pada <strong>Kuis Diagnostik (5 Soal)</strong>, periksa & nilai tugas <strong>Modul 1–3 POE</strong> per siswa, serta rekap ketuntasan <strong>Kuis Evaluasi (10 Soal)</strong>.
          </p>
        </div>

        <div className="guru-hero-stats">
          <div className="guru-stat-box">
            <span className="stat-num">{diagnostikQuizzes.length}</span>
            <span className="stat-label">Diagnostik</span>
          </div>
          <div className="guru-stat-box">
            <span className="stat-num">{poeStudentsList.length}</span>
            <span className="stat-label">Siswa POE</span>
          </div>
          <div className="guru-stat-box">
            <span className="stat-num">{evaluasiQuizzes.length}</span>
            <span className="stat-label">Evaluasi</span>
          </div>
          <div className="guru-stat-box">
            <span className="stat-num">
              {avgEvaluasiScore !== null ? `${avgEvaluasiScore}%` : '-'}
            </span>
            <span className="stat-label">Rata-rata Evaluasi</span>
          </div>
        </div>
      </div>

      <div className="guru-section-tabs" style={{ flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`guru-tab-btn ${activeTab === 'diagnostik' ? 'active' : ''}`}
          onClick={() => setActiveTab('diagnostik')}
        >
          <FileText size={16} />
          <span>1. Kuis Diagnostik ({diagnostikQuizzes.length})</span>
        </button>
        <button
          type="button"
          className={`guru-tab-btn ${activeTab === 'poe' ? 'active' : ''}`}
          onClick={() => setActiveTab('poe')}
        >
          <Atom size={16} />
          <span>2. Jawaban Sintaks POE ({poeStudentsList.length} Siswa)</span>
        </button>
        <button
          type="button"
          className={`guru-tab-btn ${activeTab === 'evaluasi' ? 'active' : ''}`}
          onClick={() => setActiveTab('evaluasi')}
        >
          <Award size={16} />
          <span>3. Kuis Evaluasi ({evaluasiQuizzes.length})</span>
        </button>
        <button
          type="button"
          className={`guru-tab-btn ${activeTab === 'rekap' ? 'active' : ''}`}
          onClick={() => setActiveTab('rekap')}
        >
          <ClipboardList size={16} />
          <span>4. Rekap Nilai Kelas ({classRecapRows.length})</span>
        </button>
      </div>

      {activeTab === 'diagnostik' &&
        renderQuizSection(
          diagnostikQuizzes,
          selectedDiagAttempt,
          setSelectedDiagId,
          diagBank,
          'Kuis Diagnostik',
          'Siswa belum menyelesaikan Kuis Diagnostik (5 soal konsepsi awal).'
        )}

      {/* ========================================================
          TAB 2: JAWABAN SINTAKS POE (DIKELOMPOKKAN PER SISWA + TAB MODUL 1, 2, 3)
          ======================================================== */}
      {activeTab === 'poe' && (
        <div className="panel-guru-card-wrap">
          <div className="card-section-header">
            <div className="header-title-row">
              <Atom size={18} className="text-coral" />
              <h2 className="section-title">Penilaian Tugas Sintaks POE Per Siswa</h2>
            </div>
            <span className="header-tag">Pilih Siswa → Pilih Modul 1 / 2 / 3</span>
          </div>

          {poeStudentsList.length === 0 ? (
            <div className="guru-empty-state">
              <Sparkles size={40} className="empty-icon text-muted" />
              <h3>Belum Ada Tugas POE yang Dikirimkan</h3>
              <p>Kiriman jawaban Predict–Observe–Explain siswa akan muncul di sini.</p>
            </div>
          ) : (
            <div className="guru-poe-view-layout">
              {/* Daftar Kiri: 1 Kartu per Siswa */}
              <div className="poe-submissions-sidebar">
                <span className="sidebar-list-label">
                  Daftar Siswa ({poeStudentsList.length} Orang):
                </span>
                {poeStudentsList.map((stGroup) => {
                  const isActiveStudent = selectedStudentGroup?.key === stGroup.key
                  const doneCount = MODULE_SLOTS.filter(
                    (m) => Boolean(stGroup.recordsByModule[m.id])
                  ).length
                  const gradedCount = MODULE_SLOTS.filter((m) => {
                    const rec = stGroup.recordsByModule[m.id]
                    return rec && rec.grade !== null && rec.grade !== undefined && rec.grade !== ''
                  }).length

                  return (
                    <button
                      key={stGroup.key}
                      type="button"
                      className={`poe-mod-selector-btn ${isActiveStudent ? 'active' : ''} submitted`}
                      onClick={() => handleSelectPoeStudent(stGroup)}
                    >
                      <div className="selector-icon-col">
                        <CheckCheck
                          size={16}
                          className={gradedCount === doneCount ? 'text-emerald' : 'text-amber'}
                        />
                      </div>
                      <div className="selector-info-col">
                        <strong className="selector-mod-title">{stGroup.name}</strong>
                        <small className="selector-mod-sub">
                          Terisi: {doneCount}/3 Modul • Dinilai: {gradedCount}/{doneCount}
                        </small>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Panel Kanan: Tab Modul 1, Modul 2, Modul 3 + Form Penilaian */}
              <div className="poe-submission-detail-pane">
                {selectedStudentGroup && (
                  <div className="poe-review-card">
                    <div className="review-card-header" style={{ marginBottom: '12px' }}>
                      <div>
                        <h3 className="review-student-name">
                          Siswa: <strong>{selectedStudentGroup.name}</strong>
                        </h3>
                        <small className="review-meta-time">{selectedStudentGroup.email}</small>
                      </div>
                    </div>

                    {/* 3 Sub-Tab Modul 1, Modul 2, Modul 3 */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '8px',
                        marginBottom: '16px'
                      }}
                    >
                      {MODULE_SLOTS.map((slot) => {
                        const rec = selectedStudentGroup.recordsByModule[slot.id]
                        const isSelectedMod = selectedPoeModuleId === slot.id
                        const hasGrade =
                          rec && rec.grade !== null && rec.grade !== undefined && rec.grade !== ''

                        let statusText = 'Belum Mengisi'
                        let statusColor = '#94a3b8'
                        if (rec) {
                          statusText = hasGrade ? `Nilai: ${rec.grade}` : 'Perlu Review'
                          statusColor = hasGrade ? '#059669' : '#d97706'
                        }

                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => setSelectedPoeModuleId(slot.id)}
                            style={{
                              textAlign: 'left',
                              padding: '10px 12px',
                              borderRadius: '10px',
                              border: isSelectedMod
                                ? '2px solid #e11d48'
                                : '1px solid #e2e8f0',
                              background: isSelectedMod ? '#fff1f2' : '#f8fafc',
                              cursor: 'pointer'
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '2px'
                              }}
                            >
                              <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>
                                {slot.shortLabel}
                              </strong>
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  color: statusColor
                                }}
                              >
                                {statusText}
                              </span>
                            </div>
                            <div
                              style={{
                                fontSize: '0.75rem',
                                color: '#64748b',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                            >
                              {slot.title}
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    {currentPoeRecord ? (
                      <>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '12px',
                            flexWrap: 'wrap',
                            gap: '8px'
                          }}
                        >
                          <span className="review-badge-modul">
                            {currentModuleSlot.shortLabel}: {currentModuleSlot.title}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="review-score-stamp">
                              <CheckCircle2 size={16} className="text-emerald" />
                              <span>
                                {currentPoeRecord.grade != null
                                  ? `Terverifikasi (${currentPoeRecord.grade})`
                                  : 'Menunggu Review'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeletePoe(currentPoeRecord)}
                              style={S.dangerBtn}
                            >
                              <Trash2 size={14} />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </div>

                        <div className="poe-review-step-box predict">
                          <div className="review-step-header">
                            <span className="step-badge predict">1. PREDICT (Dugaan Awal)</span>
                          </div>
                          <div className="review-step-content">
                            {(() => {
                              const choiceId =
                                currentPoeRecord.predictChoiceId ||
                                currentPoeRecord.predictChoice ||
                                ''
                              const predictions =
                                currentModuleSlot?.poeScenario?.predictions || []
                              const matchedOpt = choiceId
                                ? predictions.find((p) => String(p.id) === String(choiceId))
                                : null
                              const choiceLabel = matchedOpt
                                ? matchedOpt.text
                                : choiceId || '(Siswa tidak memilih opsi hipotesis)'
                              const rawCorrect =
                                matchedOpt?.isCorrect ??
                                matchedOpt?.correct ??
                                matchedOpt?.benar
                              const hasCorrectFlag = typeof rawCorrect === 'boolean'

                              return (
                                <div
                                  style={{
                                    marginBottom: '10px',
                                    padding: '10px 12px',
                                    borderRadius: '8px',
                                    background: '#fffbeb',
                                    border: '1px solid #fde68a'
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: '8px',
                                      marginBottom: '4px',
                                      flexWrap: 'wrap'
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: '0.76rem',
                                        fontWeight: 700,
                                        color: '#92400e'
                                      }}
                                    >
                                      Pilihan Hipotesis Awal:
                                    </span>
                                    {matchedOpt && hasCorrectFlag && (
                                      <span
                                        style={{
                                          fontSize: '0.72rem',
                                          fontWeight: 700,
                                          padding: '2px 8px',
                                          borderRadius: '999px',
                                          background: rawCorrect ? '#dcfce7' : '#fee2e2',
                                          color: rawCorrect ? '#166534' : '#991b1b'
                                        }}
                                      >
                                        {rawCorrect ? 'Hipotesis Tepat' : 'Hipotesis Kurang Tepat'}
                                      </span>
                                    )}
                                  </div>
                                  <p
                                    style={{
                                      margin: 0,
                                      fontSize: '0.86rem',
                                      fontWeight: 600,
                                      color: '#1e293b'
                                    }}
                                  >
                                    {choiceLabel}
                                  </p>
                                </div>
                              )
                            })()}

                            <div>
                              <span
                                style={{
                                  display: 'block',
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                  color: '#64748b',
                                  marginBottom: '4px'
                                }}
                              >
                                Alasan / Dugaan Tertulis Siswa:
                              </span>
                              <p className="student-written-text">
                                {currentPoeRecord.predictText || '(Kosong)'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="poe-review-step-box observe">
                          <div className="review-step-header">
                            <span className="step-badge observe">
                              2. OBSERVE (Catatan Pengamatan)
                            </span>
                          </div>
                          <div className="review-step-content">
                            <p className="student-written-text">
                              {currentPoeRecord.observeNotes || '(Kosong)'}
                            </p>
                          </div>
                        </div>

                        <div className="poe-review-step-box explain">
                          <div className="review-step-header">
                            <span className="step-badge explain">
                              3. EXPLAIN (Penjelasan Ilmiah)
                            </span>
                          </div>
                          <div className="review-step-content">
                            <p className="student-written-text highlight">
                              {currentPoeRecord.explainText || '(Kosong)'}
                            </p>
                          </div>
                        </div>

                        <form onSubmit={handleSavePoeGrading} className="guru-feedback-editor-box">
                          <div className="feedback-header">
                            <MessageSquare size={16} className="text-coral" />
                            <strong>
                              Penilaian & Umpan Balik ({currentModuleSlot.shortLabel}):
                            </strong>
                          </div>
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: '130px 1fr',
                              gap: '12px',
                              margin: '10px 0'
                            }}
                          >
                            <div>
                              <label
                                style={{
                                  display: 'block',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  marginBottom: '4px'
                                }}
                              >
                                Nilai (0–100)
                              </label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                placeholder="85"
                                value={poeGradeInput}
                                onChange={(e) => setPoeGradeInput(e.target.value)}
                                style={S.input}
                              />
                            </div>
                            <div>
                              <label
                                style={{
                                  display: 'block',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  marginBottom: '4px'
                                }}
                              >
                                Catatan Umpan Balik
                              </label>
                              <textarea
                                rows={2}
                                placeholder="Tuliskan masukan untuk siswa..."
                                value={poeFeedbackInput}
                                onChange={(e) => setPoeFeedbackInput(e.target.value)}
                                style={S.input}
                              />
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <button type="submit" disabled={isSavingPoeGrade} style={S.saveBtn}>
                              <Save size={15} />
                              <span>
                                {isSavingPoeGrade
                                  ? 'Menyimpan...'
                                  : `Simpan Nilai ${currentModuleSlot.shortLabel}`}
                              </span>
                            </button>
                            {poeSaveMessage && (
                              <span
                                style={{
                                  fontSize: '0.84rem',
                                  fontWeight: 600,
                                  color: '#059669'
                                }}
                              >
                                {poeSaveMessage}
                              </span>
                            )}
                          </div>
                        </form>
                      </>
                    ) : (
                      <div className="guru-empty-state" style={{ padding: '28px 16px' }}>
                        <Sparkles size={32} className="empty-icon text-muted" />
                        <h3>
                          {selectedStudentGroup.name} Belum Mengirimkan{' '}
                          {currentModuleSlot.shortLabel}
                        </h3>
                        <p>
                          Pilih tab modul lain di atas yang bertanda <strong>Perlu Review</strong>{' '}
                          atau <strong>Nilai</strong> untuk memeriksa pekerjaan siswa ini.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'evaluasi' &&
        renderQuizSection(
          evaluasiQuizzes,
          selectedEvalAttempt,
          setSelectedEvalId,
          evalBank,
          'Kuis Evaluasi',
          'Siswa belum menyelesaikan Kuis Evaluasi Akhir (10 soal).'
        )}

      {activeTab === 'rekap' && (
        <div className="panel-guru-card-wrap">
          <div className="card-section-header">
            <div className="header-title-row">
              <ClipboardList size={18} className="text-coral" />
              <h2 className="section-title">Rekapitulasi Nilai Kelas</h2>
            </div>
            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={classRecapRows.length === 0}
              style={S.csvBtn}
            >
              <Download size={15} />
              <span>Unduh Rekap (.CSV)</span>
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
                        <td>
                          <strong>{idx + 1}</strong>
                        </td>
                        <td>
                          <div className="student-profile-cell">
                            <div className="student-avatar-initial">
                              {(row.name[0] || 'S').toUpperCase()}
                            </div>
                            <div className="student-info-col">
                              <strong>{row.name}</strong>
                              <small>{row.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <strong>{row.diagScore !== null ? `${row.diagScore}%` : '-'}</strong>
                        </td>
                        <td>
                          <span className="activity-pill">{row.moduleCount} / 3 Modul</span>
                        </td>
                        <td>
                          <strong>{row.avgPoe !== null ? row.avgPoe : '-'}</strong>
                        </td>
                        <td>
                          <span
                            className={`score-pill ${row.evalScore === null ? '' : passed ? 'pass' : 'fail'
                              }`}
                          >
                            {row.evalScore !== null ? `${row.evalScore}%` : '-'}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`sync-indicator-pill ${row.evalScore === null ? 'lokal' : passed ? 'terkirim' : 'fail'
                              }`}
                          >
                            {row.evalScore === null
                              ? 'Belum Evaluasi'
                              : passed
                                ? 'Tuntas'
                                : 'Perlu Pengayaan'}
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
