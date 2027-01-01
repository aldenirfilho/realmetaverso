'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { existsSync } = require('node:fs');
const { join } = require('node:path');

require('../cinema-360x/dados.js');
require('../cinema-360x/pautas.js');
const { seed, url, ler, ranking, oportunidade, hoje } = globalThis.CineDados;
const { projetos, sugerir, gerar } = globalThis.CinePautas;
const data = '2024-02-29'; // Data de teste válida, inclusive em anos não bissextos.
const termos = (dados, tipo) => ranking(dados, tipo).map((r) => r.termo);

test('A referência brasileira separa procura de alta e mantém as grafias originais', () => {
  const fonte = new URL(url);
  assert.equal(fonte.hostname, 'trends.google.com');
  assert.equal(fonte.searchParams.get('gprop'), 'youtube');
  assert.equal(fonte.searchParams.get('geo'), 'BR');
  assert.equal(fonte.searchParams.get('date'), 'now 7-d');
  assert.match(seed.origem, /Google Trends/);
  assert.equal(seed.data, '2026-12-31');
  const principais = ranking(seed.dados, 'indice');
  const subindo = ranking(seed.dados, 'alta');
  assert.equal(principais.length, 25);
  assert.equal(subindo.length, 11);
  assert.deepEqual(principais[0], { termo: 'música', indice: 100, alta: null, conc: null, dia: 68, blocos: [63, 81.7, 88] });
  assert.equal(principais.find((r) => r.termo === 'musica').indice, 50);
  assert.deepEqual(
    subindo.slice(0, 2).map((r) => [r.termo, r.alta]),
    [
      ['cuba', 650],
      ['ano novo', 550],
    ],
  );
  assert.equal(subindo[0].indice, null);
  assert.deepEqual(ranking(seed.dados, 'op'), []);
});

test('Índice de 50 e concorrência de 35 incluem os limites. Sem as duas medidas não há oportunidade', () => {
  for (const [indice, conc, esperado] of [
    [50, 35, true],
    [50, 0, true],
    [100, 35, true],
    [49.99, 0, false],
    [100, 35.01, false],
    [null, 0, false],
    [50, null, false],
    [0, 0, false],
    [undefined, 0, false],
    [70, undefined, false],
    [NaN, 1, false],
    [100, NaN, false],
    [100, -1, false],
    ['90', 0, false],
    [90, '0', false],
  ]) {
    assert.equal(oportunidade({ indice, conc, alta: 800 }), esperado, [indice, conc].join('/'));
  }
});

test('Zero é uma medida. A ausência de uma medida não recebe valor estimado', () => {
  const { dados } = ler(
    'termo;índice;alta;concorrência\nA;0;0;0\nB;70;;\nC;;40;0\nD;50;0;0\nE;50;60;35\nF;80;—;35',
    data,
  );
  const antes = JSON.stringify(dados);
  assert.deepEqual(dados[0], { termo: 'A', indice: 0, alta: 0, conc: 0 });
  assert.deepEqual(termos(dados, 'indice'), ['F', 'B', 'D', 'E', 'A']);
  assert.deepEqual(termos(dados, 'alta'), ['E', 'C']);
  assert.deepEqual(termos(dados, 'op'), ['F', 'D', 'E']);
  assert.equal(JSON.stringify(dados), antes);
});

test('CSV do Trends em português combina as duas seções, sem perder acentos ou aspas', () => {
  const texto = [
    '\uFEFFCategoria: Todas as categorias',
    '',
    'PRINCIPAIS',
    '"Música, ao vivo",100',
    'musica,44',
    '"Rádio ""A""",32',
    '',
    'EM ASCENSÃO',
    '"MU\u0301SICA, AO VIVO",+50%',
    'novo,Grande aumento',
    'outro,+1.250%',
  ].join('\r\n');
  const lote = ler(texto, data);
  assert.equal(lote.data, data);
  assert.equal(lote.dados.length, 5);
  assert.deepEqual(lote.dados[0], { termo: 'Música, ao vivo', indice: 100, alta: 50, conc: null });
  assert.deepEqual(termos(lote.dados, 'indice'), ['Música, ao vivo', 'musica', 'Rádio "A"']);
  assert.deepEqual(
    ranking(lote.dados, 'alta').map((r) => r.alta),
    ['salto', 1250, 50],
  );
});

test('TOP e RISING, tabulação e vírgula decimal têm o mesmo tratamento de métricas', () => {
  const { dados } = ler('Category: All categories\nTOP\nA,65\nRISING\nA,"+1,200%"\nB,Breakout\nC,50', data);
  assert.deepEqual(dados[0], { termo: 'A', indice: 65, alta: 1200, conc: null });
  assert.deepEqual(termos(dados, 'alta'), ['B', 'A', 'C']);
  assert.equal(dados[2].indice, null);
  assert.equal(dados[2].alta, 50);
  const tabela = ler('Consulta\tÍndice\tAlta\tConcorrência\nJogo\t50,5\t+2,5%\t35', data);
  assert.deepEqual(tabela.dados, [{ termo: 'Jogo', indice: 50.5, alta: 2.5, conc: 35 }]);
});

