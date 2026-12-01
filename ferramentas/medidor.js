#!/usr/bin/env node
// O medidor. Roda as tabelas e cospe os numeros que vao para o README.
//
//   node ferramentas/medidor.js              todas as tabelas
//   node ferramentas/medidor.js geral        discrepancia 1 sem restricao
//   node ferramentas/medidor.js multi        completamente multiplicativas, C = 1 e 2
//   node ferramentas/medidor.js forcados     os primos de sinal forcado nas 500
//   node ferramentas/medidor.js chi3         a chi3 contra a base 3 ate um milhao
//   node ferramentas/medidor.js aguenta      quanto cada sequencia aguenta
//   node ferramentas/medidor.js juiz         a busca contra o juiz

import {
  geral, multiplicativa, forcados, porQue247, chi3, quantoAguenta,
  confrontoGeral, confrontoMultiplicativa, confrontoCamadas
} from '../js/medidas.js'

const n = (x) => Number(x).toLocaleString('pt-BR')
const sinal = (v) => (v > 0 ? '+' : '-')

function tGeral () {
  const g = geral(1)
  console.log('\n== discrepancia 1, sem restricao ==')
  console.log('  comprimento: quantas')
  for (let k = 1; k < g.porComprimento.length; k++) console.log(`  ${String(k).padStart(2)}: ${g.porComprimento[k]}`)
  console.log(`  maior comprimento: ${g.maior}, em ${g.maiores.length} sequencias, ${g.nos} nos de busca`)
  for (const x of g.maiores) console.log('   ', x.map(sinal).join(''))
}

function tMulti () {
  for (const C of [1, 2]) {
    const m = multiplicativa(C)
    console.log(`\n== completamente multiplicativas, discrepancia ${C} ==`)
    console.log(`  maior comprimento: ${m.maior}, alcancado por ${n(m.noMaior)} escolhas de sinais (${n(m.nos)} nos)`)
    if (C === 1) console.log('  chegam a cada n:', m.chegam.join(', '))
    else console.log('  chegam de 240 a 247:', m.chegam.slice(240).join(', '))
  }
}

function tForcados () {
  const f = forcados()
  console.log(`\n== as ${f.quantas} sequencias de comprimento 246 ==`)
  console.log(`  ${f.primos} primos ate 246: ${f.forcados.length} com sinal forcado, ${f.livres.length} livres`)
  console.log('  forcados:', f.forcados.map(([p, s]) => p + sinal(s)).join(' '))
  console.log('  livres:  ', f.livres.join(' '))
  console.log(`  todas tem discrepancia 2 pela definicao: ${f.defOk ? 'sim' : 'NAO'}; somas finais: ${f.finais.join(', ')}`)
  const q = porQue247()
  console.log(`  x13 = ${q.x13}, x19 = ${q.x19}, entao x247 = ${q.x247}: o prefixo vai de ${q.finais[0]} para ${q.finais[0] + q.x247}`)
}

function tChi3 () {
  const c = chi3(1000000)
  console.log('\n== chi3 contra os algarismos 1 na base 3, ate 1.000.000 ==')
  console.log(`  primeira falha: ${c.falha === 0 ? 'nenhuma' : c.falha}`)
  console.log('  primeiro n em que o prefixo chega a 1, 2, 3, ...:', c.recordes.map(n).join(', '))
}

function tAguenta () {
  console.log('\n== o maior comprimento com discrepancia <= C ==')
  for (const l of quantoAguenta()) {
    console.log(`  C = ${l.C}: chi3 ${l.chi3}, Liouville ${l.liouville}, melhor multiplicativa ${l.multiplicativaOtima ?? 'nao medida'}, sem restricao ${l.livre ?? 'nao medida'}`)
  }
}

function tJuiz () {
  console.log('\n== a busca contra o juiz ==')
  const g1 = confrontoGeral(1, 20)
  console.log(`  sem restricao, C = 1, n de 1 a 20: ${g1.filter((l) => l.busca === l.bruta).length} de 20 iguais`)
  const g2 = confrontoGeral(2, 18)
  console.log(`  sem restricao, C = 2, n de 1 a 18: ${g2.filter((l) => l.busca === l.bruta).length} de 18 iguais (no 18: ${n(g2[17].bruta)})`)
  const m1 = confrontoMultiplicativa(1, 40)
  console.log(`  multiplicativa, C = 1, n de 1 a 40: ${m1.filter((l) => l.busca === l.bruta).length} de 40 iguais`)
  const m2 = confrontoMultiplicativa(2, 60)
  console.log(`  multiplicativa, C = 2, n de 1 a 60: ${m2.filter((l) => l.busca === l.bruta).length} de 60 iguais`)
  const c = confrontoCamadas()
  console.log(`  por camadas ate o ${c.ultimo}: ${c.difs} divergencias, ${c.vivosNoUltimo} vivas no ${c.ultimo}`)
}

const tabelas = { geral: tGeral, multi: tMulti, forcados: tForcados, chi3: tChi3, aguenta: tAguenta, juiz: tJuiz }
const pedido = process.argv[2]
if (pedido) {
  if (!tabelas[pedido]) { console.error('tabela desconhecida: ' + pedido); process.exit(1) }
  tabelas[pedido]()
} else {
  for (const t of Object.values(tabelas)) t()
}
