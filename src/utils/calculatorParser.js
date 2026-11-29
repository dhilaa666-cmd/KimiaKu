/**
 * Evaluator ekspresi matematika & ilmiah aman tanpa eval().
 * Mendukung: +, -, *, /, ^, (), sqrt(), log() (basis 10), serta notasi ilmiah (e.g. 2.5e-3).
 */

const TOKEN_NUMBER = 'NUMBER'
const TOKEN_IDENT = 'IDENT'
const TOKEN_OP = 'OP'
const TOKEN_LPAREN = 'LPAREN'
const TOKEN_RPAREN = 'RPAREN'

function tokenize(rawExpression) {
  const expr = rawExpression
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
    .replaceAll('√', 'sqrt')
    .replaceAll(',', '.')
    .replace(/\s+/g, '')

  if (!expr) {
    throw new Error('Ekspresi kosong')
  }

  const tokens = []
  let i = 0

  while (i < expr.length) {
    const ch = expr[i]

    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = ''
      let hasDot = false
      while (i < expr.length && ((expr[i] >= '0' && expr[i] <= '9') || expr[i] === '.')) {
        if (expr[i] === '.') {
          if (hasDot) throw new Error('Format desimal tidak valid')
          hasDot = true
        }
        numStr += expr[i]
        i++
      }

      if (numStr === '.') {
        throw new Error('Angka tidak lengkap')
      }

      // Cek notasi ilmiah (contoh: 2.5e-3 atau 1e4)
      if (i < expr.length && (expr[i] === 'e' || expr[i] === 'E')) {
        let expStr = expr[i]
        i++
        if (i < expr.length && (expr[i] === '+' || expr[i] === '-')) {
          expStr += expr[i]
          i++
        }
        let expDigits = ''
        while (i < expr.length && expr[i] >= '0' && expr[i] <= '9') {
          expDigits += expr[i]
          i++
        }
        if (!expDigits) {
          throw new Error('Pangkat notasi ilmiah belum diisi')
        }
        numStr += expStr + expDigits
      }

      const value = Number(numStr)
      if (!Number.isFinite(value)) {
        throw new Error('Angka di luar jangkauan')
      }

      tokens.push({ type: TOKEN_NUMBER, value })
      continue
    }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let ident = ''
      while (
        i < expr.length &&
        ((expr[i] >= 'a' && expr[i] <= 'z') || (expr[i] >= 'A' && expr[i] <= 'Z'))
      ) {
        ident += expr[i].toLowerCase()
        i++
      }
      if (ident !== 'sqrt' && ident !== 'log') {
        throw new Error(`Fungsi "${ident}" tidak dikenal`)
      }
      tokens.push({ type: TOKEN_IDENT, value: ident })
      continue
    }

    if (ch === '(') {
      tokens.push({ type: TOKEN_LPAREN })
      i++
      continue
    }

    if (ch === ')') {
      tokens.push({ type: TOKEN_RPAREN })
      i++
      continue
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: TOKEN_OP, value: ch })
      i++
      continue
    }

    throw new Error(`Karakter tidak valid: ${ch}`)
  }

  return tokens
}

export function evaluateExpression(rawExpression) {
  const tokens = tokenize(rawExpression)
  let pos = 0

  const peek = () => tokens[pos]
  const consume = () => tokens[pos++]

  function parseExpression() {
    let left = parseTerm()
    while (peek()?.type === TOKEN_OP && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value
      const right = parseTerm()
      left = op === '+' ? left + right : left - right
    }
    return left
  }

  function parseTerm() {
    let left = parseUnary()
    while (
      peek() &&
      ((peek().type === TOKEN_OP && (peek().value === '*' || peek().value === '/')) ||
        peek().type === TOKEN_LPAREN ||
        peek().type === TOKEN_IDENT)
    ) {
      if (peek().type === TOKEN_OP) {
        const op = consume().value
        const right = parseUnary()
        if (op === '/' && right === 0) {
          throw new Error('Tidak dapat membagi dengan 0')
        }
        left = op === '*' ? left * right : left / right
      } else {
        // Perkalian implisit seperti 2(3) atau 2log(10)
        const right = parseUnary()
        left = left * right
      }
    }
    return left
  }

  function parseUnary() {
    if (peek()?.type === TOKEN_OP && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value
      const val = parseUnary()
      return op === '-' ? -val : val
    }
    return parsePower()
  }

  function parsePower() {
    const base = parsePrimary()
    if (peek()?.type === TOKEN_OP && peek().value === '^') {
      consume()
      const exponent = parseUnary()
      const res = Math.pow(base, exponent)
      if (!Number.isFinite(res)) {
        throw new Error('Hasil pangkat tidak terdefinisi')
      }
      return res
    }
    return base
  }

  function parsePrimary() {
    const token = peek()
    if (!token) {
      throw new Error('Ekspresi belum lengkap')
    }

    if (token.type === TOKEN_NUMBER) {
      consume()
      return token.value
    }

    if (token.type === TOKEN_IDENT) {
      const fnName = consume().value
      let arg
      if (peek()?.type === TOKEN_LPAREN) {
        consume()
        arg = parseExpression()
        if (peek()?.type !== TOKEN_RPAREN) {
          throw new Error('Kurung tutup ")" belum ada')
        }
        consume()
      } else {
        arg = parseUnary()
      }

      if (fnName === 'sqrt') {
        if (arg < 0) throw new Error('Akar kuadrat bilangan negatif')
        return Math.sqrt(arg)
      }
      if (fnName === 'log') {
        if (arg <= 0) throw new Error('Logaritma harus > 0')
        return Math.log10(arg)
      }
    }

    if (token.type === TOKEN_LPAREN) {
      consume()
      const value = parseExpression()
      if (peek()?.type !== TOKEN_RPAREN) {
        throw new Error('Kurung tutup ")" belum ada')
      }
      consume()
      return value
    }

    throw new Error('Sintaks ekspresi tidak valid')
  }

  const result = parseExpression()
  if (pos < tokens.length) {
    throw new Error('Terdapat karakter berlebih di akhir ekspresi')
  }

  if (!Number.isFinite(result)) {
    throw new Error('Hasil tidak terdefinisi')
  }

  return result
}

export function formatCalculatorResult(value) {
  if (!Number.isFinite(value)) return 'Error'
  if (Object.is(value, -0) || value === 0) return '0'

  const abs = Math.abs(value)
  if (abs >= 1e10 || abs < 1e-6) {
    return value
      .toExponential(6)
      .replace(/\.?0+e/, 'e')
      .replace('e+', 'e')
  }

  const rounded = Number(value.toPrecision(12))
  return String(rounded)
}