test('O cabeçalho entre aspas e o separador interno da consulta não contam como dados', () => {
  const csv = '"Consulta","Índice","Alta","Concorrência"\n"tema; aqui",45,25,0';
  assert.deepEqual(ler(csv, data).dados, [{ termo: 'tema; aqui', indice: 45, alta: 25, conc: 0 }]);
});

test('A vírgula de milhar sem aspas em RISING jamais cria um índice de procura falso', () => {
  const lote = ler('RISING\nTema,+1,234%', data);
  assert.deepEqual(lote.dados, [{ termo: 'Tema', indice: null, alta: 1234, conc: null }]);
  assert.throws(() => ler('RISING\nTema,2,15%', data), /ambígua/);
});

test('Boletim simples e fragmento do link usam a data do próprio boletim', () => {
  const texto = data + '|música,100,,|ano novo,,500,|livros,50,0,35';
  const direto = ler(texto, '2004-01-01');
  const link = ler('https://example.org/#boletim=' + encodeURIComponent(texto));
  assert.deepEqual(link, direto);
  assert.equal(link.data, data);
  assert.match(link.origem, /Boletim/);
  assert.deepEqual(termos(link.dados, 'op'), ['livros']);
  assert.equal(link.dados[1].indice, null);
  assert.deepEqual(ler(data + '|tema,50|Tema,50|TEMA,,20,').dados, [
    { termo: 'tema', indice: 50, alta: 20, conc: null },
  ]);
});

test('Linhas inválidas rejeitam todo o lote. Datas impossíveis e futuras também são recusadas', () => {
  for (const texto of [
    'X,101',
    'X,-1',
    'X,50,,101',
    'X,50,abc,20',
    'X,50,-1%,20',
    'X,,,',
    ',50',
    'X,100,50,20,10',
    'X,30\nx,40',
    'X,,5\nx,,7',
    'X,40,,30\nX,40,,31',
    '<b>nome</b>,25',
    'X'.repeat(91) + ',25',
    '"incompleto,25',
    'X,Infinity',
  ]) {
    assert.throws(() => ler('OK,90\n' + texto, data), texto);
  }
  for (const invalida of ['2003-12-31', '2023-02-29', '2024-13-01', '2999-01-01', '31/12/2026', '']) {
    assert.throws(() => ler('A,10', invalida));
    assert.throws(() => ler('#boletim=' + encodeURIComponent(invalida + '|A,10'), data));
    if (/^\d{4}-\d\d-\d\d$/.test(invalida)) assert.throws(() => ler(invalida + '|A,10', data));
  }
  assert.equal(ler('A,10', hoje()).data, hoje());
  assert.throws(() => ler('#boletim=%ZZ'));
  assert.throws(() => ler('', data));
  assert.throws(() => ler(' '.repeat(120001), data));
  const lista = Array.from({ length: 150 }, (_, i) => 'Exemplo ' + i + ',50').join('\n');
  assert.equal(ler(lista, data).dados.length, 150);
  assert.throws(() => ler(lista + '\nOutro,50', data));
});

test('Cada projeto aponta para uma página local existente e cada termo sugere três projetos distintos', () => {
  const ids = new Set(projetos.map((p) => p.id));
  assert.equal(ids.size, projetos.length);
  for (const projeto of projetos) {
    assert.match(projeto.caminho, /^[a-z0-9/-]+\/$/);
    assert.ok(existsSync(join(__dirname, '..', projeto.caminho, 'index.html')), projeto.caminho);
    assert.ok(projeto.nome && projeto.resumo);
  }
  for (const busca of [...seed.dados.map((r) => r.termo), 'Tema livre', '🎵', '', 'a\u0301gua']) {
    const opcoes = sugerir(busca);
    assert.equal(opcoes.length, 3);
    assert.equal(new Set(opcoes).size, 3);
    assert.ok(
      opcoes.every((id) => ids.has(id)),
      busca,
    );
  }
  assert.equal(sugerir('MÚSICA')[0], 'dignitas');
  assert.equal(sugerir('Ano novo')[0], 'sobral');
  assert.equal(sugerir('Música gospel')[0], 'tradicoes');
  assert.equal(sugerir('POCUS')[0], 'pocus');
});

