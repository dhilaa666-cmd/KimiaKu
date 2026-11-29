import React, { useState } from 'react'
import {
  Calculator,
  X,
  RotateCcw,
  Delete,
  Sparkles,
  FlaskConical,
  HelpCircle,
  Minimize2
} from 'lucide-react'

export default function KalkulatorWidget({ isOpen, onClose }) {
  const [display, setDisplay] = useState('0')
  const [formula, setFormula] = useState('')
  const [activeTab, setActiveTab] = useState('calc') // 'calc' | 'kimia'
  const [memory, setMemory] = useState(null)
  const [isNewNumber, setIsNewNumber] = useState(true)

  if (!isOpen) return null

  const handleDigit = (digit) => {
    if (isNewNumber || display === '0') {
      setDisplay(String(digit))
      setIsNewNumber(false)
    } else {
      setDisplay((prev) => prev + digit)
    }
  }

  const handleDecimal = () => {
    if (isNewNumber) {
      setDisplay('0.')
      setIsNewNumber(false)
    } else if (!display.includes('.')) {
      setDisplay((prev) => prev + '.')
    }
  }

  const handleClear = () => {
    setDisplay('0')
    setFormula('')
    setIsNewNumber(true)
  }

  const handleDelete = () => {
    if (display.length > 1) {
      setDisplay((prev) => prev.slice(0, -1))
    } else {
      setDisplay('0')
      setIsNewNumber(true)
    }
  }

  const handleOperator = (op) => {
    setFormula(`${display} ${op} `)
    setIsNewNumber(true)
  }

  const handleCalculate = () => {
    if (!formula) return
    try {
      const fullExpression = formula + display
      // Ganti simbol visual dengan operator JS
      const sanitized = fullExpression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/\^/g, '**')

      // Evaluasi ekspresi matematis sederhana secara aman
      // Hanya izinkan angka, operator dasar, dan spasi
      if (!/^[0-9+\-*/. ()**]+$/.test(sanitized)) {
        setDisplay('Error')
        return
      }

      // eslint-disable-next-line no-new-func
      const result = Function(`'use strict'; return (${sanitized})`)()
      if (typeof result === 'number' && !Number.isNaN(result) && Number.isFinite(result)) {
        // Bulatkan jika desimal terlalu panjang
        const formatted = Math.round(result * 1e8) / 1e8
        setDisplay(String(formatted))
        setFormula('')
        setIsNewNumber(true)
      } else {
        setDisplay('Error')
      }
    } catch {
      setDisplay('Error')
    }
  }

  // Operasi Ilmiah Unary (Langsung dihitung ke nilai saat ini)
  const handleScientificUnary = (type) => {
    const val = parseFloat(display)
    if (Number.isNaN(val)) return

    let result = 0
    switch (type) {
      case 'sqr':
        result = val * val
        setFormula(`sqr(${val})`)
        break
      case 'sqrt':
        if (val < 0) {
          setDisplay('Error')
          return
        }
        result = Math.sqrt(val)
        setFormula(`√(${val})`)
        break
      case 'log':
        if (val <= 0) {
          setDisplay('Error')
          return
        }
        result = Math.log10(val)
        setFormula(`log(${val})`)
        break
      case 'ln':
        if (val <= 0) {
          setDisplay('Error')
          return
        }
        result = Math.log(val)
        setFormula(`ln(${val})`)
        break
      case 'inv':
        if (val === 0) {
          setDisplay('Error')
          return
        }
        result = 1 / val
        setFormula(`1/(${val})`)
        break
      case 'sign':
        result = -val
        break
      case 'percent':
        result = val / 100
        break
      default:
        return
    }

    const formatted = Math.round(result * 1e8) / 1e8
    setDisplay(String(formatted))
    setIsNewNumber(true)
  }

  const handleConstant = (c) => {
    if (c === 'pi') {
      setDisplay(String(Math.round(Math.PI * 1e8) / 1e8))
      setIsNewNumber(false)
    } else if (c === 'e') {
      setDisplay(String(Math.round(Math.E * 1e8) / 1e8))
      setIsNewNumber(false)
    }
  }

  // Kalkulator Rumus Kimia Laju Reaksi
  const applyChemistryTemplate = (templateKey) => {
    switch (templateKey) {
      case 'laju':
        // v = dC / dt
        setFormula('ΔC ÷ Δt = ')
        setDisplay('0')
        setIsNewNumber(true)
        break
      case 'suhu':
        // v2 = v1 * 2^((T2-T1)/10)
        setFormula('v₁ × 2^((T₂-T₁)/10) ')
        setDisplay('2')
        setIsNewNumber(true)
        break
      case 't_paruh':
        // t1/2 = 0.693 / k
        setDisplay(String(Math.round((0.693 / (parseFloat(display) || 1)) * 1e6) / 1e6))
        setFormula('0.693 ÷ k = ')
        setIsNewNumber(true)
        break
      default:
        break
    }
  }

  return (
    <aside
      className="kalkulator-widget-floating animate-fadeIn"
      role="dialog"
      aria-label="Kalkulator Ilmiah Kimia"
    >
      {/* Header Bar */}
      <div className="kalkulator-header">
        <div className="kalkulator-title-wrap">
          <div className="kalkulator-icon-badge">
            <Calculator size={16} />
          </div>
          <div>
            <h4 className="kalkulator-title">Kalkulator Ilmiah</h4>
            <span className="kalkulator-sub">Kinetika Kimia Fase F</span>
          </div>
        </div>
        <div className="kalkulator-header-actions">
          <button
            type="button"
            className="btn-calc-tab-toggle"
            onClick={() => setActiveTab(activeTab === 'calc' ? 'kimia' : 'calc')}
            title="Ganti ke Template Rumus Kimia"
          >
            <FlaskConical size={14} />
            <span>{activeTab === 'calc' ? 'Rumus Laju' : 'Kalkulator'}</span>
          </button>
          <button
            type="button"
            className="btn-calc-close"
            onClick={onClose}
            title="Tutup Kalkulator"
            aria-label="Tutup Kalkulator"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Layar Tampilan Angka */}
      <div className="kalkulator-display-screen">
        <div className="calc-formula-text">{formula || '\u00A0'}</div>
        <div className="calc-result-text">{display}</div>
      </div>

      {activeTab === 'calc' ? (
        /* Keyboard Ilmiah & Numerik */
        <div className="kalkulator-keyboard-grid">
          {/* Baris Fungsi Ilmiah 1 */}
          <button type="button" className="btn-calc-fn" onClick={() => handleScientificUnary('log')}>
            log
          </button>
          <button type="button" className="btn-calc-fn" onClick={() => handleScientificUnary('ln')}>
            ln
          </button>
          <button type="button" className="btn-calc-fn" onClick={() => handleScientificUnary('sqrt')}>
            √x
          </button>
          <button type="button" className="btn-calc-fn" onClick={() => handleScientificUnary('sqr')}>
            x²
          </button>
          <button type="button" className="btn-calc-fn" onClick={() => handleOperator('^')}>
            xʸ
          </button>

          {/* Baris Fungsi Ilmiah 2 */}
          <button type="button" className="btn-calc-fn" onClick={() => handleConstant('pi')}>
            π
          </button>
          <button type="button" className="btn-calc-fn" onClick={() => handleConstant('e')}>
            e
          </button>
          <button type="button" className="btn-calc-fn" onClick={() => handleScientificUnary('inv')}>
            1/x
          </button>
          <button type="button" className="btn-calc-fn" onClick={() => handleScientificUnary('percent')}>
            %
          </button>
          <button type="button" className="btn-calc-del" onClick={handleDelete} title="Hapus Karakter Terakhir">
            <Delete size={14} />
          </button>

          {/* Baris 1 Angka */}
          <button type="button" className="btn-calc-clear" onClick={handleClear}>
            C
          </button>
          <button type="button" className="btn-calc-fn" onClick={() => handleScientificUnary('sign')}>
            ±
          </button>
          <button type="button" className="btn-calc-op" onClick={() => handleOperator('÷')}>
            ÷
          </button>
          <button type="button" className="btn-calc-op" onClick={() => handleOperator('×')}>
            ×
          </button>
          <button type="button" className="btn-calc-op" onClick={() => handleOperator('-')}>
            −
          </button>

          {/* Baris 2 Angka */}
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('7')}>
            7
          </button>
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('8')}>
            8
          </button>
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('9')}>
            9
          </button>
          <button type="button" className="btn-calc-op" onClick={() => handleOperator('+')}>
            +
          </button>
          <button type="button" className="btn-calc-eq row-span-2" onClick={handleCalculate}>
            =
          </button>

          {/* Baris 3 Angka */}
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('4')}>
            4
          </button>
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('5')}>
            5
          </button>
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('6')}>
            6
          </button>
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('1')}>
            1
          </button>

          {/* Baris 4 Angka */}
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('2')}>
            2
          </button>
          <button type="button" className="btn-calc-num" onClick={() => handleDigit('3')}>
            3
          </button>
          <button type="button" className="btn-calc-num col-span-2" onClick={() => handleDigit('0')}>
            0
          </button>
          <button type="button" className="btn-calc-num" onClick={handleDecimal}>
            .
          </button>
        </div>
      ) : (
        /* Pintasan Rumus Laju Reaksi Cepat */
        <div className="kalkulator-chemistry-helper">
          <div className="chem-helper-intro">
            <Sparkles size={14} className="text-rose-500" />
            <span>Pintasan Rumus Cepat Kinetika Kimia:</span>
          </div>

          <div className="chem-template-list">
            <button
              type="button"
              className="chem-template-item"
              onClick={() => {
                applyChemistryTemplate('laju')
                setActiveTab('calc')
              }}
            >
              <div className="chem-template-formula">v = Δ[C] / Δt</div>
              <div className="chem-template-desc">Menghitung laju reaksi dari perubahan konsentrasi dan waktu</div>
            </button>

            <button
              type="button"
              className="chem-template-item"
              onClick={() => {
                applyChemistryTemplate('suhu')
                setActiveTab('calc')
              }}
            >
              <div className="chem-template-formula">v₂ = v₁ × 2^((T₂-T₁)/10)</div>
              <div className="chem-template-desc">Kenaikan laju setiap kenaikan suhu 10°C (faktor 2)</div>
            </button>

            <button
              type="button"
              className="chem-template-item"
              onClick={() => {
                applyChemistryTemplate('t_paruh')
                setActiveTab('calc')
              }}
            >
              <div className="chem-template-formula">t₁/₂ = 0.693 / k</div>
              <div className="chem-template-desc">Waktu paruh untuk reaksi orde pertama</div>
            </button>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="kalkulator-footer">
        <small>Mendukung operasi pangkat (xʸ), logaritma (log/ln), dan akar (√x).</small>
      </div>
    </aside>
  )
}
