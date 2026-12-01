// Os numeros do README presos. Se o codigo mudar e um numero mudar, quebra.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { geral, multiplicativa, forcados, porQue247, chi3, quantoAguenta } from '../js/medidas.js'

test('discrepancia 1 sem restricao: o maximo e 11, e de cada comprimento ha 2 ou 4', () => {
  const g = geral(1)
  assert.equal(g.maior, 11)
  assert.deepEqual(g.porComprimento, [1, 2, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 0])
  assert.equal(g.maiores.length, 4)
  assert.equal(g.nos, 33)
  assert.deepEqual(g.maiores[0], [1, -1, -1, 1, -1, 1, 1, -1, -1, 1, 1])
})

test('multiplicativa, discrepancia 1: o maximo e 9 e ha uma so', () => {
  const m = multiplicativa(1)
  assert.equal(m.maior, 9)
  assert.equal(m.noMaior, 1)
  assert.deepEqual(m.testemunhas[0], [1, -1, -1, 1, -1, 1, 1, -1, 1])
  assert.deepEqual(m.chegam, [1, 1, 1, 2, 1, 2, 1, 2, 1, 1, 0])
})

test('multiplicativa, discrepancia 2: o maximo e 246, com 500 sequencias', () => {
  const m = multiplicativa(2)
  assert.equal(m.maior, 246)
  assert.equal(m.noMaior, 500)
  assert.equal(m.nos, 52201)
  assert.deepEqual(m.chegam.slice(240), [500, 750, 750, 500, 500, 500, 500, 0])
})

test('das 500, 33 dos 53 primos tem sinal forcado e 20 ficam livres', () => {
  const f = forcados()
  assert.equal(f.quantas, 500)
  assert.equal(f.primos, 53)
  assert.equal(f.forcados.length, 33)
  assert.deepEqual(f.livres, [71, 73, 97, 101, 103, 107, 109, 163, 167, 173, 179, 193, 197, 199, 211, 223, 229, 233, 239, 241])
  assert.equal(f.defOk, true)
  assert.deepEqual(f.forcados.slice(0, 6), [[2, -1], [3, -1], [5, -1], [7, -1], [11, 1], [13, -1]])
})

test('247 = 13 x 19 com os dois sinais forcados, e as 500 terminam em -2', () => {
  assert.deepEqual(porQue247(), { x13: -1, x19: 1, x247: -1, finais: [-2] })
})

test('chi3: o prefixo e o numero de algarismos 1 na base 3 ate um milhao', () => {
  const c = chi3(1000000)
  assert.equal(c.falha, 0)
  assert.deepEqual(c.recordes, [1, 4, 13, 40, 121, 364, 1093, 3280, 9841, 29524, 88573, 265720, 797161])
})

test('quanto cada sequencia aguenta', () => {
  assert.deepEqual(quantoAguenta(), [
    { C: 1, chi3: 3, liouville: 7, multiplicativaOtima: 9, livre: 11 },
    { C: 2, chi3: 12, liouville: 12, multiplicativaOtima: 246, livre: null },
    { C: 3, chi3: 39, liouville: 19, multiplicativaOtima: null, livre: null }
  ])
})
