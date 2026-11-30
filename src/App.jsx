import React, { useState, useEffect } from 'react'
import ResponsiveLayout from './components/ResponsiveLayout'
import HeroSection from './components/HeroSection'
import TopicCards from './components/TopicCards'
import ModuleDetailPage from './components/ModuleDetailPage'
import SearchBar from './components/SearchBar'
import FeaturesSection from './components/FeaturesSection'
import KuisLajuReaksi from './components/KuisLajuReaksi'
import KuisDiagnostik from './components/KuisDiagnostik'
import SequentialLockModal from './components/SequentialLockModal'
import PanelGuru from './components/PanelGuru'
import ReferensiSection from './components/ReferensiSection'
import LoginPage from './components/LoginPage'
import OnboardingModal from './components/OnboardingModal'
import { subscribeToAuth, isFirebaseConfigured, getFirebaseConfigStatus } from './lib/firebase'
import { resetQuizStore } from './lib/localStore'
import { checkIsTeacher } from './lib/authConfig'
import { FlaskConical, ShieldAlert, HelpCircle, HardDrive, X } from 'lucide-react'
import { MODULES_DATA } from './data/modulesData'
import './App.css'

const STORAGE_PROGRESS_KEY = 'kimiaku-progres'
const STORAGE_QUIZ_KEY = 'kimiaku-kuis'
const STORAGE_POE_KEY = 'kimiaku-poe'
const STORAGE_PROGRESSION_PREFIX = 'kimiaku-progression-'

/**
 * Membaca progres tahapan berantai (Sequential Unlocking) per akun
 */
function getInitialProgression(accId = 'guest') {
  try {
    const raw = localStorage.getItem(`${STORAGE_PROGRESSION_PREFIX}${accId}`)
    if (raw) {
      const parsed = JSON.parse(raw)
      return {
        diagnostikDone: Boolean(parsed.diagnostikDone),
        modul1Done: Boolean(parsed.modul1Done),
        modul2Done: Boolean(parsed.modul2Done),
        modul3Done: Boolean(parsed.modul3Done),
        evaluasiDone: Boolean(parsed.evaluasiDone)
      }
    }
  } catch (e) {
    console.warn('Gagal membaca progression dari localStorage:', e)
  }

  // Fallback sinkronisasi dari riwayat tersimpan sebelumnya
  let diagDone = false
  try {
    const diagFlag = localStorage.getItem(`kimiaku-diagnostik-completed-${accId}`)
    const diagData = localStorage.getItem(`kimiaku-diagnostik-data-${accId}`)
    diagDone = diagFlag === 'true' || Boolean(diagData && JSON.parse(diagData)?.isSubmitted)
  } catch { }

  let mod1Done = false
  let mod2Done = false
  let mod3Done = false
  try {
    const topicsRaw =
      localStorage.getItem(`${STORAGE_PROGRESS_KEY}-${accId}`) ||
      (accId === 'guest' ? localStorage.getItem(STORAGE_PROGRESS_KEY) : null)
    if (topicsRaw) {
      const topics = JSON.parse(topicsRaw)
      mod1Done = topics.includes('faktor-laju')
      mod2Done = topics.includes('teori-tumbukan')
      mod3Done = topics.includes('makroskopis-fenomena')
    }
  } catch { }

  let evalDone = false
  try {
    const quizRaw =
      localStorage.getItem(`${STORAGE_QUIZ_KEY}-${accId}`) ||
      (accId === 'guest' ? localStorage.getItem(STORAGE_QUIZ_KEY) : null)
    if (quizRaw) {
      const scores = JSON.parse(quizRaw)
      evalDone = typeof scores['faktor-laju'] === 'number' && scores['faktor-laju'] > 0
    }
  } catch { }

  return {
    diagnostikDone: diagDone,
    modul1Done: mod1Done,
    modul2Done: mod2Done,
    modul3Done: mod3Done,
    evaluasiDone: evalDone
  }
}

/**
 * Membaca rute aktif dari URL Hash (#/...) atau sessionStorage (Temuan 03-11)
 * Menjaga state halaman siswa tetap bertahan saat halaman di-refresh
 * @returns {{ view: string, moduleId: string | null, moduleTab: string }}
 */
