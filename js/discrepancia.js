// O problema da discrepancia de Erdos, em sequencias de +1 e -1.
//
// Uma progressao aritmetica homogenea e d, 2d, 3d, ..., kd. A discrepancia de
// uma sequencia x_1, x_2, ..., x_n e o maior |x_d + x_2d + ... + x_kd| sobre
// todo d e todo k com kd <= n. Erdos perguntou se ela pode ficar limitada para
// sempre; Tao provou em 2015 que nao. Aqui ela e medida em comprimentos finitos.
//
// Convencao: x[0] e x_1. Todo vetor guarda +1 ou -1.

// A definicao, sem atalho nenhum: toda progressao, todo prefixo.
export function discrepancia (x) {
  const n = x.length
  let maior = 0
  for (let d = 1; d <= n; d++) {
    let s = 0
    for (let k = d; k <= n; k += d) {
      s += x[k - 1]
      if (s > maior) maior = s
      else if (-s > maior) maior = -s
    }
  }
  return maior
}

// O primeiro comprimento em que a discrepancia passa de C (ou 0 se nunca passa).
export function primeiraQuebra (x, C) {
  const n = x.length
  const soma = new Int32Array(n + 1)
  for (let k = 1; k <= n; k++) {
    for (const d of divisores(k)) {
      soma[d] += x[k - 1]
      if (Math.abs(soma[d]) > C) return k
    }
  }
  return 0
}

const cacheDiv = [[], [1]]
export function divisores (k) {
  while (cacheDiv.length <= k) {
    const m = cacheDiv.length
    const ds = []
    for (let d = 1; d * d <= m; d++) {
      if (m % d === 0) {
        ds.push(d)
        if (d * d !== m) ds.push(m / d)
      }
    }
    cacheDiv.push(ds.sort((a, b) => a - b))
  }
  return cacheDiv[k]
}

// Todas as sequencias de discrepancia <= C, sem restricao nenhuma, por busca em
// profundidade. Ao acrescentar x_n, so mudam as somas das progressoes cujo passo
// divide n: as outras nao passam por n.
//
// Devolve quantas existem de cada comprimento (porComprimento[n]), o maior
// comprimento alcancado e as sequencias desse comprimento maximo.
export function varreGeral (C, teto = 64) {
  const porComprimento = [1]
  const maiores = []
  let maior = 0
  let nos = 0
  const soma = new Int32Array(teto + 2)
  const x = []
  function vai (n) {
    nos++
    if (n > maior) { maior = n; maiores.length = 0 }
    if (n === maior) maiores.push(x.slice())
    if (n === teto) return
    const k = n + 1
    const ds = divisores(k)
    for (const v of [1, -1]) {
      let ok = true
      let i = 0
      for (; i < ds.length; i++) {
        soma[ds[i]] += v
        if (soma[ds[i]] > C || soma[ds[i]] < -C) { ok = false; i++; break }
      }
      if (ok) {
        porComprimento[k] = (porComprimento[k] || 0) + 1
        x.push(v)
        vai(k)
        x.pop()
      }
      for (let j = 0; j < i; j++) soma[ds[j]] -= v
    }
  }
  vai(0)
  for (let k = 0; k <= maior + 1; k++) porComprimento[k] = porComprimento[k] || 0
  return { porComprimento, maior, maiores, nos }
}

// Menor fator primo de cada numero ate n.
export function menorFator (n) {
  const f = new Int32Array(n + 1)
  for (let i = 2; i <= n; i++) {
    if (f[i] === 0) for (let j = i; j <= n; j += i) if (f[j] === 0) f[j] = i
  }
  return f
}

// Sequencias COMPLETAMENTE MULTIPLICATIVAS: x_ab = x_a * x_b para todo a, b.
// Basta escolher o sinal de cada primo. E aqui mora o atalho que torna o
// problema facil: a soma da progressao de passo d e x_d vezes a soma do prefixo,
// e |x_d| = 1. Entao a discrepancia e so o maior |prefixo| da propria sequencia.
//
// A busca escolhe o sinal de cada primo na hora em que ele aparece, deduz os
// compostos, e corta assim que um prefixo passa de C. Devolve quantas escolhas
// de sinais chegam a cada comprimento, o maior comprimento e uma testemunha.
//
// limiteFolhas: para de guardar testemunhas depois desse numero (a contagem
// continua exata).
export function varreMultiplicativa (C, teto = 1000, limiteFolhas = 64) {
  const f = menorFator(teto + 1)
  const x = new Int8Array(teto + 2)
  x[1] = 1
  const chegam = new Float64Array(teto + 2)
  let maior = 0
  let testemunhas = []
  let nos = 0
  function vai (n, s) {
    nos++
    chegam[n]++
    if (n > maior) { maior = n; testemunhas = [] }
    if (n === maior && testemunhas.length < limiteFolhas) testemunhas.push(Array.from(x.subarray(1, n + 1)))
    if (n === teto) return
    const k = n + 1
    if (f[k] === k) {
      for (const v of [1, -1]) {
        const t = s + v
        if (t > C || t < -C) continue
        x[k] = v
        vai(k, t)
      }
      x[k] = 0
    } else {
      const v = x[f[k]] * x[k / f[k]]
      const t = s + v
      if (t > C || t < -C) return
      x[k] = v
      vai(k, t)
      x[k] = 0
    }
  }
  // x_1 = 1 e obrigatorio: x_1 = x_1 * x_1.
  if (C >= 1) vai(1, 1)
  else chegam[0] = 1
  chegam[0] = 1
  return { chegam: Array.from(chegam.subarray(0, maior + 2)), maior, testemunhas, nos }
}

