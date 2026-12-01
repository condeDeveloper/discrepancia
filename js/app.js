// A pagina: so desenho e clique. A discrepancia, a busca e a maquina vem de
// discrepancia.js, o mesmo arquivo que os testes varrem.

import { discrepancia, primeiraQuebra, divisores, menorFator, proximoSinal, varreMultiplicativa, varreGeral, sequenciaChi3 } from './discrepancia.js'

const elSeq = document.getElementById('seq')
const elEstado = document.getElementById('estado')
const elC = document.getElementById('limite')
const elModo = document.getElementById('modo')
const mapa = document.getElementById('mapa')
const ctx = mapa.getContext('2d')
const f = menorFator(4000)

let x = []

const C = () => Number(elC.value)
const mult = () => elModo.value === 'mult'

// No modo multiplicativo, depois de cada escolha os compostos se preenchem sozinhos.
function completa () {
  if (!mult()) return
  if (x.length === 0) x.push(1)
  while (x.length < 4000) {
    const k = x.length + 1
    if (f[k] === k) break
    x.push(x[f[k] - 1] * x[k / f[k] - 1])
  }
}

function poe (v) {
  if (mult() && x.length === 0) x.push(1)
  x.push(v)
  completa()
  desenha()
}

function voltar () {
  if (!mult()) { x.pop(); desenha(); return }
  // volta ate o ultimo primo escolhido
  while (x.length > 1) {
    const k = x.length
    x.pop()
    if (f[k] === k) break
  }
  desenha()
}

function maquina () {
  let passos = 0
  while (passos < 400) {
    const s = proximoSinal(x, C(), mult(), 16)
    if (!s) break
    x.push(s.sinal)
    completa()
    passos++
  }
  desenha()
}

function carrega (qual) {
  if (qual === 'onze') { elModo.value = 'livre'; elC.value = '1'; x = varreGeral(1).maiores[0].slice() }
  if (qual === 'nove') { elModo.value = 'mult'; elC.value = '1'; x = varreMultiplicativa(1).testemunhas[0].slice() }
  if (qual === '246') {
    elModo.value = 'mult'; elC.value = '2'
    const t = varreMultiplicativa(2, 4000, 500).testemunhas
    x = t[Math.floor(Math.random() * t.length)].slice()
  }
  if (qual === 'chi3') { elModo.value = 'mult'; elC.value = '2'; x = sequenciaChi3(40) }
  desenha()
}

const cor = (s, lim) => {
  const a = Math.abs(s)
  if (a > lim) return '#e0b64a'
  if (s === 0) return '#3a3150'
  const t = a / Math.max(1, lim)
  return s > 0 ? `rgba(78, 201, 168, ${0.35 + 0.6 * t})` : `rgba(212, 83, 111, ${0.35 + 0.6 * t})`
}

function desenha () {
  const n = x.length
  const quebra = primeiraQuebra(x, C())
  elSeq.innerHTML = ''
  const mostra = Math.min(n, 300)
  for (let k = 1; k <= mostra; k++) {
    const d = document.createElement('span')
    const deduz = mult() && k > 1 && f[k] !== k
    d.className = 'termo ' + (x[k - 1] > 0 ? 'mais' : 'menos') + (k === quebra ? ' quebra' : '') + (deduz ? ' deduzido' : '')
    d.textContent = x[k - 1] > 0 ? '+' : '−'
    d.title = `x${k} = ${x[k - 1]}` + (deduz ? ` (deduzido: ${f[k]} × ${k / f[k]})` : '')
    elSeq.appendChild(d)
  }
  const D = n ? discrepancia(x) : 0
  const recorde = mult() ? (C() === 1 ? 9 : C() === 2 ? 246 : null) : (C() === 1 ? 11 : C() === 2 ? 1160 : null)
  let txt = `Comprimento ${n}, discrepância ${D}. `
  if (quebra) txt += `Passou de ${C()} no termo ${quebra}. `
  else if (n) txt += `Ainda dentro do limite ${C()}. `
  if (recorde) txt += mult() || C() === 1 ? `O máximo possível aqui é ${recorde}.` : `O máximo conhecido aqui é ${recorde} (achado por SAT, não por esta página).`
  elEstado.textContent = txt

  // o mapa: linha d = progressao de passo d; coluna k = o k-esimo termo dela;
  // a cor e a soma acumulada ate ali.
  const linhas = Math.min(n, 24)
  const colunas = Math.max(1, n)
  const w = mapa.clientWidth || 800
  const cw = Math.max(2, Math.min(18, Math.floor(w / colunas)))
  const ch = 14
  mapa.width = Math.max(w, cw * colunas)
  mapa.height = Math.max(ch, linhas * ch)
  ctx.fillStyle = '#0f0b17'
  ctx.fillRect(0, 0, mapa.width, mapa.height)
  for (let d = 1; d <= linhas; d++) {
    let s = 0
    for (let k = d; k <= n; k += d) {
      s += x[k - 1]
      ctx.fillStyle = cor(s, C())
      ctx.fillRect((k - 1) * cw, (d - 1) * ch, Math.max(1, cw - 1), ch - 2)
    }
  }
  document.getElementById('voltar').disabled = n === 0
  for (const b of document.querySelectorAll('[data-sinal]')) b.disabled = false
  if (mult()) {
    // so tem escolha no primo seguinte
    document.getElementById('dica').textContent = n === 0 ? 'x1 é sempre +1 (x1 = x1 × x1); a primeira escolha é x2.' : `Próxima escolha: x${n + 1}, que é primo. Os compostos se preenchem sozinhos.`
  } else {
    document.getElementById('dica').textContent = `Próximo: x${n + 1}. Ele entra nas progressões de passo ${divisores(n + 1).join(', ')}.`
  }
}

document.getElementById('mais').addEventListener('click', () => poe(1))
document.getElementById('menos').addEventListener('click', () => poe(-1))
document.getElementById('voltar').addEventListener('click', voltar)
document.getElementById('limpar').addEventListener('click', () => { x = []; desenha() })
document.getElementById('maquina').addEventListener('click', maquina)
elC.addEventListener('change', desenha)
elModo.addEventListener('change', () => { x = []; desenha() })
for (const b of document.querySelectorAll('[data-carrega]')) b.addEventListener('click', () => carrega(b.dataset.carrega))
window.addEventListener('resize', desenha)
desenha()
