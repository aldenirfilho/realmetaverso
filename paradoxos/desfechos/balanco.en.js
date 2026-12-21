(() => {
  'use strict';

  const area = document.getElementById('balanco');
  if (!area) return;

  const el = id => area.querySelector('#bl-' + id);
  const campos = [...area.querySelectorAll('input[data-campo]')];
  const tabelas = [...area.querySelectorAll('[data-turno]')];
  const paineis = [...area.querySelectorAll('.bl-painel')];
  const periodos = ['Before', 'After'];
  const numero = new Intl.NumberFormat('en-US', {maximumFractionDigits: 2});
  const n = valor => numero.format(valor);
  const taxa = (feitos, total) => total > 0 ? 100 * feitos / total : null;
  const pct = valor => valor === null ? 'No rate' : n(valor) + '%';
  const origem = el('origem');
  const erro = el('erro');
  const leitura = el('interpretacao');
  const danos = el('danos');
  const decisao = el('decisao');
  const baixar = el('baixar');

  function ler(tabela, i, erros) {
    const inputs = [...tabela.querySelectorAll('tbody tr')].map(linha => linha.cells[i + 1].querySelector('input'));
    const valores = inputs.map(campo => {
      const texto = campo.value.trim();
      return /^\d{1,5}$/.test(texto) ? Number(texto) : null;
    });
    const [feitos, total, gasto, energia] = valores;
    inputs.forEach((campo, j) => {
      const valor = valores[j];
      const excedeu = total !== null && valor !== null && valor > total;
      if (valor === null || excedeu) {
        const motivo = excedeu ? ' cannot exceed the total received.' :
          campo.value.trim() ? ' must be a whole number from 0 to 99,999.' : ' is blank.';
        erros.push(campo.getAttribute('aria-label') + motivo);
        campo.setAttribute('aria-invalid', 'true');
        campo.setAttribute('aria-describedby', 'bl-erro');
      } else {
        campo.removeAttribute('aria-invalid');
        campo.setAttribute('aria-describedby', 'bl-guia');
      }
    });
    const percentual = feitos !== null && feitos <= total ? taxa(feitos, total) : null;
    tabela.tFoot.rows[0].cells[i + 1].textContent = pct(percentual);
    return {turno: tabela.dataset.turno, feitos, total, gasto, energia, percentual};
  }

  function variacao([antes, depois]) {
    if (antes === null || depois === null) return 'Inconclusive comparison';
    const diferenca = depois - antes;
    const valor = Math.abs(diferenca);
    if (valor < 1e-12) return 'Stable rate';
    const quanto = valor < 0.01 ? 'less than 0.01' : n(valor);
    return (diferenca > 0 ? 'Up ' : 'Down ') + quanto +
      (quanto === '1' ? ' percentage point' : ' percentage points');
  }

  function painel(bloco, valores, nota) {
    if (nota) bloco.querySelector('p').textContent = nota;
    bloco.querySelectorAll('.bl-regua').forEach((linha, i) => {
      const barra = linha.querySelector('meter');
      barra.hidden = valores[i] === null;
      barra.value = valores[i] ?? 0;
      linha.querySelector('strong').textContent = pct(valores[i]);
    });
    bloco.querySelector('.bl-delta').textContent = variacao(valores);
  }

  function interpretar(turnos, totais) {
    const mudancas = turnos.map(([a, b]) => Math.sign(b.feitos * a.total - a.feitos * b.total));
    const [a, b] = totais;
    const geral = Math.sign(b.feitos * a.total - a.feitos * b.total);
    const peso = ' The morning goes from ' + pct(taxa(turnos[0][0].total, a.total)) + ' to ' +
      pct(taxa(turnos[0][1].total, b.total)) + ' of the requests.';
    if (geral && mudancas.every(m => m === -geral)) {
      return 'Simpson\'s paradox. ' + (geral > 0 ?
        'The overall rate rises, but falls in both shifts.' :
        'The overall rate falls, but rises in both shifts.') + peso;
    }
    const sentido = sinal => sinal > 0 ? 'rises' : sinal < 0 ? 'falls' : 'stays stable';
    return 'The rate ' + sentido(mudancas[0]) + ' in the morning and ' + sentido(mudancas[1]) + ' at night.' + peso;
  }

  function orientar(turnos, incompleto, houveGasto, faltouEnergia) {
    const avisos = [];
    if (houveGasto) avisos.push('The library should drop the charge, guarantee a free alternative and reopen the deadline.');
    if (faltouEnergia) avisos.push(houveGasto ? 'Also offer printed material and give back the lost time.' :
      'Offer printed material, give back the lost time and reopen the deadline.');
    if (avisos.length) return avisos.join(' ');
    if (incompleto) return 'Check the records with the students and keep the in-person service. A gap is not the same as zero.';
    const queda = turnos.find(([a, b]) => b.total < a.total);
    if (queda) {
      const [a, b] = queda;
      return 'Before expanding the offer, the library should listen to those left out and investigate why requests in the ' +
        ({'Manhã':'Morning','Noite':'Night'}[a.turno]||a.turno).toLowerCase() + ' shift fell from ' + n(a.total) + ' to ' + n(b.total) + '. Keep the in-person route.';
    }
    if (turnos.some(([a, b]) => b.percentual < a.percentual)) {
      return 'Investigate the decline with the students. Fix the barriers in the affected shift before expanding the offer.';
    }
    return 'Check with the students whether there were unrecorded refusals. Keep the in-person route and repeat the measurement before expanding the offer.';
  }

  function atualizar() {
    const erros = [];
    const turnos = tabelas.map(tabela => periodos.map((_, i) => ler(tabela, i, erros)));
    const vazio = campos.every(campo => !campo.value.trim());
    const exemplo = campos.every(campo => campo.value === campo.defaultValue);
    origem.textContent = exemplo ? 'Fictional example' : vazio ? 'No counts' : 'Edited counts';
    const registros = turnos.flat();
    const semBase = registros.some(r => r.total === 0);
    const invalido = erros.length > 0;
    const incompleto = invalido || semBase;
    baixar.disabled = invalido;
    if (vazio) campos.forEach(campo => campo.removeAttribute('aria-invalid'));
    erro.hidden = !incompleto;
    erro.textContent = vazio ? 'Fill in the counts to compare the shifts.' :
      invalido ? 'Inconclusive comparison. ' + erros[0] :
      semBase ? 'Inconclusive comparison. With zero requests in a shift, there is no rate to compare.' : '';

    const totais = periodos.map((_, i) => {
      const [a, b] = turnos.map(turno => turno[i]);
      return {feitos: a.feitos + b.feitos, total: a.total + b.total,
        gasto: a.gasto + b.gasto, energia: a.energia + b.energia};
    });
    const geral = totais.map(r => invalido ? null : taxa(r.feitos, r.total));
    const iguais = periodos.map((_, i) => {
      const [a, b] = turnos.map(turno => turno[i].percentual);
      return invalido || a === null || b === null ? null : (a + b) / 2;
    });
    const contagens = totais.map((r, i) => n(r.feitos) + ' of ' + n(r.total) + ' ' + periodos[i].toLowerCase()).join(' and ');
    painel(paineis[0], geral, invalido ? 'Waiting for valid counts.' : contagens + '.');
    painel(paineis[1], iguais);
    leitura.hidden = incompleto;
    leitura.textContent = incompleto ? '' : interpretar(turnos, totais);

    const gasto = registros.some(r => r.gasto > 0);
    const energia = registros.some(r => r.energia > 0);
    danos.hidden = invalido;
    danos.textContent = invalido ? '' : 'Requests with expense from ' + n(totais[0].gasto) + ' to ' + n(totais[1].gasto) +
      '. Requests without power from ' + n(totais[0].energia) + ' to ' + n(totais[1].energia) + '.';
    decisao.toggleAttribute('data-dano', gasto || energia);
    decisao.textContent = orientar(turnos, incompleto, gasto, energia);
    return invalido ? null : {turnos, geral, iguais, contagens};
  }

  function preencher(repor) {
    campos.forEach(campo => { campo.value = repor ? campo.defaultValue : ''; });
    atualizar();
    campos[0].focus();
  }

  function salvar() {
    const dados = atualizar();
    if (!dados) return;
    const linhas = ['Library · D6 · Card 82', origem.textContent, 'Two 30-day periods. Refusals included in the total received.', ''];
    dados.turnos.forEach(turno => turno.forEach((r, i) => {
      linhas.push([({'Manhã':'Morning','Noite':'Night'}[r.turno]||r.turno), periodos[i], r.feitos + ' of ' + r.total + ' completed', pct(r.percentual),
        r.gasto + ' with expense', r.energia + ' without power'].join(' · '));
    }));
    linhas.push('', 'Per request · ' + dados.contagens, 'Overall rate · ' + dados.geral.map(pct).join(' → ') + ' · ' + variacao(dados.geral),
      'Equal weight for each shift · ' + dados.iguais.map(pct).join(' → ') + ' · ' + variacao(dados.iguais),
      '', erro.textContent || leitura.textContent, danos.textContent, decisao.textContent,
      'The comparison does not show the cause of the changes.');
    const link = document.createElement('a');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + linhas.join('\n') + '\n'], {type: 'text/plain;charset=utf-8'}));
    link.href = url;
    link.download = 'balanco-biblioteca-d6.txt';
    area.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  campos.forEach(campo => {
    campo.readOnly = false;
    campo.addEventListener('input', atualizar);
  });
  el('limpar').addEventListener('click', () => preencher(false));
  el('repor').addEventListener('click', () => preencher(true));
  baixar.addEventListener('click', salvar);
  atualizar();
  el('guia').hidden = false;
  area.querySelectorAll('.bl-comandos').forEach(barra => { barra.hidden = false; });
})();
