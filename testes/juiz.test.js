// A busca contra o juiz, que nao importa nada dela.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { confrontoGeral, confrontoMultiplicativa, confrontoCamadas } from '../js/medidas.js'

test('discrepancia 1, sem restricao: a busca bate com as 2^n sequencias ate n = 20', () => {
  for (const l of confrontoGeral(1, 20)) assert.equal(l.busca, l.bruta, `n = ${l.n}`)
})

test('discrepancia 2, sem restricao: a busca bate com as 2^n sequencias ate n = 18', () => {
  for (const l of confrontoGeral(2, 18)) assert.equal(l.busca, l.bruta, `n = ${l.n}`)
})

test('multiplicativa, discrepancia 1: bate com todas as escolhas de sinais ate n = 40', () => {
  for (const l of confrontoMultiplicativa(1, 40)) assert.equal(l.busca, l.bruta, `n = ${l.n}`)
})

test('multiplicativa, discrepancia 2: bate com todas as escolhas de sinais ate n = 60', () => {
  for (const l of confrontoMultiplicativa(2, 60)) assert.equal(l.busca, l.bruta, `n = ${l.n}`)
})

test('o juiz por camadas, sem o atalho do prefixo, chega ao mesmo 246 e morre no 247', () => {
  const c = confrontoCamadas()
  assert.equal(c.difs, 0)
  assert.equal(c.ultimo, 247)
  assert.equal(c.vivosNoUltimo, 0)
})
