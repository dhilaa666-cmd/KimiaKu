import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Calculator, X, Delete, GripHorizontal } from 'lucide-react'
import { evaluateExpression, formatCalculatorResult } from '../utils/calculatorParser'

const CALC_BUTTONS = [
  { label: 'AC', type: 'clear', variant: 'danger', title: 'Bersihkan semua (C)' },
  { label: '(', value: '(', type: 'input', variant: 'func' },
  { label: ')', value: ')', type: 'input', variant: 'func' },
  { label: 'DEL', type: 'backspace', variant: 'func', title: 'Hapus satu karakter (Backspace)' },

  { label: 'log', value: 'log(', type: 'input', variant: 'sci', title: 'Logaritma basis 10' },
  { label: '√', value: '√(', type: 'input', variant: 'sci', title: 'Akar kuadrat' },
  { label: 'xʸ', value: '^', type: 'input', variant: 'sci', title: 'Pangkat (contoh: 2^3)' },
  { label: '÷', value: '÷', type: 'input', variant: 'op' },

  { label: '7', value: '7', type: 'input', variant: 'num' },
  { label: '8', value: '8', type: 'input', variant: 'num' },
  { label: '9', value: '9', type: 'input', variant: 'num' },
  { label: '×', value: '×', type: 'input', variant: 'op' },

  { label: '4', value: '4', type: 'input', variant: 'num' },
  { label: '5', value: '5', type: 'input', variant: 'num' },
  { label: '6', value: '6', type: 'input', variant: 'num' },
  { label: '−', value: '-', type: 'input', variant: 'op' },

  { label: '1', value: '1', type: 'input', variant: 'num' },
  { label: '2', value: '2', type: 'input', variant: 'num' },
  { label: '3', value: '3', type: 'input', variant: 'num' },
  { label: '+', value: '+', type: 'input', variant: 'op' },

  { label: '×10ˣ', type: 'exp', variant: 'sci', title: 'Notasi ilmiah (contoh: 2.5e-3)' },
  { label: '0', value: '0', type: 'input', variant: 'num' },
  { label: '.', value: '.', type: 'input', variant: 'num' },
  { label: '=', type: 'equals', variant: 'equals', title: 'Hitung hasil (Enter)' }
]