function parseLocationState() {
  if (typeof window !== 'undefined') {
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim()
    if (rawHash) {
      const parts = rawHash.split('/').filter(Boolean)
      const route = parts[0]
      const id = parts[1] || null
      const tab = parts[2] || 'materi'

      if (route === 'modul') {
        return {
          view: 'modul',
          moduleId: id,
          moduleTab: tab
        }
      }
      if (route === 'diagnostik' || route === 'kuis-diagnostik') {
        return { view: 'diagnostik', moduleId: null, moduleTab: 'materi' }
      }
      if (route === 'kuis' || route === 'quiz') {
        return { view: 'kuis', moduleId: null, moduleTab: 'materi' }
      }
      if (route === 'guru' || route === 'panel-guru') {
        return { view: 'guru', moduleId: null, moduleTab: 'materi' }
      }
      if (route === 'referensi' || route === 'pustaka') {
        return { view: 'referensi', moduleId: null, moduleTab: 'materi' }
      }
      if (route === 'dashboard' || route === 'home') {
        return { view: 'dashboard', moduleId: null, moduleTab: 'materi' }
      }
    }

    // Fallback ke sessionStorage jika URL hash kosong
    try {
      const saved = sessionStorage.getItem('kimiaku-active-view-state')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && parsed.view) {
          return {
            view: parsed.view,
            moduleId: parsed.moduleId || null,
            moduleTab: parsed.moduleTab || 'materi'
          }
        }
      }
    } catch (e) {
      console.warn(e)
    }
  }

  return { view: 'dashboard', moduleId: null, moduleTab: 'materi' }
}

/**
 * Menyinkronkan rute aktif ke URL hash dan sessionStorage (Temuan 03-11)
 */
function syncLocationState(view, moduleId, tab) {
  if (typeof window === 'undefined') return
  let hashPath = `/${view}`
  if (view === 'modul' && moduleId) {
    hashPath = `/modul/${moduleId}`
    if (tab && tab !== 'materi') {
      hashPath += `/${tab}`
    }
  }

  try {
    if (window.location.hash !== `#${hashPath}`) {
      window.history.replaceState(null, '', `#${hashPath}`)
    }
    sessionStorage.setItem(
      'kimiaku-active-view-state',
      JSON.stringify({
        view,
        moduleId: view === 'modul' ? moduleId : null,
        moduleTab: tab || 'materi'
      })
    )
  } catch (e) {
    console.warn(e)
  }
}