// A sequencia de Borwein, Choi e Coons: o caractere de Dirichlet modulo 3
// esticado para os multiplos de 3. Tira os fatores 3; sobra resto 1 da +1,
// resto 2 da -1. E completamente multiplicativa.
export function chi3 (n) {
  while (n % 3 === 0) n /= 3
  return n % 3 === 1 ? 1 : -1
}

export function sequenciaChi3 (n) {
  const x = new Array(n)
  for (let k = 1; k <= n; k++) x[k - 1] = chi3(k)
  return x
}

// Quantos algarismos 1 tem n escrito na base 3.
export function unsNaBase3 (n) {
  let c = 0
  while (n > 0) {
    if (n % 3 === 1) c++
    n = Math.floor(n / 3)
  }
  return c
}

// Confere, de 1 a n, que o prefixo da chi3 e exatamente o numero de algarismos 1
// na base 3. Devolve o primeiro n em que falha (0 se nao falha) e os recordes:
// o primeiro n em que o prefixo chega a cada valor.
export function chi3ContraBase3 (n) {
  let s = 0
  let falha = 0
  const recordes = []
  for (let k = 1; k <= n; k++) {
    s += chi3(k)
    if (falha === 0 && s !== unsNaBase3(k)) falha = k
    if (s > recordes.length) recordes.push(k)
  }
  return { falha, recordes, final: s }
}

// A sequencia de Liouville: (-1) elevado ao numero de fatores primos contados
// com repeticao. Completamente multiplicativa, e a mais "aleatoria" delas.
export function liouville (n) {
  const f = menorFator(n)
  const x = new Array(n)
  x[0] = 1
  for (let k = 2; k <= n; k++) x[k - 1] = -x[k / f[k] - 1]
  return x
}

// Prefixo maximo em modulo de uma sequencia (a discrepancia, quando ela e
// completamente multiplicativa) e onde ele aparece pela primeira vez.
export function maiorPrefixo (x) {
  let s = 0
  let maior = 0
  let onde = 0
  for (let k = 0; k < x.length; k++) {
    s += x[k]
    if (Math.abs(s) > maior) { maior = Math.abs(s); onde = k + 1 }
  }
  return { maior, onde }
}

// Um gerador pseudoaleatorio pequeno, para a pagina e para os testes.
export function sorteador (semente) {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6D2B79F5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Para a pagina: qual sinal acrescentar agora. Olha ate `horizonte` termos a
// frente e escolhe o sinal que sobrevive mais longe sem passar de C. Devolve
// { sinal, alcance } ou null se os dois sinais quebram ja.
// No modo multiplicativo, so os primos tem escolha; o resto e deduzido.
export function proximoSinal (x, C, multiplicativa = false, horizonte = 16) {
  const n = x.length
  const teto = n + horizonte
  const f = menorFator(teto + 1)
  const soma = new Int32Array(teto + 2)
  for (let k = 1; k <= n; k++) for (const d of divisores(k)) soma[d] += x[k - 1]
  const y = x.slice()
  function valor (k) {
    if (!multiplicativa || k === 1) return null
    if (f[k] === k) return null
    return y[f[k] - 1] * y[k / f[k] - 1]
  }
  function poe (k, v) {
    const ds = divisores(k)
    let i = 0
    let ok = true
    for (; i < ds.length; i++) {
      soma[ds[i]] += v
      if (soma[ds[i]] > C || soma[ds[i]] < -C) { ok = false; i++; break }
    }
    return { ok, i, ds }
  }
  function tira (r, v) { for (let j = 0; j < r.i; j++) soma[r.ds[j]] -= v }
  function fundo (k) {
    if (k > teto) return k - 1
    const forcado = k === 1 && multiplicativa ? 1 : valor(k)
    const opcoes = forcado === null ? [1, -1] : [forcado]
    let melhor = k - 1
    for (const v of opcoes) {
      const r = poe(k, v)
      if (r.ok) {
        y.push(v)
        melhor = Math.max(melhor, fundo(k + 1))
        y.pop()
      }
      tira(r, v)
      if (melhor === teto) break
    }
    return melhor
  }
  const k = n + 1
  const forcado = k === 1 && multiplicativa ? 1 : valor(k)
  const opcoes = forcado === null ? [1, -1] : [forcado]
  let escolha = null
  for (const v of opcoes) {
    const r = poe(k, v)
    if (r.ok) {
      y.push(v)
      const alcance = fundo(k + 1)
      y.pop()
      if (!escolha || alcance > escolha.alcance) escolha = { sinal: v, alcance }
    }
    tira(r, v)
  }
  return escolha
}
