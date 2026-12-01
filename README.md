# Discrepância de Erdős

O problema da discrepância de Erdős medido por busca exata, em JavaScript puro, sem dependência nenhuma.

Escreva uma sequência de +1 e −1. Some os termos de passo 1, de passo 2 (`x2 + x4 + x6 + ...`), de passo 3, e assim por diante, parando onde quiser. A **discrepância** é a maior soma, em módulo, que aparece em alguma dessas progressões. Erdős perguntou se ela pode ficar limitada para sempre, e Tao provou em 2015 que não. Este repositório mede onde ela estoura.

**Página jogável:** <https://condedeveloper.github.io/discrepancia/>

---

## Os quatro achados

**1. Com discrepância 1, o máximo é 11 termos, e só 4 sequências chegam lá.** A busca inteira tem 33 nós. As quatro são duas e suas negativas, e só diferem no último termo: `+−−+−++−−+` seguido de qualquer sinal. O 11 é primo, então só as progressões de passo 1 e 11 passam por ele, e a de passo 1 está em zero no 10. Do 2 em diante, cada comprimento tem 2 ou 4 sequências, alternando.

**2. As completamente multiplicativas de discrepância 2 param em 246, em exatamente 500 sequências.** Se `x(ab) = x(a)·x(b)`, basta escolher o sinal de cada primo, e a soma de passo `d` vira `x(d)` vezes o prefixo: a discrepância é só o maior prefixo em módulo. A busca percorre tudo em **52.201 nós**. Chegam ao 246 **500** escolhas de sinais, e ao 247 nenhuma.

**3. O muro do 247 tem nome: 13 × 19.** Dos 53 primos até 246, **33 têm o mesmo sinal nas 500 sequências**. As 500 terminam com soma **−2**, e `x13 = −1` e `x19 = +1` estão entre os forçados. Então `x247 = −1` em todas, e a soma vai a −3.

**4. A χ₃ conta algarismos 1 na base 3.** Tirando os fatores 3, resto 1 dá +1 e resto 2 dá −1. O prefixo dessa sequência é **exatamente o número de algarismos 1 do índice na base 3**, conferido de 1 a 1.000.000. Ele chega a 1, 2, 3, ... nos índices 1, 4, 13, 40, 121, ..., 797.161 (os números `1`, `11`, `111`, ... da base 3). A discrepância cresce só como log₃ n, e ainda assim com limite 2 ela aguenta só **12 termos**, contra 246 da melhor.

---

## As tabelas

Todos os números abaixo saem de `node ferramentas/medidor.js` e estão presos em `testes/medidas.test.js`. Nenhum foi digitado à mão.

### Discrepância 1, sem restrição

| comprimento | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sequências | 2 | 2 | 4 | 2 | 4 | 2 | 4 | 2 | 4 | 2 | 4 | 0 |

### Completamente multiplicativas

| limite | maior comprimento | sequências no máximo | nós da busca |
| --- | --- | --- | --- |
| 1 | 9 | 1 (`+−−+−++−+`) | 12 |
| 2 | 246 | 500 | 52.201 |

Com limite 2, quantas chegam a cada comprimento perto do fim:

| n | 240 | 241 | 242 | 243 | 244 | 245 | 246 | 247 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chegam | 500 | 750 | 750 | 500 | 500 | 500 | 500 | 0 |

Os 20 primos livres nas 500: 71, 73, 97, 101, 103, 107, 109, 163, 167, 173, 179, 193, 197, 199, 211, 223, 229, 233, 239, 241. Todos os outros 33 têm sinal forçado, a começar por `x2 = x3 = x5 = x7 = −1` e `x11 = +1`.

### O maior comprimento com discrepância ≤ C

| C | χ₃ | Liouville | melhor multiplicativa | sem restrição |
| --- | --- | --- | --- | --- |
| 1 | 3 | 7 | 9 | 11 |
| 2 | 12 | 12 | 246 | não medida |
| 3 | 39 | 19 | não medida | não medida |

Sem restrição com C = 2 o máximo é 1.160, achado por Konev e Lisitsa com um resolvedor SAT. Esta busca não chega lá, e a tabela não finge que chegou. Com C = 3 nem a multiplicativa termina.

### A busca contra o juiz

| conferência | faixa | resultado |
| --- | --- | --- |
| sem restrição, C = 1, contra as 2ⁿ sequências | n de 1 a 20 | 20 de 20 iguais |
| sem restrição, C = 2, contra as 2ⁿ sequências | n de 1 a 18 | 18 de 18 iguais (2.784 no 18) |
| multiplicativa, C = 1, contra todos os sinais dos primos | n de 1 a 40 | 40 de 40 iguais |
| multiplicativa, C = 2, contra todos os sinais dos primos | n de 1 a 60 | 60 de 60 iguais |
| multiplicativa, C = 2, por camadas | n de 1 a 247 | 0 divergências, 0 vivas no 247 |

---

## Como funciona

**A busca** (`js/discrepancia.js`) acrescenta um termo por vez. Ao entrar `x(n)`, só mudam as somas das progressões cujo passo divide `n`, então ela atualiza essas e corta na hora em que uma passa do limite. No modo multiplicativo ela só escolhe sinal nos primos; o composto `n` vale `x(p)·x(n/p)`, com `p` o menor fator.

**O juiz** (`js/juiz.js`) não importa nada da busca. Ele gera todas as 2ⁿ sequências (ou todas as escolhas de sinais dos primos) e mede cada uma pela definição, toda progressão e todo prefixo, sem o atalho de que a discrepância multiplicativa é o prefixo. Até o 247 ele anda por camadas, sem recursão, com cada prefixo vivo guardando as somas de todas as progressões, e fatora cada número por tentativa em vez de usar a tabela de menor fator da busca.

**A página** usa o mesmo arquivo. A máquina dela olha 16 termos à frente; ela não é a busca exata, e no modo multiplicativo com limite 2 para bem antes de 246. Por isso há o botão que carrega uma das 500.

---

## O que as medidas me corrigiram

- **Escrevi no teste que 9 tem zero algarismos 1 na base 3.** Nove é `100`, que tem um. O teste quebrou na primeira rodada, e o caso de zero ficou com o 8, que é `22`.

---

## Como rodar

Precisa de Node 20 ou mais novo. Sem dependência nenhuma.

```bash
npm test                               # a suíte inteira (23 testes)
npm run medir                          # todas as tabelas
node ferramentas/medidor.js forcados   # uma tabela só
```

## Licença

MIT
