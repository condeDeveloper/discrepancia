// As regras: contas feitas a mao, a definicao e os atalhos.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  discrepancia, primeiraQuebra, divisores, varreGeral, varreMultiplicativa,
  chi3, unsNaBase3, liouville, menorFator, maiorPrefixo, sorteador, proximoSinal
} from '../js/discrepancia.js'

test('discrepancia de sequencias pequenas, contadas a mao', () => {
  assert.equal(discrepancia([1]), 1)
  assert.equal(discrepancia([1, -1]), 1)
  // + + : o prefixo chega a 2
  assert.equal(discrepancia([1, 1]), 2)
  // + - - + : passo 1 da 1,0,-1,0; passo 2 da -1,0; passo 3 da -1; passo 4 da 1
  assert.equal(discrepancia([1, -1, -1, 1]), 1)
  // + - + - : passo 2 da -1,-2
  assert.equal(discrepancia([1, -1, 1, -1]), 2)
})

test('a primeira quebra e o menor prefixo cuja discrepancia passa de C', () => {
  const x = [1, -1, 1, -1, 1, -1]
  assert.equal(primeiraQuebra(x, 1), 4)
  for (let n = 1; n <= x.length; n++) {
    assert.equal(discrepancia(x.slice(0, n)) > 1, n >= 4)
  }
  assert.equal(primeiraQuebra([1, -1], 1), 0)
})

test('divisores', () => {
  assert.deepEqual(divisores(1), [1])
  assert.deepEqual(divisores(12), [1, 2, 3, 4, 6, 12])
  assert.deepEqual(divisores(49), [1, 7, 49])
})

test('toda sequencia que a busca geral devolve tem a discrepancia que ela diz', () => {
  const r = varreGeral(1)
  for (const x of r.maiores) assert.equal(discrepancia(x), 1)
  assert.equal(r.maior, 11)
})

test('a sequencia negada tem a mesma discrepancia, entao as contagens sao pares', () => {
  const r = varreGeral(1)
  for (let n = 1; n <= r.maior; n++) assert.equal(r.porComprimento[n] % 2, 0)
  const s = sorteador(7)
  for (let t = 0; t < 50; t++) {
    const x = Array.from({ length: 30 }, () => (s() < 0.5 ? 1 : -1))
    assert.equal(discrepancia(x), discrepancia(x.map((v) => -v)))
  }
})

test('completamente multiplicativa: a testemunha respeita x_ab = x_a x_b', () => {
  const r = varreMultiplicativa(2)
  const x = r.testemunhas[0]
  for (let a = 1; a <= x.length; a++) {
    for (let b = 1; a * b <= x.length; b++) assert.equal(x[a * b - 1], x[a - 1] * x[b - 1])
  }
})

test('o atalho: numa sequencia completamente multiplicativa a discrepancia e o maior prefixo', () => {
  const L = liouville(300)
  for (const n of [5, 13, 50, 120, 300]) {
    assert.equal(discrepancia(L.slice(0, n)), maiorPrefixo(L.slice(0, n)).maior)
  }
})

test('chi3: tira os fatores 3, resto 1 da +1 e resto 2 da -1', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map(chi3), [1, -1, 1, 1, -1, -1, 1, -1, 1])
  for (let a = 1; a < 60; a++) {
    for (let b = 1; b < 60; b++) assert.equal(chi3(a * b), chi3(a) * chi3(b))
  }
})

test('algarismos 1 na base 3', () => {
  assert.equal(unsNaBase3(1), 1)
  assert.equal(unsNaBase3(4), 2) // 11
  assert.equal(unsNaBase3(13), 3) // 111
  assert.equal(unsNaBase3(9), 1) // 100
  assert.equal(unsNaBase3(8), 0) // 22
  assert.equal(unsNaBase3(7), 1) // 21
})

test('Liouville: -1 elevado ao numero de fatores primos com repeticao', () => {
  const L = liouville(12)
  assert.deepEqual(L, [1, -1, -1, 1, -1, 1, -1, -1, 1, 1, -1, -1])
  const f = menorFator(30)
  assert.equal(f[30], 2)
  assert.equal(f[29], 29)
  assert.equal(f[21], 3)
})

test('a maquina da pagina: seguindo o proximo sinal, chega aos maximos medidos', () => {
  const x = []
  for (;;) {
    const s = proximoSinal(x, 1, false, 16)
    if (!s) break
    x.push(s.sinal)
  }
  assert.equal(x.length, 11)
  assert.equal(discrepancia(x), 1)
  const y = []
  for (;;) {
    const s = proximoSinal(y, 1, true, 16)
    if (!s) break
    y.push(s.sinal)
  }
  assert.equal(y.length, 9)
  // multiplicativa: o termo composto vem forcado
  assert.deepEqual(proximoSinal([1, -1, -1], 2, true, 4).sinal, 1)
})