test('Os três formatos têm falas, imagens e blocos contíguos com término exato', () => {
  for (const termo of ['música', 'ano novo', 'tema livre']) {
    for (const projeto of projetos) {
      for (const [formato, fim] of [
        ['short', '00:45'],
        ['video', '03:00'],
        ['doc', '10:00'],
      ]) {
        const ganchos = new Set();
        for (const v of [0, 1, 2]) {
          const pauta = gerar(termo, projeto.id, formato, v);
          assert.equal(pauta.titulos.length, 3);
          assert.equal(new Set(pauta.titulos).size, 3);
          assert.ok(pauta.titulos.every((t) => t.includes(termo)));
          assert.ok(pauta.revisao && pauta.gancho);
          ganchos.add(pauta.gancho);
          let cursor = '00:00';
          for (const cena of pauta.cenas) {
            const [inicio, final] = cena.tempo.split('–');
            assert.equal(inicio, cursor);
            assert.ok(final > inicio && cena.imagem && cena.fala);
            cursor = final;
          }
          assert.equal(cursor, fim);
        }
        assert.equal(ganchos.size, 3);
      }
    }
  }
});

test('A trilha selecionada muda a encenação e a revisão. Um projeto ausente usa uma opção válida', () => {
  for (const termo of ['música', 'ano novo']) {
    const opcoes = sugerir(termo).map((id) => gerar(termo, id, 'short'));
    assert.equal(new Set(opcoes.map((p) => p.cenas[2].fala)).size, 3);
    assert.equal(new Set(opcoes.map((p) => p.revisao)).size, 3);
    assert.deepEqual(gerar(termo, 'inexistente', 'short', 3), opcoes[0]);
  }
  assert.doesNotMatch(JSON.stringify(gerar('<exemplo>\u202e', '', 'short')), /[<>\u202e]/);
});

test('A data da edição guardada continua verificável ao recarregar o Radar', () => {
  const d = JSON.parse(JSON.stringify(ler('2024-02-29|cultura;87;140;18', hoje())));
  assert.equal(globalThis.CineDados.dataValida(d.data), true);
  assert.equal(globalThis.CineDados.dataValida('2024-02-30'), false);
  assert.equal(ranking(d.dados, 'op')[0].termo, 'cultura');
});


test('O comparativo diário ordena o grupo pela média e separa ritmo de popularidade', () => {
  const { ritmo, comparar } = globalThis.CineDados;
  const diario = ranking(seed.dados, 'dia');
  assert.deepEqual(diario.map((r) => r.termo), ['música', 'mc', 'resenha', 'desenho', 'filme']);
  assert.deepEqual(diario.filter((r) => ritmo(r.blocos)?.acelerou).map((r) => r.termo), ['mc', 'resenha']);
  assert.deepEqual(ritmo(diario[2].blocos), { antes: 13.7, agora: 20.4, acelerou: true });
  assert.equal(ritmo([1.3, 1.4, 1.5]).acelerou, false);
  assert.equal(ritmo([40, 10, 70]).acelerou, false);
  for (const b of [null, undefined, [1, 2], [null, 1, 5], [8, 15, 101]]) assert.equal(ritmo(b), null);
  const grafico = new URL(comparar(seed.dados));
  assert.equal(grafico.searchParams.get('gprop'), 'youtube');
  assert.equal(grafico.searchParams.get('geo'), 'BR');
  assert.equal(grafico.searchParams.get('date'), 'now 1-d');
  assert.equal(grafico.searchParams.get('q'), 'música,desenho,filme,mc,resenha');
});

test('Boletins antigos funcionam sem 24h. Os novos aceitam médias com ou sem ritmo', () => {
  const semanal = data + '|música;87;;|casa;55;;|livro;;130;';
  const comp = semanal + '|@24h|música;26;20;23.5;44|casa;0';
  assert.equal(ranking(ler(semanal).dados, 'dia').length, 0);
  const ed = ler('#boletim=' + encodeURIComponent(comp));
  assert.deepEqual(termos(ed.dados, 'dia'), ['música', 'casa']);
  assert.equal(ed.dados[0].indice, 87);
  assert.equal(ed.dados[1].dia, 0);
  assert.equal(ed.dados[1].blocos, undefined);
  assert.deepEqual(ed.dados[0].blocos, [20, 23.5, 44]);
  assert.equal(ranking(ed.dados, 'op').length, 0);
});

test('Comparações incompletas, grafias externas e medições inválidas não substituem a edição', () => {
  const parcial = data + '|música;87;;|casa;55;;|@24h|';
  for (const t of ['casa;66', 'casa;11|casa;22', 'casa;25|musica;55', 'música;77|casa;11;22;44',
    'casa;88|música;110', 'casa;77|música;88;15;;45', 'casa;60|música;77|@24h|casa;60|música;77']) {
    assert.throws(() => ler(parcial + t), t);
  }
});
