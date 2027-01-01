/* Ciência 360X de Desafios Acadêmicos · ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X
   Missão de amostra, simulador da temporada e teto do piloto. Tudo roda neste aparelho. */
(function (raiz) {
  'use strict';

  /* ---------- Regras do programa: uma só fonte para a página e para os testes ---------- */
  const R = { missao: 10, forja: 30, justa: 50, torneio: 100, pergaminho: 80, preTeste: 2, mencao: 700, semanas: 6,
    constancia: 10, guilda: 60, certificados: 100, porGuilda: 5, minMissoes: 4 };
  const METAS = [{ mais: 3, vale: 30 }, { mais: 5, vale: 40 }, { mais: 8, vale: 50 }];
  const XP_MAX = R.semanas * (5 * R.missao + R.forja + R.justa) + R.torneio + R.pergaminho + 30 * R.preTeste;

  const metasPara = pre => pre >= 23 ? [{ alvo: 28, vale: 50 }] : METAS.map(m => ({ alvo: pre + m.mais, mais: m.mais, vale: m.vale }));

  function temporada(e) {
    const s = e.semanas;
    const xp = s * (e.missoes * R.missao + (e.forja ? R.forja : 0) + (e.justa ? R.justa : 0)) +
      (e.torneio ? R.torneio : 0) + (e.pergaminho ? R.pergaminho : 0) + e.pre * R.preTeste;
    const constancia = e.missoes >= R.minMissoes && e.forja ? s * R.constancia : 0;
    const metas = metasPara(e.pre), m = metas[Math.min(e.meta, metas.length - 1)];
    const meta = e.torneio && e.bateu ? m.vale : 0;
    const guilda = e.guilda ? R.guilda : 0;
    return { xp, mencao: xp >= R.mencao, constancia, meta, guilda, total: constancia + meta + guilda };
  }

  const teto = alunos => alunos * (R.semanas * R.constancia + 50) + R.porGuilda * R.guilda + R.certificados;

  /* ---------- Conteúdo ---------- */
  const QUESTOES = [
    { t: 'Choque séptico', c: 'Mulher de 48 anos com pneumonia. Depois da expansão inicial com cristaloide, a pressão arterial média segue em 52 mmHg. Qual é a melhor conduta inicial com vasopressor?',
      o: ['Dopamina, com alvo de PAM de 80 mmHg', 'Noradrenalina, com alvo inicial de PAM de 65 mmHg', 'Vasopressina isolada, com alvo de PAM de 65 mmHg', 'Esperar o acesso central para iniciar qualquer vasopressor'], k: 1,
      v: 'A noradrenalina é o vasopressor de primeira linha, e o alvo inicial de PAM no adulto jovem fica em torno de 65 mmHg. Ela pode começar em veia periférica de bom calibre, sob vigilância, para não atrasar a pressão. A vasopressina entra como segunda droga.',
      f: ['Surviving Sepsis Campaign 2026', 'https://doi.org/10.1097/CCM.0000000000007075'] },
    { t: 'Ventilação na SDRA', c: 'Homem de 170 cm e 98 kg, intubado por SDRA grave. O peso predito é 66 kg. Qual volume corrente inicial você programa?',
      o: ['590 mL, 6 mL/kg do peso real', '790 mL, 12 mL/kg do peso predito', '400 mL, 6 mL/kg do peso predito', '660 mL, 10 mL/kg do peso predito'], k: 2,
      v: 'O pulmão acompanha a altura, não o peso da balança. Com 6 mL/kg de peso predito e pressão de platô de até 30 cmH₂O, a mortalidade caiu de 39,8% para 31,0% no ensaio da ARDSNet.',
      f: ['ARDSNet 2000', 'https://doi.org/10.1056/NEJM200005043421801'] },
    { t: 'Hipercalemia', c: 'Paciente com doença renal crônica, potássio de 7,4 mEq/L e QRS alargado no eletrocardiograma. O que vem primeiro?',
      o: ['Cálcio intravenoso para proteger a membrana cardíaca', 'Insulina com glicose para levar o potássio à célula', 'Resina de troca por via oral e repetir o exame', 'Furosemida em dose alta e aguardar a diurese'], k: 0,
      v: 'Com alteração no eletrocardiograma, o risco imediato é a arritmia. O cálcio estabiliza a membrana em minutos, mas não baixa o potássio. Insulina com glicose e beta-2 agonista vêm em seguida, junto com o plano de eliminação, que pode ser diálise.',
      f: ['KDIGO 2020', 'https://doi.org/10.1016/j.kint.2019.09.018'] },
    { t: 'Anafilaxia', c: 'Minutos depois de um antibiótico, o paciente tem urticária, sibilos e queda da pressão. Qual é o primeiro medicamento?',
      o: ['Hidrocortisona intravenosa', 'Anti-histamínico intravenoso', 'Salbutamol inalatório', 'Adrenalina intramuscular na coxa'], k: 3,
      v: 'A adrenalina intramuscular é a primeira linha e não espera os outros remédios. Anti-histamínico e corticoide não tratam a obstrução da via aérea nem o choque. Suspenda o antibiótico e deite o paciente, se ele tolerar.',
      f: ['World Allergy Organization 2020', 'https://doi.org/10.1016/j.waojou.2020.100472'] },
    { t: 'Estado de mal epiléptico', c: 'Adulto em crise tônico-clônica há 6 minutos, sem acesso venoso. A glicemia capilar é 110 mg/dL. O que fazer agora?',
      o: ['Aguardar até 30 minutos para confirmar o diagnóstico', 'Midazolam intramuscular em dose plena', 'Fenitoína como primeira droga, após obter acesso', 'Levar à tomografia antes de medicar'], k: 1,
      v: 'Crise convulsiva que passa de 5 minutos já se trata como estado de mal. Sem acesso venoso, o midazolam intramuscular foi superior ao lorazepam intravenoso. Erro comum é dar metade da dose por medo de depressão respiratória.',
      f: ['American Epilepsy Society 2016', 'https://doi.org/10.5698/1535-7597-16.1.48'] }
  ];

  const ESCUDO = 'M33 2 62 12V40C62 60 46 70 33 76 20 70 4 60 4 40V12Z';
  const DESAFIOS = [
    ['Missão Diária', 'Cinco vezes por semana, 10 minutos', 'Cinco questões comentadas por dia. Vale completar, não gabaritar.', 10, 'Constância', '#d9b25f',
      '<path d="M33 12l4.5 7v28h-9V19z"/><path d="M21 47h24v5H21zM30.5 52h5v9h-5z"/><circle cx="33" cy="64" r="4"/>'],
    ['Forja do Erro', 'Uma vez por semana, 10 minutos', 'Três linhas: o que marquei, por que errei e qual é a regra certa.', 30, 'Constância', '#eda63a',
      '<path d="M13 37h40c-2 7-8 9-13 10v7h7v6H19v-6h7v-7c-7-1-12-4-13-10z"/><path d="M23 18h19v9H23zM30 27h4v7h-4z"/>'],
    ['Justa de Casos', 'Uma vez por semana, 40 minutos', 'A guilda resolve um caso fictício e defende a conduta em 5 minutos.', 50, 'Guilda', '#4fd8e8',
      '<path d="M15 15l4-1 33 46-4 3zM51 15l-4-1-33 46 4 3z"/><circle cx="33" cy="38" r="9"/>'],
    ['Grande Torneio', 'Na semana 6, 60 minutos', 'Prova final de 30 questões, sem IA. Mostra se você bateu a sua meta.', 100, 'Meta Pessoal', '#f2d38a',
      '<path d="M21 17h24v13c0 10-5 16-12 16s-12-6-12-16z"/><path d="M14 20h7v5h-3c0 5 1 8 4 10v5c-6-2-8-9-8-20zM52 20h-7v5h3c0 5-1 8-4 10v5c6-2 8-9 8-20zM31 46h4v8h-4zM23 54h20v6H23z"/>'],
    ['Pergaminho', 'Opcional, uma vez na temporada', 'Você explica um artigo aos colegas em uma página.', 80, '', '#8fc79a',
      '<path d="M17 15h32v8H17zM17 53h32v8H17zM21 23h24v30H21z"/><path d="M25 30h16M25 37h16M25 44h10" stroke="#8fc79a" stroke-width="3"/>']
  ];

  const REINO = [
    ['XP mede honra e não vira dinheiro', 'Doutrina do XP de Honra e Mérito', [8]],
    ['Errar não tira ponto', 'Conservação do XP: soma ou deixa de somar', [31]],
    ['Ninguém compra vantagem', 'Ordens da Arena e do Traje', [54]],
    ['A disputa é de ideias, sem combate', 'Olimpíadas Mágicas', [13, 55]],
    ['Há prêmio para quem lidera, sobe ou começa', 'Regra dos Três Terços', [63]],
    ['Os alunos vêm das Academias', 'Academias do Reino', [76]],
    ['A entrada é gratuita', 'Obra da Porta Aberta', [93]],
    ['A virtude é reconhecida e a dificuldade recebe ajuda', 'Bolsa de Estudos e Empresas Universitárias', [98]]
  ];

  const EFEITOS = [
    ['Pagar por livro lido', 'Dallas, compreensão de leitura', 0.18, '+0,18'],
    ['Pagar por nota em prova', 'Nova York, leitura no 4º ano', -0.036, '−0,04'],
    ['Pagar por nota do curso', 'Chicago, matemática', -0.01, '−0,01']
  ];

  const api = { R, METAS, XP_MAX, metasPara, temporada, teto, QUESTOES, REINO };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  /* ---------- Página ---------- */
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const real = n => 'R$ ' + n.toLocaleString('pt-BR');
  const CHAVE = 'ciencia360x:v1';
  const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (_) { return {}; } };
  const guardar = o => { try { localStorage.setItem(CHAVE, JSON.stringify(Object.assign(ler(), o))); } catch (_) { /* sem cópia local */ } };

  $('lista-desafios').innerHTML = DESAFIOS.map(d =>
    `<li><svg viewBox="0 0 66 78" aria-hidden="true"><path d="${ESCUDO}" fill="${d[5]}"/><path d="M33 8 56 16V40C56 56 43 64 33 69Z" fill="#000" opacity=".14"/><g fill="#14100a">${d[6]}</g></svg>
    <div><h3>${d[0]}</h3><small>${d[1]}</small></div><p>${d[2]}</p><div class="xp">${d[3]} <small>XP</small></div>
    <div class="vale${d[4] ? '' : ' nao'}">${d[4] ? 'Prêmio: ' + d[4] : 'Só honra'}</div></li>`).join('');

  $('lista-reino').innerHTML = REINO.map(r =>
    `<li><b>${r[0]}</b><span>${r[1]}</span><span>${r[2].map(n => `<a href="../atos/#ato-${n}">Ato nº ${n}</a>`).join(' · ')}</span></li>`).join('');

  /* O zero fica em 20% da largura; cada 0,01 ocupa 3,1%. */
  $('efeitos').innerHTML = EFEITOS.map(e => {
    const larg = Math.abs(e[2]) / 0.32 * 100, ini = e[2] < 0 ? 20 - larg : 20;
    return `<div class="efeito"><div><b>${e[0]}</b><small>${e[1]}</small></div><div class="eixo" role="img" aria-label="${e[3]} desvio-padrão"><i class="${e[2] > 0.1 ? 'sim' : ''}" style="left:${ini}%;width:${larg}%"></i><b style="left:calc(${e[2] < 0 ? 20 : 20 + larg}% + 10px)">${e[3]}</b></div></div>`;
  }).join('');

  /* ---------- Missão ---------- */
  const folha = $('folha');
  let marcou = [];
  const salvo = ler();
  if (Array.isArray(salvo.marcou) && salvo.marcou.every((n, i) => i < 5 && Number.isInteger(n) && n >= 0 && n < 4)) marcou = salvo.marcou;
  let forjada = !!salvo.forjada, atual = marcou.length, foco = false;

  const acertos = () => marcou.filter((m, i) => m === QUESTOES[i].k).length;
  const placarMissao = () => { $('xp-missao').textContent = (marcou.length === 5 ? R.missao : 0) + (forjada ? R.forja : 0); };
  const passos = () => '<div class="passo" aria-hidden="true">' + QUESTOES.map((q, i) =>
    `<i class="${i < marcou.length ? (marcou[i] === q.k ? 'ok' : 'er') : i === atual ? 'ja' : ''}"></i>`).join('') + '</div>';

  function questao() {
    const q = QUESTOES[atual], dada = marcou[atual];
    folha.innerHTML = passos() + `<p class="fino">Questão ${atual + 1} de 5 · ${q.t}</p><h3 class="caso" id="enunciado" tabindex="-1" style="font-family:var(--f-corpo);font-weight:400;line-height:1.5">${q.c}</h3>
      <div class="op" role="group" aria-labelledby="enunciado">${q.o.map((o, i) =>
        `<button type="button" data-i="${i}" ${dada !== undefined ? 'disabled' : ''} class="${dada === undefined ? '' : i === q.k ? 'certa' : i === dada ? 'errada' : ''}">${dada !== undefined && i === q.k ? '✅ ' : dada === i ? '🟠 ' : ''}${o}</button>`).join('')}</div>` +
      (dada === undefined ? '' : `<div class="volta"><p><b>${dada === q.k ? 'Certo.' : 'Ainda não. Este erro vale ouro na Forja.'}</b> ${q.v}</p>
        <p class="fino">Fonte: <a href="${q.f[1]}">${q.f[0]}</a></p><button type="button" class="btn forte" id="segue">${atual < 4 ? 'Próxima questão' : 'Ver o resultado'}</button></div>`);
    if (foco) $(dada === undefined ? 'enunciado' : 'segue').focus({ preventScroll: true });
  }

  function resultado() {
    const a = acertos(), err = QUESTOES.map((q, i) => i).filter(i => marcou[i] !== QUESTOES[i].k);
    const tema = err.length ? QUESTOES[err[0]].t : '';
    folha.innerHTML = passos() + `<h3 id="enunciado" tabindex="-1">Missão completa: ${a} de 5 acertos</h3>
      <p>${a === 5 ? 'Você gabaritou. Use a Forja para uma dúvida que ainda tenha.' : 'Os 10 XP são seus do mesmo jeito: a Missão premia quem aparece.'}</p>
      <div class="forja"><h3 style="margin-top:1.4rem">🔥 Forja do Erro</h3>
      <label for="f-marquei">O que marquei ou pensei</label><input type="text" id="f-marquei" maxlength="200" placeholder="${tema ? 'Em ' + tema.toLowerCase() + ', marquei…' : 'Eu ainda confundo…'}">
      <label for="f-porque">Por que errei</label><input type="text" id="f-porque" maxlength="200" placeholder="Li rápido e não vi que…">
      <label for="f-regra">A regra certa, com as minhas palavras</label><input type="text" id="f-regra" maxlength="200" placeholder="Da próxima vez, eu…">
      <div class="acoes"><button type="button" class="btn forte" id="forjar">${forjada ? 'Atualizar a Forja' : 'Forjar e ganhar 30 XP'}</button><button type="button" class="btn" id="copiar">Copiar as 3 linhas</button><button type="button" class="btn" id="denovo">Jogar de novo</button></div>
      <p class="fino" id="aviso" role="status">${forjada ? 'Forja feita. Ela fica guardada neste aparelho.' : ''}</p></div>`;
    const f = ler().forja || [];
    ['f-marquei', 'f-porque', 'f-regra'].forEach((id, i) => { $(id).value = f[i] || ''; });
    if (foco) $('enunciado').focus({ preventScroll: true });
  }

  const desenha = () => { placarMissao(); if (atual > 4) resultado(); else questao(); };
  const linhas = () => ['f-marquei', 'f-porque', 'f-regra'].map(id => $(id).value.trim());

  folha.addEventListener('input', () => guardar({ forja: linhas() }));
  folha.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    foco = true;
    if (b.dataset.i !== undefined && marcou[atual] === undefined) { marcou[atual] = +b.dataset.i; guardar({ marcou }); desenha(); }
    else if (b.id === 'segue') { atual++; desenha(); }
    else if (b.id === 'forjar') {
      if (linhas().some(l => l.length < 3)) { $('aviso').textContent = 'Preencha as três linhas para forjar.'; return; }
      forjada = true; guardar({ forja: linhas(), forjada }); placarMissao();
      b.textContent = 'Atualizar a Forja'; $('aviso').textContent = 'Forja feita: +30 XP. Releia estas linhas amanhã.';
    } else if (b.id === 'copiar') {
      const [m, p, r] = linhas(), texto = 'Forja do Erro · Ciência 360X\n1. O que marquei: ' + m + '\n2. Por que errei: ' + p + '\n3. A regra certa: ' + r;
      const falhou = () => { $('aviso').textContent = 'Não consegui copiar. Selecione o texto e copie à mão.'; };
      try { navigator.clipboard.writeText(texto).then(() => { $('aviso').textContent = 'Copiado.'; }, falhou); } catch (_) { falhou(); }
    } else if (b.id === 'denovo') { marcou = []; atual = 0; forjada = false; guardar({ marcou, forjada, forja: [] }); desenha(); }
  });

  /* ---------- Simulador ---------- */
  const caixas = { forja: 's-forja', justa: 's-justa', torneio: 's-torneio', bateu: 's-bateu', guilda: 's-guilda', pergaminho: 's-perg' };
  let meta = 1;
  const sim = salvo.sim;
  if (sim) {
    [['missoes', 's-missoes'], ['semanas', 's-semanas'], ['pre', 's-pre']].forEach(([k, id]) => { if (Number.isFinite(sim[k])) $(id).value = sim[k]; });
    Object.entries(caixas).forEach(([k, id]) => { if (typeof sim[k] === 'boolean') $(id).checked = sim[k]; });
    if ([0, 1, 2].includes(sim.meta)) meta = sim.meta;
  }

  function simula() {
    const e = { missoes: +$('s-missoes').value, semanas: +$('s-semanas').value, pre: +$('s-pre').value, meta };
    Object.entries(caixas).forEach(([k, id]) => { e[k] = $(id).checked; });
    $('o-missoes').textContent = e.missoes; $('o-semanas').textContent = e.semanas + ' de 6'; $('o-pre').textContent = e.pre + ' de 30';
    const ms = metasPara(e.pre);
    $('metas').innerHTML = ms.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="${ms.length === 1 || i === meta}">${m.mais ? '+' + m.mais + ' acertos' : m.alvo + ' acertos'} · R$ ${m.vale}</button>`).join('');
    const r = temporada(e);
    $('p-xp').textContent = r.xp.toLocaleString('pt-BR');
    $('p-barra').style.width = Math.min(100, r.xp / XP_MAX * 100) + '%';
    $('p-mencao').textContent = r.mencao ? '📜 Menção Honrosa conquistada.' : 'Faltam ' + (R.mencao - r.xp) + ' XP para a Menção Honrosa.';
    $('p-total').textContent = real(r.total);
    $('p-dl').innerHTML = [['Constância', r.constancia], ['Meta Pessoal', r.meta], ['Guilda campeã', r.guilda]].map(x => `<dt>${x[0]}</dt><dd>${real(x[1])}</dd>`).join('');
    guardar({ sim: e });
  }
  $('sim').addEventListener('input', simula);
  $('metas').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (metasPara(+$('s-pre').value).length > 1) meta = +b.dataset.m;
    const i = b.dataset.m; simula(); $('metas').querySelector(`[data-m="${i}"]`).focus();
  });
  $('s-alunos').addEventListener('input', () => {
    const n = +$('s-alunos').value;
    $('o-alunos').textContent = n; $('o-teto').textContent = real(teto(n)); $('o-guildas').textContent = esc(n / R.porGuilda) + ' guildas de 5 pessoas';
  });

  simula(); desenha();
})(this);
