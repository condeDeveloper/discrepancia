// O juiz. Nao importa nada de discrepancia.js.
//
// Ele refaz as contagens do jeito mais burro que ainda termina:
//
//   - geral: gera TODAS as 2^n sequencias de comprimento n e mede cada uma pela
//     definicao (toda progressao, todo prefixo);
//   - multiplicativa pequena: gera todas as 2^(primos ate n) escolhas de sinais
//     e mede pela definicao, sem o atalho de que a discrepancia e o prefixo;
//   - multiplicativa ate 247: anda por camadas, sem recursao, guardando cada
//     prefixo vivo com as somas de TODAS as progressoes, e fatora cada numero
//     por tentativa em vez de usar tabela de menor fator.

function disc (x, n) {
  let maior = 0
  for (let d = 1; d <= n; d++) {
    let s = 0
    for (let k = d; k <= n; k += d) {
      s += x[k - 1]
      const a = s < 0 ? -s : s
      if (a > maior) maior = a
    }
  }
  return maior
}

// Quantas das 2^n sequencias de comprimento n tem discrepancia <= C.
export function contaBruta (n, C) {
  const x = new Int8Array(n)
  let conta = 0
  for (let m = 0; m < 2 ** n; m++) {
    for (let i = 0; i < n; i++) x[i] = (m >> i) & 1 ? -1 : 1
    if (disc(x, n) <= C) conta++
  }
  return conta
}

function ehPrimo (p) {
  if (p < 2) return false
  for (let d = 2; d * d <= p; d++) if (p % d === 0) return false
  return true
}

function fatora (k) {
  const fs = []
  for (let d = 2; d * d <= k; d++) while (k % d === 0) { fs.push(d); k /= d }
  if (k > 1) fs.push(k)
  return fs
}

// Para cada comprimento n ate N, quantas escolhas de sinais dos primos ate n
// dao discrepancia <= C. Forca bruta sobre os primos.
export function multiplicativaBruta (N, C) {
  const primos = []
  for (let p = 2; p <= N; p++) if (ehPrimo(p)) primos.push(p)
  const fatores = [[], []]
  for (let k = 2; k <= N; k++) fatores.push(fatora(k))
  const res = [1]
  for (let n = 1; n <= N; n++) {
    const ps = primos.filter((p) => p <= n)
    const idx = new Map(ps.map((p, i) => [p, i]))
    const x = new Int8Array(n)
    let conta = 0
    for (let m = 0; m < 2 ** ps.length; m++) {
      for (let k = 1; k <= n; k++) {
        let v = 1
        for (const p of fatores[k]) if ((m >> idx.get(p)) & 1) v = -v
        x[k - 1] = v
      }
      if (disc(x, n) <= C) conta++
    }
    res.push(conta)
  }
  return res
}

// Por camadas: cada prefixo vivo guarda os sinais e as somas de todas as
// progressoes. Devolve quantos prefixos vivos ha em cada comprimento.
export function multiplicativaCamadas (C, N) {
  let vivos = [{ x: [], s: [0] }]
  const res = [1]
  for (let k = 1; k <= N; k++) {
    const fs = k === 1 ? [] : fatora(k)
    const novos = []
    for (const v of vivos) {
      let opcoes
      if (k === 1) opcoes = [1]
      else if (fs.length === 1) opcoes = [1, -1]
      else {
        let s = 1
        for (const p of fs) s *= v.x[p - 1]
        opcoes = [s]
      }
      for (const sinal of opcoes) {
        const s = v.s.slice()
        s.push(0)
        let ok = true
        for (let d = 1; d <= k; d++) {
          if (k % d !== 0) continue
          s[d] += sinal
          if (s[d] > C || s[d] < -C) { ok = false; break }
        }
        if (ok) novos.push({ x: v.x.concat([sinal]), s })
      }
    }
    vivos = novos
    res.push(vivos.length)
    if (vivos.length === 0) break
  }
  return { porComprimento: res, sobreviventes: vivos.map((v) => v.x) }
}