export default function KalkulatorWidget({ isOpen, onToggle, onClose }) {
  const [expression, setExpression] = useState('')
  const [historyExpr, setHistoryExpr] = useState('')
  const [displayResult, setDisplayResult] = useState('0')
  const [errorMsg, setErrorMsg] = useState('')
  const [justEvaluated, setJustEvaluated] = useState(false)

  // Posisi melayang draggable pada desktop
  const [position, setPosition] = useState(null)
  const dragStateRef = useRef({ dragging: false, offsetX: 0, offsetY: 0 })
  const panelRef = useRef(null)

  const handleClear = useCallback(() => {
    setExpression('')
    setHistoryExpr('')
    setDisplayResult('0')
    setErrorMsg('')
    setJustEvaluated(false)
  }, [])

  const handleBackspace = useCallback(() => {
    setErrorMsg('')
    if (justEvaluated) {
      setJustEvaluated(false)
    }
    setExpression((prev) => {
      if (!prev) return ''
      if (prev.endsWith('log(')) return prev.slice(0, -4)
      if (prev.endsWith('√(')) return prev.slice(0, -2)
      return prev.slice(0, -1)
    })
  }, [justEvaluated])

  const appendInput = useCallback(
    (val) => {
      setErrorMsg('')
      const isOperator = ['+', '-', '×', '÷', '^'].includes(val)

      setExpression((prev) => {
        if (justEvaluated) {
          setJustEvaluated(false)
          if (isOperator && displayResult !== 'Error') {
            return `${displayResult}${val}`
          }
          return val
        }
        return `${prev}${val}`
      })
    },
    [justEvaluated, displayResult]
  )

  const handleExp = useCallback(() => {
    setErrorMsg('')
    setExpression((prev) => {
      if (justEvaluated) {
        setJustEvaluated(false)
        if (displayResult !== 'Error') {
          return `${displayResult}e`
        }
        return '1e'
      }
      const lastChar = prev.slice(-1)
      if (!prev || ['+', '-', '×', '÷', '^', '('].includes(lastChar)) {
        return `${prev}1e`
      }
      if (lastChar === 'e' || lastChar === 'E') {
        return prev
      }
      return `${prev}e`
    })
  }, [justEvaluated, displayResult])

  const handleEvaluate = useCallback(() => {
    const targetExpr = expression.trim()
    if (!targetExpr) return

    try {
      const value = evaluateExpression(targetExpr)
      const formatted = formatCalculatorResult(value)
      setHistoryExpr(`${targetExpr} =`)
      setDisplayResult(formatted)
      setErrorMsg('')
      setJustEvaluated(true)
    } catch (err) {
      setHistoryExpr(targetExpr)
      setDisplayResult('Error')
      setErrorMsg(err?.message || 'Ekspresi tidak valid')
      setJustEvaluated(false)
    }
  }, [expression])

  const handleButtonClick = (btn) => {
    if (btn.type === 'clear') {
      handleClear()
    } else if (btn.type === 'backspace') {
      handleBackspace()
    } else if (btn.type === 'equals') {
      handleEvaluate()
    } else if (btn.type === 'exp') {
      handleExp()
    } else {
      appendInput(btn.value)
    }
  }

  // Dukungan input langsung dari keyboard laptop saat kalkulator terbuka
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase()
      const isTypingInField =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        document.activeElement?.isContentEditable

      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }

      if (isTypingInField) return

      if ((e.key >= '0' && e.key <= '9') || e.key === '.' || e.key === '(' || e.key === ')' || e.key === '^') {
        e.preventDefault()
        appendInput(e.key)
      } else if (e.key === '+') {
        e.preventDefault()
        appendInput('+')
      } else if (e.key === '-') {
        e.preventDefault()
        appendInput('-')
      } else if (e.key === '*') {
        e.preventDefault()
        appendInput('×')
      } else if (e.key === '/') {
        e.preventDefault()
        appendInput('÷')
      } else if (e.key === 'e' || e.key === 'E') {
        e.preventDefault()
        handleExp()
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault()
        handleEvaluate()
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        handleBackspace()
      } else if (e.key === 'Delete' || e.key === 'c' || e.key === 'C') {
        e.preventDefault()
        handleClear()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose, appendInput, handleExp, handleEvaluate, handleBackspace, handleClear])

  // Dragging untuk jendela kalkulator di desktop
  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!dragStateRef.current.dragging || !panelRef.current) return
      const panelRect = panelRef.current.getBoundingClientRect()
      const maxX = Math.max(8, window.innerWidth - panelRect.width - 8)
      const maxY = Math.max(8, window.innerHeight - panelRect.height - 8)
      const nextX = Math.min(maxX, Math.max(8, e.clientX - dragStateRef.current.offsetX))
      const nextY = Math.min(maxY, Math.max(8, e.clientY - dragStateRef.current.offsetY))
      setPosition({ left: nextX, top: nextY })
    }

    const handlePointerUp = () => {
      dragStateRef.current.dragging = false
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }
  }, [])

  const handleDragStart = (e) => {
    if (window.innerWidth < 640 || !panelRef.current) return
    if (e.target.closest('button')) return
    const rect = panelRef.current.getBoundingClientRect()
    dragStateRef.current = {
      dragging: true,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top
    }
  }

  const primaryDisplayText = justEvaluated ? displayResult : expression || displayResult

  return (
    <>
      {/* Tombol Mengambang (Floating Action Button) di Pojok Kanan Bawah */}
      <button
        type="button"
        className={`calc-fab-btn ${isOpen ? 'is-active' : ''}`}
        onClick={onToggle}
        title={isOpen ? 'Tutup Kalkulator' : 'Buka Kalkulator Ilmiah'}
        aria-label={isOpen ? 'Tutup Kalkulator' : 'Buka Kalkulator Ilmiah'}
        aria-expanded={isOpen}
      >
        <Calculator size={20} />
        <span className="calc-fab-label hidden sm:inline">Kalkulator</span>
      </button>

      {/* Jendela Kalkulator Melayang Kompak (Tidak menutupi seluruh layar) */}
      {isOpen && (
        <aside
          ref={panelRef}
          className="calc-floating-panel"
          style={
            position
              ? { left: `${position.left}px`, top: `${position.top}px`, right: 'auto', bottom: 'auto' }
              : undefined
          }
          role="dialog"
          aria-label="Kalkulator Ilmiah KimiaKu"
        >
          <div
            className="calc-panel-header"
            onPointerDown={handleDragStart}
            title="Seret untuk memindahkan kalkulator"
          >
            <div className="calc-header-title">
              <GripHorizontal size={15} className="calc-drag-grip" />
              <Calculator size={15} className="text-teal" />
              <span>Kalkulator Ilmiah</span>
            </div>
            <button
              type="button"
              className="calc-close-btn"
              onClick={onClose}
              aria-label="Tutup Kalkulator"
              title="Tutup (Esc)"
            >
              <X size={15} />
            </button>
          </div>

          {/* Layar Riwayat Ekspresi & Hasil Utama */}
          <div className="calc-display-screen">
            <div className="calc-history-line" title={historyExpr}>
              {errorMsg ? (
                <span className="calc-error-hint">{errorMsg}</span>
              ) : (
                historyExpr || (expression ? 'Ketik atau klik =' : 'Siap menghitung')
              )}
            </div>
            <div className="calc-main-output" title={primaryDisplayText}>
              {primaryDisplayText}
            </div>
          </div>

          {/* Grid Tombol Kalkulator */}
          <div className="calc-keypad-grid">
            {CALC_BUTTONS.map((btn) => (
              <button
                key={btn.label}
                type="button"
                className={`calc-key-btn variant-${btn.variant}`}
                onClick={() => handleButtonClick(btn)}
                title={btn.title || btn.label}
              >
                {btn.type === 'backspace' ? <Delete size={15} /> : btn.label}
              </button>
            ))}
          </div>

          <div className="calc-keyboard-hint">
            Keyboard: <code>0–9</code> <code>+ - * / ^</code> <code>e</code> (×10ˣ) • <code>Enter</code> = • <code>Esc</code> tutup
          </div>
        </aside>
      )}
    </>
  )
}
