(() => {
  'use strict';

  const area = document.getElementById('balanco');
  if (!area) return;

  const el = id => area.querySelector('#bl-' + id);
  const campos = [...area.querySelectorAll('input[data-campo]')];
  const tabelas = [...area.querySelectorAll('[data-turno]')];
  const paineis = [...area.querySelectorAll('.bl-painel')];
  const periodos = ['Antes', 'Depois'];
  const numero = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 2});
  const n = valor => numero.format(valor);
  const taxa = (feitos, total) => total > 0 ? 100 * feitos / total : null;
  const pct = valor => valor === null ? 'Sem taxa' : n(valor) + '%';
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
        const motivo = excedeu ? ' não pode superar o total recebido.' :
          campo.value.trim() ? ' precisa ser um inteiro de 0 a 99.999.' : ' está em branco.';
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
    if (antes === null || depois === null) return 'Comparação inconclusiva';
    const diferenca = depois - antes;
    const valor = Math.abs(diferenca);
    if (valor < 1e-12) return 'Taxa estável';
    const quanto = valor < 0.01 ? 'menos de 0,01' : n(valor);
    return (diferenca > 0 ? 'Alta de ' : 'Queda de ') + quanto +
      (quanto === '1' ? ' ponto percentual' : ' pontos percentuais');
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
    const peso = ' A manhã passa de ' + pct(taxa(turnos[0][0].total, a.total)) + ' para ' +
      pct(taxa(turnos[0][1].total, b.total)) + ' dos pedidos.';
    if (geral && mudancas.every(m => m === -geral)) {
      return 'Paradoxo de Simpson. ' + (geral > 0 ?
        'A taxa geral sobe, mas cai nos dois turnos.' :
        'A taxa geral cai, mas sobe nos dois turnos.') + peso;
    }
    const sentido = sinal => sinal > 0 ? 'sobe' : sinal < 0 ? 'cai' : 'fica estável';
    return 'A taxa ' + sentido(mudancas[0]) + ' de manhã e ' + sentido(mudancas[1]) + ' à noite.' + peso;
  }

  function orientar(turnos, incompleto, houveGasto, faltouEnergia) {
    const avisos = [];
    if (houveGasto) avisos.push('A biblioteca deve retirar a cobrança, garantir uma alternativa gratuita e reabrir o prazo.');
    if (faltouEnergia) avisos.push(houveGasto ? 'Ofereça também material impresso e devolva o tempo perdido.' :
      'Ofereça material impresso, devolva o tempo perdido e reabra o prazo.');
    if (avisos.length) return avisos.join(' ');
    if (incompleto) return 'Verifique os registros com os estudantes e mantenha o atendimento presencial. Uma lacuna não equivale a zero.';
    const queda = turnos.find(([a, b]) => b.total < a.total);
    if (queda) {
      const [a, b] = queda;
      return 'Antes de ampliar a oferta, a biblioteca deve ouvir quem ficou de fora e investigar por que os pedidos da ' +
        a.turno.toLowerCase() + ' caíram de ' + n(a.total) + ' para ' + n(b.total) + '. Mantenha a via presencial.';
    }
    if (turnos.some(([a, b]) => b.percentual < a.percentual)) {
      return 'Investigue a queda com os estudantes. Corrija as barreiras no turno afetado antes de ampliar a oferta.';
    }
    return 'Confira com os estudantes se houve recusas sem registro. Mantenha a via presencial e repita a medição antes de ampliar a oferta.';
  }

  function atualizar() {
    const erros = [];
    const turnos = tabelas.map(tabela => periodos.map((_, i) => ler(tabela, i, erros)));
    const vazio = campos.every(campo => !campo.value.trim());
    const exemplo = campos.every(campo => campo.value === campo.defaultValue);
    origem.textContent = exemplo ? 'Exemplo fictício' : vazio ? 'Sem contagens' : 'Contagens editadas';
    const registros = turnos.flat();
    const semBase = registros.some(r => r.total === 0);
    const invalido = erros.length > 0;
    const incompleto = invalido || semBase;
    baixar.disabled = invalido;
    if (vazio) campos.forEach(campo => campo.removeAttribute('aria-invalid'));
    erro.hidden = !incompleto;
    erro.textContent = vazio ? 'Preencha as contagens para comparar os turnos.' :
      invalido ? 'Comparação inconclusiva. ' + erros[0] :
      semBase ? 'Comparação inconclusiva. Com zero pedidos em um turno, não há taxa para comparar.' : '';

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
    const contagens = totais.map((r, i) => n(r.feitos) + ' de ' + n(r.total) + ' ' + periodos[i].toLowerCase()).join(' e ');
    painel(paineis[0], geral, invalido ? 'Aguardando contagens válidas.' : contagens + '.');
    painel(paineis[1], iguais);
    leitura.hidden = incompleto;
    leitura.textContent = incompleto ? '' : interpretar(turnos, totais);

    const gasto = registros.some(r => r.gasto > 0);
    const energia = registros.some(r => r.energia > 0);
    danos.hidden = invalido;
    danos.textContent = invalido ? '' : 'Pedidos com gasto de ' + n(totais[0].gasto) + ' para ' + n(totais[1].gasto) +
      '. Pedidos sem energia de ' + n(totais[0].energia) + ' para ' + n(totais[1].energia) + '.';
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
    const linhas = ['Biblioteca · D6 · Ficha 82', origem.textContent, 'Dois períodos de 30 dias. Recusas incluídas no total recebido.', ''];
    dados.turnos.forEach(turno => turno.forEach((r, i) => {
      linhas.push([r.turno, periodos[i], r.feitos + ' de ' + r.total + ' concluídos', pct(r.percentual),
        r.gasto + ' com gasto', r.energia + ' sem energia'].join(' · '));
    }));
    linhas.push('', 'Por pedido · ' + dados.contagens, 'Taxa geral · ' + dados.geral.map(pct).join(' → ') + ' · ' + variacao(dados.geral),
      'Peso igual para cada turno · ' + dados.iguais.map(pct).join(' → ') + ' · ' + variacao(dados.iguais),
      '', erro.textContent || leitura.textContent, danos.textContent, decisao.textContent,
      'A comparação não demonstra a causa das mudanças.');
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
