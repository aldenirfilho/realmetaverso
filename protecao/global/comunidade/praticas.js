(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (pt, english) => en ? english : pt;
  const donations = [
    {
      title: t('O apelo no grupo', 'An appeal in the group chat'),
      story: t('Uma amiga compartilha uma campanha para famílias desabrigadas. O prazo acaba em dez minutos. Como conferir a campanha?',
        'A friend shares a fundraiser for displaced families. The deadline is ten minutes away. How would you check the campaign?'),
      correct: 1,
      options: [
        [t('Perguntar no grupo quantas pessoas já doaram.', 'Ask the group how many people have donated.'),
          t('Várias pessoas podem ter recebido a mesma mensagem sem conferir a origem.', 'Many people may have received the same message without checking its source.')],
        [t('Procurar a entidade por conta própria e confirmar a campanha.', 'Look up the charity independently and confirm the campaign.'),
          t('Use o endereço oficial que você já conhece ou procure o contato da entidade fora da mensagem. Confirme a finalidade e quem recebe.',
            'Use the official address you already know or find the organization’s contact outside the message. Check the purpose and who receives the funds.')],
        [t('Confiar no link porque conheço quem compartilhou.', 'Trust the link because I know who shared it.'),
          t('Até alguém de confiança pode encaminhar um endereço enganoso.', 'Even a trusted friend can pass on a misleading link.')]
      ]
    },
    {
      title: t('O nome mudou', 'The name changed'),
      story: t('Uma campanha de alimentos está no site de uma associação. O destinatário mostrado no aplicativo é diferente do divulgado ali. O que fazer?',
        'A food drive appears on an association’s website. The recipient in the app differs from the one listed there. What would you do?'),
      correct: 2,
      options: [
        [t('Pedir uma captura de tela a quem enviou a mensagem.', 'Ask the sender for a screenshot.'),
          t('Outra imagem do mesmo remetente mantém a dúvida sobre o destino.', 'Another image from the same sender leaves the destination in doubt.')],
        [t('Confiar na foto da campanha.', 'Rely on the campaign photo.'),
          t('Uma foto pode ser copiada de outra campanha.', 'Someone may have copied the photo from another campaign.')],
        [t('Parar e conferir o destino com a associação pelo canal oficial.', 'Stop and verify the recipient through the association’s official channel.'),
          t('Feche a tela de pagamento e confirme o destino divulgado de forma independente. Se a divergência persistir, suspenda a doação.',
            'Close the payment screen and verify the published recipient independently. If the discrepancy persists, put the donation on hold.')]
      ]
    },
    {
      title: t('Uma vez ou todo mês?', 'Once or every month?'),
      story: t('Você queria ajudar uma única vez. O resumo mostra uma contribuição mensal e não explica como o dinheiro será usado. Qual é o próximo passo?',
        'You planned to give once. The summary shows a monthly contribution and no explanation of how the money will be used. What comes next?'),
      correct: 0,
      options: [
        [t('Interromper e esclarecer a frequência e o uso do dinheiro.', 'Pause and clarify the frequency and use of funds.'),
          t('Peça à entidade os termos por escrito. Confira a periodicidade, o valor e a finalidade. Você pode desistir.',
            'Ask the organization for written terms. Check the frequency, amount and purpose. You can walk away.')],
        [t('Deixar a conferência para o próximo extrato.', 'Wait until the next statement to check.'),
          t('Esperar pode deixar passar uma autorização recorrente indesejada.', 'Waiting can leave an unwanted recurring authorization in place.')],
        [t('Assumir que a primeira cobrança encerra o compromisso.', 'Assume that the first charge ends the commitment.'),
          t('A indicação mensal sugere cobranças futuras. Esclareça essa condição antes de decidir.', 'A monthly label suggests future charges. Clarify that condition before deciding.')]
      ]
    }
  ];

  // Text-only comparisons. No bank branding, identifiers, real account data or transferable receipt.
  const receipts = [
    {
      title: t('A retirada apressada', 'A rushed pickup'),
      story: t('Você vendeu uma cadeira. A pessoa que veio buscá-la mostra uma imagem e pede que você libere a entrega.',
        'You sold a chair. The person collecting it shows you an image and asks you to hand over the chair.'),
      claim: t('O envio foi agendado para amanhã.', 'The transfer is scheduled for tomorrow.'),
      statement: t('Nenhuma entrada referente à cadeira.', 'No incoming payment for the chair.'),
      correct: 2,
      options: [
        [t('Entregar porque já existe uma data.', 'Hand it over because a date is shown.'),
          t('Um agendamento pode ser cancelado e o pagamento pode falhar.', 'A scheduled transfer can be canceled or fail.')],
        [t('Pedir uma imagem maior do agendamento.', 'Ask for a larger image of the scheduled transfer.'),
          t('Ampliar a imagem só permite ler melhor a promessa de envio.', 'A larger image only makes the promise of a transfer easier to read.')],
        [t('Aguardar o crédito efetivo antes de liberar a cadeira.', 'Wait for the actual credit before releasing the chair.'),
          t('Abra o aplicativo oficial por conta própria e confira se o crédito correspondente entrou no extrato.',
            'Open the official app yourself and check your statement for the matching credit.')]
      ]
    },
    {
      title: t('Duas caixas, uma entrada', 'Two boxes, one credit'),
      story: t('Uma pessoa comprou duas caixas pelo mesmo preço. A mensagem afirma que o total já foi pago.',
        'Someone ordered two boxes at the same price. The message claims the full amount has been paid.'),
      claim: t('A imagem indica pagamento das duas caixas.', 'The image claims both boxes were paid for.'),
      statement: t('O crédito identificado cobre só uma das caixas.', 'The matching credit covers just one box.'),
      correct: 0,
      options: [
        [t('Pausar a entrega e conferir o valor total da venda.', 'Pause the handover and verify the full sale amount.'),
          t('Compare o crédito com o total combinado. Esclareça a diferença antes da entrega, sem enviar seu extrato.',
            'Compare the credit with the agreed total. Resolve the difference before delivery without sharing your statement.')],
        [t('Entregar as duas caixas porque houve uma entrada.', 'Hand over both boxes because a credit appeared.'),
          t('Uma entrada parcial deixa parte da compra sem confirmação.', 'A partial credit leaves part of the purchase unconfirmed.')],
        [t('Enviar uma foto do meu extrato para explicar.', 'Send a photo of my statement to explain.'),
          t('O extrato pode expor outras transações. Informe apenas que o valor diverge.', 'A statement may expose other transactions. Simply explain that the amounts differ.')]
      ]
    },
    {
      title: t('O pedido de devolução', 'A refund request'),
      story: t('Uma mensagem diz que você recebeu um Pix por engano. A pessoa pede devolução para outra conta.',
        'Someone says you received a Brazilian Pix transfer by mistake. They ask for a refund to a different account.'),
      claim: t('A imagem sugere um envio por engano.', 'The image suggests an accidental transfer.'),
      statement: t('Há um crédito Pix que você não esperava.', 'There is an unexpected Pix credit.'),
      correct: 1,
      options: [
        [t('Seguir o novo destino indicado na mensagem.', 'Follow the new destination in the message.'),
          t('Uma transferência separada pode direcionar dinheiro a terceiros.', 'A separate transfer could send funds to a third party.')],
        [t('Recusar o novo destino e verificar o Pix original no aplicativo.', 'Decline the new destination and check the original Pix in the app.'),
          t('Se for preciso devolver, use a função de devolução do Pix original. Em dúvida, fale com a instituição pelo canal oficial.',
            'If a refund is needed, use the refund function on the original Pix transaction. If unsure, contact the institution through its official channel.')],
        [t('Abrir o link de devolução que chegou na conversa.', 'Open the refund link in the chat.'),
          t('Esse link pode levar a uma página falsa. Abra o aplicativo oficial diretamente.', 'The link could lead to a fake page. Open the official app directly.')]
      ]
    }
  ];

  function el(tag, text = '', className = '') {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function action(label, className, handler) {
    const button = el('button', label, className);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }

  function focus(node) {
    node.tabIndex = -1;
    node.focus();
  }

  function checklist(root) {
    const panel = el('div', '', 'stack notice');
    panel.id = 'doacao-check';
    panel.append(el('strong', t('Antes de decidir', 'Before deciding')));
    const checks = [
      t('Confirmei a campanha fora da mensagem.', 'I confirmed the campaign outside the message.'),
      t('Comparei o destinatário com o divulgado pelo canal oficial.', 'I compared the recipient with the one listed through an official channel.'),
      t('Entendi o uso do dinheiro, o valor e a frequência.', 'I understand how funds will be used, the amount and the frequency.')
    ].map(text => {
      const label = el('label', '', 'row');
      const input = el('input');
      input.type = 'checkbox';
      input.autocomplete = 'off';
      label.append(input, el('span', text));
      panel.append(label);
      return input;
    });
    const status = el('p');
    status.setAttribute('role', 'status');
    function update() {
      const count = checks.filter(input => !input.checked).length;
      status.textContent = count
        ? t('Verificações pendentes · ', 'Checks remaining · ') + count + t('. Em dúvida, espere.', '. If in doubt, wait.')
        : t('Lista preenchida. As marcações não comprovam a legitimidade da campanha nem autorizam pagamentos.',
          'Checklist complete. These answers do not prove a campaign is legitimate or authorize payments.');
    }
    function clear() {
      checks.forEach(input => { input.checked = false; });
      update();
    }
    const reset = action(t('Limpar lista', 'Clear checklist'), 'secondary', clear);
    reset.id = 'doacao-limpar';
    panel.append(status, reset);
    panel.addEventListener('change', update);
    window.addEventListener('pagehide', clear);
    root.append(panel);
    clear();

  }

  function sketch(title, description) {
    const box = el('div', '', 'stack ficticio');
    box.append(el('strong', t('EXERCÍCIO · ', 'EXERCISE · ') + title), el('p', description));
    return box;
  }

  function exercise(root, cases, compare) {
    if (!root) return;
    root.classList.add('stack');
    if (!compare) checklist(root);
    const stage = el('div', '', 'stack');
    root.append(stage);
    let step = 0;
    let score = 0;
    function next() {
      step++;
      if (step < cases.length) return render(true);
      const heading = el('h3', t('Acertos · ', 'Correct choices · ') + score + '/' + cases.length);
      const lesson = compare
        ? t('Confira a entrada, o valor e o pedido no seu próprio aplicativo. Uma imagem sozinha não comprova o crédito.',
          'Check the credit, amount and order in your own app. An image alone cannot confirm a credit.')
        : t('Confira a causa, o destinatário e as condições por uma fonte independente. Você pode recusar qualquer pedido.',
          'Check the cause, recipient and terms independently. You can decline any request.');
      const restart = action(t('Repetir exercícios', 'Repeat exercises'), 'secondary reiniciar', () => {
        score = 0;
        step = 0;
        render(true);
      });
      stage.replaceChildren(heading, el('p', lesson), restart);
      focus(heading);
    }
    function render(moveFocus) {
      const item = cases[step];
      const heading = el('h3', t('Caso ', 'Case ') + (step + 1) + '/' + cases.length + ' · ' + item.title);
      stage.replaceChildren(heading, el('p', item.story));
      const choices = el('div', '', 'stack');
      function respond(index) {
        const success = index === item.correct;
        if (success) score++;
        const feedback = el('div', '', 'result');
        feedback.append(el('strong', success ? t('Boa escolha.', 'Good choice.') : t('Revise o risco.', 'Review the risk.')),
          el('p', item.options[index][1]));
        if (!success) feedback.append(el('p', t('Próximo passo · ', 'Next step · ') + item.options[item.correct][0]));
        const last = step === cases.length - 1;
        choices.replaceChildren(feedback, action(last ? t('Ver resultado', 'See result') : t('Avançar', 'Next'), 'avancar', next));
        focus(feedback);
      }
      function options() {
        item.options.forEach(([text], i) => choices.append(action(text, 'secondary opcao', () => respond(i))));
        stage.append(choices);
      }
      if (compare) {
        const reveal = action(t('Conferir meu extrato fictício', 'Check my fictional statement'), 'conferir', () => {
          const ledger = sketch(t('Meu extrato fictício', 'My fictional statement'), item.statement);
          reveal.replaceWith(ledger);
          options();
          focus(ledger);
        });
        stage.append(sketch(t('Comprovante fictício recebido', 'Fictional receipt received'), item.claim), reveal);
      } else {
        options();
      }
      if (moveFocus) focus(heading);
    }
    render(false);
  }

  exercise(document.getElementById('doacao-app'), donations, false);
  exercise(document.getElementById('comprovantes-app'), receipts, true);
})();
