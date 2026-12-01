// As tabelas do README. Cada funcao aqui e chamada pelo medidor e pelos testes
// de medidas: o numero que aparece no README e o numero que o teste prende.

import {
  varreGeral, varreMultiplicativa, menorFator, discrepancia, primeiraQuebra,
  sequenciaChi3, chi3ContraBase3, liouville
} from './discrepancia.js'
import { contaBruta, multiplicativaBruta, multiplicativaCamadas } from './juiz.js'

// Sem restricao nenhuma, discrepancia 1: quantas de cada comprimento.
export function geral (C = 1, teto = 64) {
  const r = varreGeral(C, teto)
  return { porComprimento: r.porComprimento, maior: r.maior, maiores: r.maiores, nos: r.nos }
}

// A busca contra a forca bruta, comprimento por comprimento.
export function confrontoGeral (C, ate) {
  const r = varreGeral(C, ate)
  const linhas = []
  for (let n = 1; n <= ate; n++) {
    linhas.push({ n, busca: r.porComprimento[n] || 0, bruta: contaBruta(n, C) })
  }
  return linhas
}

// Completamente multiplicativas: quantas escolhas de sinais chegam a cada n.
export function multiplicativa (C) {
  const r = varreMultiplicativa(C, 4000, 1000)
  return { chegam: r.chegam, maior: r.maior, noMaior: r.chegam[r.maior], testemunhas: r.testemunhas, nos: r.nos }
}

export function confrontoMultiplicativa (C, ate) {
  const r = varreMultiplicativa(C, 4000)
  const b = multiplicativaBruta(ate, C)
  const linhas = []
  for (let n = 1; n <= ate; n++) linhas.push({ n, busca: r.chegam[n] || 0, bruta: b[n] })
  return linhas
}

// O juiz por camadas, ate 260, contra a busca.
export function confrontoCamadas () {
  const r = varreMultiplicativa(2, 4000)
  const c = multiplicativaCamadas(2, 260)
  let difs = 0
  for (let n = 0; n < c.porComprimento.length; n++) {
    if ((r.chegam[n] || 0) !== c.porComprimento[n]) difs++
  }
  return { ultimo: c.porComprimento.length - 1, vivosNoUltimo: c.porComprimento[c.porComprimento.length - 1], difs, comprimentos: c.porComprimento.length }
}

// As 500 de comprimento 246: quais primos tem o sinal forcado em todas.
export function forcados () {
  const r = varreMultiplicativa(2, 4000, 1000)
  const W = r.testemunhas
  const f = menorFator(r.maior)
  const primos = []
  for (let p = 2; p <= r.maior; p++) if (f[p] === p) primos.push(p)
  const forc = []
  const livres = []
  for (const p of primos) {
    const s = new Set(W.map((w) => w[p - 1]))
    if (s.size === 1) forc.push([p, W[0][p - 1]])
    else livres.push(p)
  }
  const finais = new Set(W.map((w) => w.reduce((a, b) => a + b, 0)))
  const defOk = W.every((w) => discrepancia(w) === 2)
  return { quantas: W.length, primos: primos.length, forcados: forc, livres, finais: [...finais], defOk }
}

// Por que 247 nao: 247 = 13 x 19, e os dois sinais sao forcados.
export function porQue247 () {
  const fo = forcados()
  const sinal = new Map(fo.forcados)
  return { x13: sinal.get(13), x19: sinal.get(19), x247: sinal.get(13) * sinal.get(19), finais: fo.finais }
}

// A chi3: o prefixo e o numero de algarismos 1 na base 3.
export function chi3 (ate = 1000000) {
  return chi3ContraBase3(ate)
}

// Quanto cada sequencia aguenta com discrepancia <= C.
export function quantoAguenta () {
  const linhas = []
  const L = liouville(5000)
  const X = sequenciaChi3(5000)
  for (const C of [1, 2, 3]) {
    const qL = primeiraQuebra(L, C)
    const qX = primeiraQuebra(X, C)
    const otimo = C <= 2 ? varreMultiplicativa(C, 4000).maior : null
    const livre = C === 1 ? varreGeral(1, 64).maior : null
    linhas.push({ C, chi3: qX - 1, liouville: qL - 1, multiplicativaOtima: otimo, livre })
  }
  return linhas
}