export default function App() {
  const [completedTopics, setCompletedTopics] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROGRESS_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [quizScores, setQuizScores] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUIZ_KEY)
      return saved ? JSON.parse(saved) : {}
    } catch {
      return {}
    }
  })

  const [poeRecords, setPoeRecords] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_POE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [currentUser, setCurrentUser] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [isGuest, setIsGuest] = useState(() => {
    try {
      return localStorage.getItem('kimiaku-guest-session') === 'true'
    } catch {
      return false
    }
  })
  const [loadedAccount, setLoadedAccount] = useState(null)

  // Temuan 03-11: Inisialisasi posisi halaman dari hash URL / sessionStorage
  const [currentView, setCurrentView] = useState(() => parseLocationState().view)
  const [activeModuleId, setActiveModuleId] = useState(() => parseLocationState().moduleId)
  const [activeModuleTab, setActiveModuleTab] = useState(() => parseLocationState().moduleTab)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false)
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false)

  // State Penguncian Berantai (Strict Sequential Gating)
  const [progression, setProgression] = useState(() => getInitialProgression('guest'))
  const [isDemoUnlocked, setIsDemoUnlocked] = useState(false)
  const [isSequentialLockModalOpen, setIsSequentialLockModalOpen] = useState(false)
  const [lockedTargetStep, setLockedTargetStep] = useState(null)
  const [configBannerDismissed, setConfigBannerDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('kimiaku-hide-config-banner') === 'true'
    } catch {
      return false
    }
  })

  const isTeacher = checkIsTeacher(currentUser)
  const activeView = (currentView === 'guru' && !isTeacher) ? 'dashboard' : currentView

  useEffect(() => {
    // Temuan 03-01: Jika konfigurasi Firebase kosong atau tidak valid,
    // langsung jalankan mode tamu lokal secara otomatis agar aplikasi tidak crash atau tertahan di loading
    if (!isFirebaseConfigured) {
      setIsGuest(true)
      setIsAuthLoading(false)
      setCurrentUser(null)
      try {
        localStorage.setItem('kimiaku-guest-session', 'true')
      } catch (e) {
        console.warn(e)
      }
      return
    }

    const unsubscribe = subscribeToAuth((user) => {
      setCurrentUser(user)
      setIsAuthLoading(false)
      if (user) {
        setIsGuest(false)
        try {
          localStorage.removeItem('kimiaku-guest-session')
        } catch (e) {
          console.warn(e)
        }
      }
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (isAuthLoading) return
    if (!currentUser && !isGuest) return

    const accountIdentifier = currentUser?.uid || currentUser?.email || 'guest'
    const onboardingStorageKey = `kimiaku-onboarding-seen-${accountIdentifier}`

    try {
      const hasSeenOnboarding = localStorage.getItem(onboardingStorageKey)
      if (!hasSeenOnboarding) {
        setIsOnboardingOpen(true)
      }
    } catch (e) {
      console.warn('Gagal membaca status onboarding:', e)
    }
  }, [currentUser, isGuest, isAuthLoading])

  const handleCloseOnboarding = () => {
    setIsOnboardingOpen(false)
    const accountIdentifier = currentUser?.uid || currentUser?.email || 'guest'
    const onboardingStorageKey = `kimiaku-onboarding-seen-${accountIdentifier}`
    try {
      localStorage.setItem(onboardingStorageKey, 'true')
    } catch (e) {
      console.warn('Gagal menyimpan status onboarding:', e)
    }
  }

  // Temuan 03-02: Muat progres topik, nilai kuis, dan POE yang terisolasi per UID akun aktif
  // Mencegah Akun B melihat riwayat progres atau skor milik Akun A saat berganti akun
  useEffect(() => {
    const accId = currentUser?.uid || (isGuest ? 'guest' : 'guest')
    const progressKey = `${STORAGE_PROGRESS_KEY}-${accId}`
    const quizKey = `${STORAGE_QUIZ_KEY}-${accId}`
    const poeKey = `${STORAGE_POE_KEY}-${accId}`

    try {
      const saved = localStorage.getItem(progressKey) || (accId === 'guest' ? localStorage.getItem(STORAGE_PROGRESS_KEY) : null)
      setCompletedTopics(saved ? JSON.parse(saved) : [])
    } catch {
      setCompletedTopics([])
    }

    try {
      const saved = localStorage.getItem(quizKey) || (accId === 'guest' ? localStorage.getItem(STORAGE_QUIZ_KEY) : null)
      setQuizScores(saved ? JSON.parse(saved) : {})
    } catch {
      setQuizScores({})
    }

    try {
      const saved = localStorage.getItem(poeKey) || (accId === 'guest' ? localStorage.getItem(STORAGE_POE_KEY) : null)
      setPoeRecords(saved ? JSON.parse(saved) : [])
    } catch {
      setPoeRecords([])
    }

    try {
      setProgression(getInitialProgression(accId))
    } catch {
      setProgression(getInitialProgression('guest'))
    }

    setLoadedAccount(accId)
  }, [currentUser?.uid, isGuest])

  useEffect(() => {
    const accId = currentUser?.uid || (isGuest ? 'guest' : 'guest')
    if (loadedAccount !== accId) return

    const progressKey = `${STORAGE_PROGRESS_KEY}-${accId}`
    try {
      localStorage.setItem(progressKey, JSON.stringify(completedTopics))
      if (accId === 'guest') {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(completedTopics))
      }
    } catch (e) {
      console.warn('Gagal menyimpan progres ke localStorage:', e)
    }
  }, [completedTopics, loadedAccount])

  useEffect(() => {
    const accId = currentUser?.uid || (isGuest ? 'guest' : 'guest')
    if (loadedAccount !== accId) return

    const quizKey = `${STORAGE_QUIZ_KEY}-${accId}`
    try {
      localStorage.setItem(quizKey, JSON.stringify(quizScores))
      if (accId === 'guest') {
        localStorage.setItem(STORAGE_QUIZ_KEY, JSON.stringify(quizScores))
      }
    } catch (e) {
      console.warn('Gagal menyimpan nilai kuis ke localStorage:', e)
    }
  }, [quizScores, loadedAccount])

  useEffect(() => {
    const accId = currentUser?.uid || (isGuest ? 'guest' : 'guest')
    if (loadedAccount !== accId) return

    const poeKey = `${STORAGE_POE_KEY}-${accId}`
    try {
      localStorage.setItem(poeKey, JSON.stringify(poeRecords))
      if (accId === 'guest') {
        localStorage.setItem(STORAGE_POE_KEY, JSON.stringify(poeRecords))
      }
    } catch (e) {
      console.warn('Gagal menyimpan data POE ke localStorage:', e)
    }
  }, [poeRecords, loadedAccount])

  useEffect(() => {
    const accId = currentUser?.uid || (isGuest ? 'guest' : 'guest')
    if (loadedAccount !== accId) return

    try {
      localStorage.setItem(`${STORAGE_PROGRESSION_PREFIX}${accId}`, JSON.stringify(progression))
      if (accId === 'guest') {
        localStorage.setItem(`${STORAGE_PROGRESSION_PREFIX}guest`, JSON.stringify(progression))
      }
    } catch (e) {
      console.warn('Gagal menyimpan progression ke localStorage:', e)
    }
  }, [progression, loadedAccount])

  // Temuan 03-11: Sinkronisasi URL hash dan sessionStorage saat state rute berubah
  useEffect(() => {
    syncLocationState(currentView, activeModuleId, activeModuleTab)
  }, [currentView, activeModuleId, activeModuleTab])

  // Temuan 03-11: Tangkap navigasi browser (Back/Forward) via hashchange
  useEffect(() => {
    const handleHashChange = () => {
      const state = parseLocationState()
      setCurrentView(state.view)
      setActiveModuleId(state.moduleId)
      setActiveModuleTab(state.moduleTab)
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  // Helper normalisasi ID modul ke format baku kanonikal ('faktor-laju', 'teori-tumbukan', 'makroskopis-fenomena')
  const toCanonicalModuleId = (id) => {
    if (!id || typeof id !== 'string') return null
    const clean = id.toLowerCase().trim()
    if (clean === 'modul-1' || clean === 'faktor-laju') return 'faktor-laju'
    if (clean === 'modul-2' || clean === 'teori-tumbukan') return 'teori-tumbukan'
    if (clean === 'modul-3' || clean === 'makroskopis-fenomena') return 'makroskopis-fenomena'
    return null
  }

  const handleToggleTopic = (topicId) => {
    const canonical = toCanonicalModuleId(topicId)
    if (!canonical) return
    setCompletedTopics((prev) => {
      const currentSet = new Set(prev.map(toCanonicalModuleId).filter(Boolean))
      if (currentSet.has(canonical)) {
        currentSet.delete(canonical)
      } else {
        currentSet.add(canonical)
        if (canonical === 'faktor-laju') setProgression((p) => ({ ...p, modul1Done: true }))
        if (canonical === 'teori-tumbukan') setProgression((p) => ({ ...p, modul2Done: true }))
        if (canonical === 'makroskopis-fenomena') setProgression((p) => ({ ...p, modul3Done: true }))
      }
      return Array.from(currentSet)
    })
  }

  const handleSaveQuizScore = (activityKey, score) => {
    setQuizScores((prev) => ({
      ...prev,
      [activityKey]: Math.max(prev[activityKey] || 0, score)
    }))
    // Hanya modul kanonikal yang dapat dicatat sebagai completedTopics (bukan kuis diagnostik / evaluasi)
    const canonical = toCanonicalModuleId(activityKey)
    if (canonical && score >= 60) {
      setCompletedTopics((prev) => {
        const currentSet = new Set(prev.map(toCanonicalModuleId).filter(Boolean))
        currentSet.add(canonical)
        return Array.from(currentSet)
      })
    }
  }

  const handleCompletePoe = (moduleId) => {
    const canonical = toCanonicalModuleId(moduleId)
    if (!canonical) return

    setPoeRecords((prev) => {
      const currentSet = new Set(prev.map(toCanonicalModuleId).filter(Boolean))
      if (!currentSet.has(canonical)) {
        currentSet.add(canonical)
        if (canonical === 'faktor-laju') setProgression((p) => ({ ...p, modul1Done: true }))
        if (canonical === 'teori-tumbukan') setProgression((p) => ({ ...p, modul2Done: true }))
        if (canonical === 'makroskopis-fenomena') setProgression((p) => ({ ...p, modul3Done: true }))
      }
      return Array.from(currentSet)
    })

    setCompletedTopics((prev) => {
      const currentSet = new Set(prev.map(toCanonicalModuleId).filter(Boolean))
      currentSet.add(canonical)
      return Array.from(currentSet)
    })
  }

  const handleResetProgress = () => {
    if (
      window.confirm(
        'Apakah Anda yakin ingin mengatur ulang semua progres belajar, simulasi POE, dan skor kuis?'
      )
    ) {
      const accId = currentUser?.uid || (isGuest ? 'guest' : 'guest')
      setCompletedTopics([])
      setQuizScores({})
      setPoeRecords([])
      resetQuizStore(accId)
      setProgression({
        diagnostikDone: false,
        modul1Done: false,
        modul2Done: false,
        modul3Done: false,
        evaluasiDone: false
      })
      try {
        localStorage.removeItem(`${STORAGE_PROGRESSION_PREFIX}${accId}`)
        localStorage.removeItem(`${STORAGE_PROGRESSION_PREFIX}-${accId}`)
        localStorage.removeItem(`${STORAGE_PROGRESSION_PREFIX}guest`)
        localStorage.removeItem(`kimiaku-diagnostik-data-${accId}`)
        localStorage.removeItem(`kimiaku-diagnostik-completed-${accId}`)
        localStorage.removeItem(`kimiaku-diagnostik-data-guest`)
        localStorage.removeItem(`kimiaku-diagnostik-completed-guest`)
        localStorage.removeItem(`${STORAGE_PROGRESS_KEY}-${accId}`)
        localStorage.removeItem(`${STORAGE_QUIZ_KEY}-${accId}`)
        localStorage.removeItem(`${STORAGE_POE_KEY}-${accId}`)
        localStorage.removeItem(`kimiaku-kuis-data-${accId}`)
        localStorage.removeItem(`kimiaku-poe-submissions-${accId}`)
        if (accId === 'guest') {
          localStorage.removeItem(STORAGE_PROGRESS_KEY)
          localStorage.removeItem(STORAGE_QUIZ_KEY)
          localStorage.removeItem(STORAGE_POE_KEY)
          localStorage.removeItem('kimiaku-kuis-data')
          localStorage.removeItem('kimiaku-poe-submissions')
          localStorage.removeItem('kimiaku:laju-reaksi:v1')
        }
      } catch (e) {
        console.warn('Gagal membersihkan data:', e)
      }
    }
  }

  // Default Guru juga mengikuti alur berurutan KECUALI jika sakelar "Buka Semua Kunci (Mode Preview)" diaktifkan
  // Akun Guru otomatis memiliki akses penuh ke seluruh modul & kuis tanpa penguncian berantai
  const hasFullAccess = isTeacher || isDemoUnlocked
  const isModulLocked = !hasFullAccess && !progression.diagnostikDone
  const isEvaluasiLocked =
    !hasFullAccess &&
    (!progression.diagnostikDone || !progression.modul1Done || !progression.modul2Done || !progression.modul3Done)

  // Pengecekan Akses Penguncian Berantai (Strict Sequential Gating)
  const checkStepAccess = (stepId) => {
    // Guru atau Mode Preview otomatis melewati penguncian berantai
    if (hasFullAccess) {
      return { allowed: true }
    }

    if (['dashboard', 'home', 'diagnostik', 'referensi', 'profil'].includes(stepId)) {
      return { allowed: true }
    }

    // Jika klik 'modul' secara umum (daftar modul POE)
    if (stepId === 'modul') {
      if (!progression.diagnostikDone) {
        return {
          allowed: false,
          targetStep: {
            id: 'modul-1',
            title: 'Modul POE 1: Faktor Laju Reaksi',
            requiredStepName: 'Kuis Diagnostik',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleNavigate('diagnostik')
            }
          }
        }
      }
      return { allowed: true }
    }

    // Modul POE 1 (Faktor Laju)
    if (stepId === 'faktor-laju' || stepId === 'modul-1') {
      if (!progression.diagnostikDone) {
        return {
          allowed: false,
          targetStep: {
            id: 'modul-1',
            title: 'Modul POE 1: Faktor Laju Reaksi',
            requiredStepName: 'Kuis Diagnostik',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleNavigate('diagnostik')
            }
          }
        }
      }
      return { allowed: true }
    }

    // Modul POE 2 (Teori Tumbukan)
    if (stepId === 'teori-tumbukan' || stepId === 'modul-2') {
      if (!progression.diagnostikDone) {
        return {
          allowed: false,
          targetStep: {
            id: 'modul-2',
            title: 'Modul POE 2: Teori Tumbukan',
            requiredStepName: 'Kuis Diagnostik',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleNavigate('diagnostik')
            }
          }
        }
      }
      if (!progression.modul1Done) {
        return {
          allowed: false,
          targetStep: {
            id: 'modul-2',
            title: 'Modul POE 2: Teori Tumbukan',
            requiredStepName: 'Modul POE 1: Faktor Laju Reaksi',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleOpenModule('faktor-laju')
            }
          }
        }
      }
      return { allowed: true }
    }

    // Modul POE 3 (Fenomena Makroskopis)
    if (stepId === 'makroskopis-fenomena' || stepId === 'modul-3') {
      if (!progression.diagnostikDone) {
        return {
          allowed: false,
          targetStep: {
            id: 'modul-3',
            title: 'Modul POE 3: Fenomena Makroskopis',
            requiredStepName: 'Kuis Diagnostik',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleNavigate('diagnostik')
            }
          }
        }
      }
      if (!progression.modul1Done) {
        return {
          allowed: false,
          targetStep: {
            id: 'modul-3',
            title: 'Modul POE 3: Fenomena Makroskopis',
            requiredStepName: 'Modul POE 1: Faktor Laju Reaksi',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleOpenModule('faktor-laju')
            }
          }
        }
      }
      if (!progression.modul2Done) {
        return {
          allowed: false,
          targetStep: {
            id: 'modul-3',
            title: 'Modul POE 3: Fenomena Makroskopis',
            requiredStepName: 'Modul POE 2: Teori Tumbukan',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleOpenModule('teori-tumbukan')
            }
          }
        }
      }
      return { allowed: true }
    }

    // Kuis Evaluasi
    if (stepId === 'kuis' || stepId === 'evaluasi') {
      if (!progression.diagnostikDone) {
        return {
          allowed: false,
          targetStep: {
            id: 'kuis',
            title: 'Kuis Evaluasi Akhir',
            requiredStepName: 'Kuis Diagnostik',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleNavigate('diagnostik')
            }
          }
        }
      }
      if (!progression.modul1Done) {
        return {
          allowed: false,
          targetStep: {
            id: 'kuis',
            title: 'Kuis Evaluasi Akhir',
            requiredStepName: 'Modul POE 1: Faktor Laju Reaksi',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleOpenModule('faktor-laju')
            }
          }
        }
      }
      if (!progression.modul2Done) {
        return {
          allowed: false,
          targetStep: {
            id: 'kuis',
            title: 'Kuis Evaluasi Akhir',
            requiredStepName: 'Modul POE 2: Teori Tumbukan',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleOpenModule('teori-tumbukan')
            }
          }
        }
      }
      if (!progression.modul3Done) {
        return {
          allowed: false,
          targetStep: {
            id: 'kuis',
            title: 'Kuis Evaluasi Akhir',
            requiredStepName: 'Modul POE 3: Fenomena Makroskopis',
            requiredStepAction: () => {
              setIsSequentialLockModalOpen(false)
              handleOpenModule('makroskopis-fenomena')
            }
          }
        }
      }
      return { allowed: true }
    }

    return { allowed: true }
  }

  const handleOpenStep = (stepId) => {
    const access = checkStepAccess(stepId)
    if (!access.allowed) {
      setLockedTargetStep(access.targetStep)
      setIsSequentialLockModalOpen(true)
      return
    }

    if (stepId === 'diagnostik') {
      handleNavigate('diagnostik')
    } else if (stepId === 'faktor-laju' || stepId === 'teori-tumbukan' || stepId === 'makroskopis-fenomena') {
      handleOpenModule(stepId)
    } else if (stepId === 'kuis') {
      handleNavigate('kuis')
    } else {
      handleNavigate(stepId)
    }
  }

  const handleFinishModuleAndNext = (moduleId) => {
    if (!completedTopics.includes(moduleId)) {
      setCompletedTopics((prev) => [...prev, moduleId])
    }
    if (!poeRecords.includes(moduleId)) {
      setPoeRecords((prev) => [...prev, moduleId])
    }

    if (moduleId === 'faktor-laju') {
      setProgression((prev) => ({ ...prev, modul1Done: true }))
      handleOpenModule('teori-tumbukan', 'materi')
    } else if (moduleId === 'teori-tumbukan') {
      setProgression((prev) => ({ ...prev, modul2Done: true }))
      handleOpenModule('makroskopis-fenomena', 'materi')
    } else if (moduleId === 'makroskopis-fenomena') {
      setProgression((prev) => ({ ...prev, modul3Done: true }))
      handleNavigate('kuis')
    }
  }

  const getNextModuleName = (moduleId) => {
    if (moduleId === 'faktor-laju') return 'Modul POE 2 (Teori Tumbukan)'
    if (moduleId === 'teori-tumbukan') return 'Modul POE 3 (Makroskopis & Fenomena)'
    if (moduleId === 'makroskopis-fenomena') return 'Kuis Evaluasi Akhir'
    return null
  }

  const handleNavigate = (viewId) => {
    const target = viewId === 'home' ? 'dashboard' : viewId

    if (target === 'guru' || target === 'panel-guru') {
      if (!isTeacher) {
        alert('Akses Ditolak: Halaman Panel Guru khusus untuk akun Guru resmi KimiaKu.')
        setCurrentView('dashboard')
        setActiveModuleId(null)
        window.scrollTo({ top: 0, behavior: 'instant' })
        return
      }
    }

    // Pengecekan Penguncian Berantai
    const access = checkStepAccess(target)
    if (!access.allowed) {
      setLockedTargetStep(access.targetStep)
      setIsSequentialLockModalOpen(true)
      return
    }

    setCurrentView(target)
    setActiveModuleId(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
    const scrollContainer = document.querySelector('.main-content-scroll-area')
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'instant' })
    }
  }

  const handleOpenModule = (moduleId, tab = 'materi') => {
    if (moduleId === 'home' || moduleId === 'dashboard') {
      handleNavigate('dashboard')
      return
    }
    if (moduleId === 'kuis-diagnostik' || (moduleId === 'faktor-laju' && tab === 'kuis')) {
      handleNavigate('kuis')
      return
    }
    setCurrentView('modul')
    setActiveModuleId(moduleId)
    setActiveModuleTab(tab)
    window.scrollTo({ top: 0, behavior: 'instant' })
    const scrollContainer = document.querySelector('.main-content-scroll-area')
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'instant' })
    }
  }

  const handleOpenKuis = () => {
    handleNavigate('kuis')
  }

  const handleLogout = () => {
    setLoadedAccount(null)
    setCurrentUser(null)
    setIsGuest(false)
    setIsOnboardingOpen(false)
    try {
      localStorage.removeItem('kimiaku-guest-session')
      sessionStorage.removeItem('kimiaku-active-view-state')
      window.history.replaceState(null, '', '#/dashboard')
    } catch (e) {
      console.warn('Gagal menghapus sesi tamu:', e)
    }
  }

  const handleStartLearning = () => {
    handleNavigate('modul')
  }

  const activeModule = MODULES_DATA.find((m) => m.id === activeModuleId)

  if (isAuthLoading) {
    return (
      <div className="app-gatekeeper-loading">
        <div className="gatekeeper-spinner-box">
          <FlaskConical size={36} className="gatekeeper-logo-icon" />
        </div>
        <p className="gatekeeper-loading-text">Memeriksa sesi login KimiaKu...</p>
      </div>
    )
  }

  if (!currentUser && !isGuest) {
    return (
      <LoginPage
        onLoginSuccess={(user) => {
          setCurrentUser(user)
          setIsGuest(false)
          try {
            localStorage.removeItem('kimiaku-guest-session')
          } catch (e) {
            console.warn(e)
          }
        }}
        onContinueAsGuest={() => {
          setIsGuest(true)
          try {
            localStorage.setItem('kimiaku-guest-session', 'true')
          } catch (e) {
            console.warn(e)
          }
        }}
      />
    )
  }

  return (
    <>
      <ResponsiveLayout
        currentView={activeView}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        isGuest={isGuest}
        onLogout={handleLogout}
        completedTopicsCount={completedTopics.length}
        totalTopicsCount={MODULES_DATA.length}
        quizScores={quizScores}
        onResetProgress={handleResetProgress}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenTour={() => setIsOnboardingOpen(true)}
        onToggleCalculator={() => setIsCalculatorOpen((prev) => !prev)}
        isCalculatorOpen={isCalculatorOpen}
        isTeacher={isTeacher}
        isModulLocked={isModulLocked}
        isEvaluasiLocked={isEvaluasiLocked}
      >
        {/* Temuan 03-01: Indikator Status Konfigurasi Firebase yang Ramah & Edukatif */}
        {!isFirebaseConfigured && !configBannerDismissed && (
          <aside className="firebase-status-banner" role="status" aria-label="Status Konfigurasi Firebase">
            <div className="firebase-status-banner-inner">
              <div className="firebase-status-icon-box">
                <HardDrive size={18} className="firebase-status-icon text-teal" />
              </div>
              <div className="firebase-status-text-wrap">
                <div className="firebase-status-title-row">
                  <span className="firebase-status-badge">Mode Tamu Lokal Aktif</span>
                  <span className="firebase-status-subtitle">Konfigurasi Firebase belum terpasang (.env)</span>
                </div>
                <p className="firebase-status-desc">
                  Aplikasi KimiaKu berjalan dalam Mode Tamu Lokal. Seluruh fitur modul POE, simulasi partikel 2D Canvas, dan kuis tetap berfungsi normal menggunakan penyimpanan lokal peramban. Untuk mengaktifkan sinkronisasi cloud/Google Login, buat berkas <code>.env</code> berdasarkan template <code>.env.example</code>.
                </p>
              </div>
              <button
                type="button"
                className="btn-dismiss-firebase-banner"
                onClick={() => {
                  setConfigBannerDismissed(true)
                  try {
                    sessionStorage.setItem('kimiaku-hide-config-banner', 'true')
                  } catch (e) {
                    console.warn(e)
                  }
                }}
                title="Sembunyikan pemberitahuan"
                aria-label="Sembunyikan pemberitahuan konfigurasi"
              >
                <X size={15} />
              </button>
            </div>
          </aside>
        )}

        {/* Peringatan Mode Siswa Tamu: Data tidak terkirim ke Panel Guru */}
        {isGuest && !currentUser && (
          <aside
            role="status"
            aria-label="Peringatan Mode Siswa Tamu"
            style={{
              margin: '0 0 16px 0',
              padding: '12px 16px',
              borderRadius: '12px',
              background: '#fffbeb',
              border: '1px solid #fde68a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', flex: '1 1 280px' }}>
              <ShieldAlert size={20} style={{ color: '#d97706', flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '0.85rem', lineHeight: 1.45, color: '#78350f' }}>
                <strong style={{ display: 'block', color: '#92400e', marginBottom: '2px' }}>
                  Mode Siswa Tamu (Latihan Mandiri)
                </strong>
                Jawaban kuis dan tugas POE pada mode ini hanya tersimpan di perangkatmu dan{' '}
                <strong>tidak masuk ke Panel Guru</strong>. Masuk dengan akun siswa agar nilaimu terekam untuk dinilai guru.
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: '8px 14px',
                borderRadius: '9px',
                border: 'none',
                background: '#d97706',
                color: '#ffffff',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Login Akun Siswa →
            </button>
          </aside>
        )}

        {activeView === 'modul' ? (
          activeModule ? (
            <ModuleDetailPage
              module={activeModule}
              initialTab={activeModuleTab}
              onTabChange={(newTab) => setActiveModuleTab(newTab)}
              onBack={() => {
                setActiveModuleId(null)
                window.scrollTo({ top: 0, behavior: 'instant' })
                const scrollContainer = document.querySelector('.main-content-scroll-area')
                if (scrollContainer) scrollContainer.scrollTo({ top: 0, behavior: 'instant' })
              }}
              isCompleted={completedTopics.includes(activeModule.id)}
              onToggleComplete={handleToggleTopic}
              onSaveQuizScore={handleSaveQuizScore}
              savedQuizScore={quizScores[activeModule.id] ?? null}
              onCompletePoe={handleCompletePoe}
              isPoeCompleted={poeRecords.includes(activeModule.id)}
              onOpenKuis={handleOpenKuis}
              onFinishModuleAndNext={handleFinishModuleAndNext}
              nextModuleName={getNextModuleName(activeModule.id)}
              currentUser={currentUser}
              isGuest={isGuest}
            />
          ) : (
            <div className="isolated-page-view modul-page-view">
              <div className="page-header-intro">
                <span className="page-badge-pill">Modul Interaktif POE</span>
                <h2 className="page-title-main">Eksplorasi Faktor Laju Reaksi</h2>
                <p className="page-subtitle-main">
                  Pelajari 3 modul kinetika kimia dengan pendekatan Predict – Observe – Explain pada representasi makroskopis dan sub-mikroskopis partikulat.
                </p>
              </div>
              <TopicCards
                completedTopics={completedTopics}
                onToggleTopicProgress={handleToggleTopic}
                onOpenModule={handleOpenModule}
                quizScores={quizScores}
                poeRecords={poeRecords}
                progression={progression}
                onLockedClick={(module) => {
                  const access = checkStepAccess(module.id)
                  if (!access.allowed) {
                    setLockedTargetStep(access.targetStep)
                    setIsSequentialLockModalOpen(true)
                  }
                }}
              />
            </div>
          )
        ) : activeView === 'diagnostik' ? (
          <div className="isolated-page-view diagnostik-page-view">
            <KuisDiagnostik
              onBack={() => handleNavigate('dashboard')}
              onCompleteScore={(score) => {
                setProgression((prev) => ({ ...prev, diagnostikDone: true }))
                handleSaveQuizScore('diagnostik', score)
              }}
              onNavigateModul={() => handleOpenModule('faktor-laju')}
              currentUser={currentUser}
              isGuest={isGuest}
            />
          </div>
        ) : activeView === 'kuis' ? (
          <div className="isolated-page-view kuis-page-view">
            <KuisLajuReaksi
              onBack={() => handleNavigate('dashboard')}
              onCompleteScore={(score) => {
                setProgression((prev) => ({ ...prev, evaluasiDone: true }))
                handleSaveQuizScore('faktor-laju', score)
              }}
              currentUser={currentUser}
              isGuest={isGuest}
            />
          </div>
        ) : activeView === 'guru' ? (
          isTeacher ? (
            <div className="isolated-page-view guru-page-view">
              <PanelGuru
                onBackToDashboard={() => handleNavigate('dashboard')}
                currentUser={currentUser}
                isGuest={isGuest}
                onUnlockAllModules={() => {
                  setIsDemoUnlocked((prev) => {
                    const nextVal = !prev
                    if (nextVal) {
                      setProgression({
                        diagnostikDone: true,
                        modul1Done: true,
                        modul2Done: true,
                        modul3Done: true,
                        evaluasiDone: true
                      })
                    }
                    return nextVal
                  })
                }}
                isTeacherUnlocked={isDemoUnlocked}
              />
            </div>
          ) : (
            <div className="isolated-page-view access-denied-view">
              <div className="access-denied-card">
                <div className="access-denied-icon-wrap">
                  <ShieldAlert size={36} color="#E11D48" />
                </div>
                <h2 className="access-denied-title">Akses Ditolak: Khusus Guru</h2>
                <p className="access-denied-desc">
                  Halaman Panel Guru ini hanya dapat diakses oleh akun Guru resmi KimiaKu yang terdaftar.
                </p>
                <button
                  type="button"
                  className="btn-access-denied-back"
                  onClick={() => handleNavigate('dashboard')}
                >
                  Kembali ke Beranda
                </button>
              </div>
            </div>
          )
        ) : activeView === 'referensi' ? (
          <div className="isolated-page-view referensi-page-view">
            <ReferensiSection />
          </div>
        ) : (
          <div className="isolated-page-view dashboard-page-view">
            <HeroSection
              progression={progression}
              onOpenStep={handleOpenStep}
              currentUser={currentUser}
              isGuest={isGuest}
            />
          </div>
        )}

        <footer className="kimiaku-manual-guide-footer">
          <div className="manual-guide-content">
            <div className="manual-guide-text">
              <strong>Petunjuk Penggunaan Website KimiaKu</strong>
              <span>Butuh panduan navigasi modul POE, simulasi partikulat, atau kuis? Buka kembali kapan saja.</span>
            </div>
            <button
              type="button"
              className="btn-reopen-onboarding"
              onClick={() => setIsOnboardingOpen(true)}
            >
              <HelpCircle size={16} />
              <span>Lihat Petunjuk Penggunaan</span>
            </button>
          </div>
        </footer>
      </ResponsiveLayout>

      <SearchBar
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectModule={handleOpenModule}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={handleCloseOnboarding}
      />

      {/* Modal Penguncian Berantai (Sequential Lock Modal) */}
      <SequentialLockModal
        isOpen={isSequentialLockModalOpen}
        onClose={() => setIsSequentialLockModalOpen(false)}
        targetStep={lockedTargetStep}
        progression={progression}
        onUnlockDemo={() => {
          setIsDemoUnlocked(true)
          setIsSequentialLockModalOpen(false)
          setProgression({
            diagnostikDone: true,
            modul1Done: true,
            modul2Done: true,
            modul3Done: true,
            evaluasiDone: true
          })
          if (lockedTargetStep?.id) {
            handleOpenStep(lockedTargetStep.id)
          }
        }}
      />
    </>
  )
}
