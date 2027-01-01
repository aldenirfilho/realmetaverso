(() => {
  'use strict';
  const en = document.documentElement.lang.startsWith('en');
  const t = (pt, english) => en ? english : pt;

  // Each lab scene pairs a possible choice with its own explanation.
  const scenes = [
    {
      title: t('Uma voz na rodoviária', 'A voice at the bus station'),
      message: t('Um áudio chega de um número novo. Uma voz familiar diz que perdeu a carteira e pede dinheiro para a última passagem do dia.',
        'A voice message arrives from a new number. Someone who sounds like a relative says they lost their wallet and need money for the last bus home.'),
      clues: [
        t('O tom parece natural, inclusive ao dizer seu apelido.', 'The voice sounds natural, even when saying your nickname.'),
        t('A conta para receber o dinheiro é de um desconhecido. A pessoa pede que você mantenha segredo.', 'The recipient is a stranger. The sender asks you to keep it a secret.')
      ],
      options: [
        [t('Pedir outro áudio no mesmo número', 'Ask for another recording from the same number'),
          t('Quem enviou o primeiro áudio controla esse contato. Busque a pessoa pelo número que você já conhecia.', 'The sender controls this number. Try the number you already had for your relative.')],
        [t('Ligar para o número que já estava na agenda', 'Call the number already in my contacts'),
          t('Você saiu da conversa que gerou a pressão. Se a pessoa não atender, procure outro familiar de confiança antes de agir.', 'You stepped outside the conversation creating the pressure. If there is no answer, check with another trusted relative before acting.')],
        [t('Enviar uma pequena quantia como teste', 'Send a small test payment'),
          t('O comprovante mostra para onde o dinheiro foi. A identidade de quem falou continua incerta. Pause o pagamento e confirme por outro canal.', 'A receipt shows where money went. The speaker’s identity is still unclear. Hold the payment and check through another channel.')]
      ],
      correct: 1
    },
    {
      title: t('A entrevista cortada', 'A clipped interview'),
      message: t('Um anúncio mostra uma apresentadora conhecida elogiando um investimento. O vídeo termina com um convite para entrar em um grupo exclusivo.',
        'An ad shows a familiar presenter praising an investment. The clip ends with an invitation to join an exclusive group.'),
      clues: [
        t('Os lábios parecem se mover um pouco depois da fala.', 'The presenter’s lips seem to move slightly after the sound.'),
        t('A legenda promete retorno garantido. O anúncio omite a data e a emissora da entrevista.', 'The caption promises guaranteed returns. The ad omits the interview date and broadcaster.')
      ],
      options: [
        [t('Anunciar que o atraso da imagem prova uso de IA', 'Announce that the lag proves AI was used'),
          t('Um atraso isolado não identifica a causa. Procure o vídeo completo na fonte e evite espalhar o anúncio.', 'Lag alone cannot establish its cause. Look for the full video at the source and avoid spreading the ad.')],
        [t('Confiar nas curtidas e entrar no grupo', 'Rely on the likes and join the group'),
          t('Popularidade não confirma a origem do vídeo nem a promessa. Busque a entrevista por conta própria e verifique a oferta em fontes oficiais.', 'Popularity cannot confirm the video’s origin or the promise. Find the interview independently and verify the offer with official sources.')],
        [t('Buscar a entrevista original e verificar a oferta separadamente', 'Find the original interview and check the offer separately'),
          t('Um trecho real pode ganhar uma legenda enganosa. Mesmo que a entrevista exista, a oferta exige verificação própria em fontes oficiais.', 'A real clip can carry a misleading caption. Even if the interview exists, check the offer independently with official sources.')]
      ],
      correct: 2
    },
    {
      title: t('A reunião sem falhas', 'A flawless meeting'),
      message: t('Durante uma videochamada, alguém com a aparência e a voz da sua gestora pede uma transferência para um novo fornecedor.',
        'On a video call, someone who looks and sounds like your manager requests a payment to a new supplier.'),
      clues: [
        t('O som acompanha os lábios e a iluminação parece uniforme.', 'The lips match the sound and the lighting looks consistent.'),
        t('O convite chegou fora da agenda da equipe. A pessoa quer pular a segunda aprovação.', 'The invitation came outside the team calendar. The speaker wants to skip the second approval.')
      ],
      options: [
        [t('Pausar, ligar pelo diretório interno e manter as aprovações', 'Pause, call through the staff directory and keep the approvals'),
          t('Você verificou a origem por outra via e manteve o processo da equipe. Vídeos convincentes também podem acompanhar uma fraude.', 'You checked the source separately and kept the team process in place. Convincing video can still be part of a scam.')],
        [t('Pagar porque a voz e a imagem combinam', 'Pay because the voice and picture match'),
          t('A boa qualidade pode gerar confiança indevida. Reconfirme o pedido por um contato conhecido e siga a aprovação habitual.', 'Good quality can create misplaced trust. Recheck the request through a known contact and follow normal approvals.')],
        [t('Confirmar pelo telefone enviado no chat da reunião', 'Check by calling the number posted in the meeting chat'),
          t('Quem fez o pedido também escolheu esse telefone. Prefira o diretório interno e mantenha a dupla aprovação.', 'The requester also supplied that number. Use the staff directory and retain both approvals.')]
      ],
      correct: 0
    }
  ];

  const questions = [
    {
      title: t('Uma loja exige pagamento em dois minutos para manter uma oferta. O que fazer?', 'A shop gives you two minutes to pay before an offer expires. What do you do?'),
      options: [
        t('Confiar no logotipo da mensagem', 'Trust the logo in the message'),
        t('Pausar e procurar a loja pelo aplicativo oficial', 'Pause and find the shop through its official app'),
        t('Pedir o link de pagamento ao remetente', 'Ask the sender for a payment link')
      ],
      correct: 1,
      why: t('A urgência reduz seu tempo para conferir. Abra o aplicativo por conta própria e verifique a oferta.', 'Urgency cuts your time to check. Open the app yourself and look up the offer.')
    },
    {
      title: t('Um vídeo tem sombras estranhas no rosto. O que se pode concluir?', 'A video shows odd shadows on a face. What can you conclude?'),
      options: [
        t('É uma pista que merece investigação', 'It is a clue worth investigating'),
        t('O vídeo foi gerado por IA com certeza', 'The video was definitely AI-generated'),
        t('A voz natural garante que o vídeo é real', 'A natural voice guarantees the video is real')
      ],
      correct: 0,
      why: t('Confira a fonte, o contexto e o que estão pedindo. A aparência sozinha não resolve a dúvida.', 'Check the source, context and request. Appearance alone cannot settle the question.')
    },
    {
      title: t('Uma ligação inesperada pede um código para cancelar uma compra. Como responder?', 'An unexpected caller asks for a code to cancel a purchase. How do you respond?'),
      options: [
        t('Ditá-lo se souberem meu nome', 'Read it out if the caller knows my name'),
        t('Enviar uma foto do código pelo chat', 'Send a photo of the code in the chat'),
        t('Desligar e procurar o banco pelo canal oficial', 'Hang up and contact the bank through its official channel')
      ],
      correct: 2,
      why: t('Guarde o código para você. Confira a compra diretamente com o banco por um contato que obteve de forma independente.', 'Keep the code private. Check the purchase with the bank using contact details obtained independently.')
    },
    {
      title: t('Você percebe que enviou dinheiro a um golpista. Qual é a prioridade?', 'You realise you sent money to a scammer. What takes priority?'),
      options: [
        t('Esperar uma resposta do destinatário', 'Wait for the recipient to reply'),
        t('Avisar imediatamente o banco pelo canal oficial', 'Notify the bank immediately through an official channel'),
        t('Concluir toda a documentação antes de avisar o banco', 'Finish all paperwork before telling the bank')
      ],
      correct: 1,
      why: t('Avise o banco sem demora. Preserve comprovantes para o relato. A devolução do dinheiro é incerta.', 'Contact the bank without delay. Keep receipts for your report. Getting the money back is uncertain.')
    },
    {
      title: t('Uma amiga encaminha um vídeo suspeito pedindo doações. Como ajudar?', 'A friend forwards a suspicious video asking for donations. How can you help?'),
      options: [
        t('Repassar o vídeo para descobrir quem o conhece', 'Share the video to find out who recognises it'),
        t('Confiar porque veio de uma amiga', 'Trust it because a friend sent it'),
        t('Avisá-la em particular e conferir a campanha na fonte', 'Tell her privately and check the campaign at its source')
      ],
      correct: 2,
      why: t('Uma pessoa de confiança também pode ser enganada. Verifique a campanha pelo canal oficial da entidade e evite ampliar o alcance do vídeo.', 'A trusted friend can also be misled. Check the campaign with the organisation through an official channel and avoid spreading the clip.')
    }
  ];

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(label, className, action) {
    const node = element('button', label, className);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function certificate(root, result) {
    const card = element('article', '', 'stack');
    card.id = 'certificado';
    const label = element('label', t('Nome ou apelido no certificado (opcional)', 'Name or nickname on the certificate (optional)'));
    const input = element('input');
    input.id = 'nome-certificado';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.maxLength = 70;
    label.htmlFor = input.id;
    const recipient = element('strong');
    recipient.dir = 'auto';
    const update = () => {
      recipient.textContent = input.value.trim() || t('Participante', 'Participant');
    };
    input.addEventListener('input', update);
    update();
    const date = new Date().toLocaleDateString(en ? 'en-US' : 'pt-BR', { dateStyle: 'long' });
    card.append(
      element('p', 'Realmetaverso · 360X'),
      element('h3', t('Certificado de aproveitamento', 'Certificate of achievement')),
      recipient,
      element('p', t('Concluiu a avaliação livre de prevenção a golpes digitais.', 'Completed the open assessment on digital scam prevention.')),
      element('p', result + ' · ' + date),
      element('small', t('Emitido neste dispositivo para fins educativos. Identidade não verificada. Sem reconhecimento oficial ou habilitação profissional.',
        'Issued on this device for educational purposes. Identity unverified. No official accreditation or professional qualification.'))
    );
    const print = button(t('Imprimir ou salvar em PDF', 'Print or save as PDF'), '', () => window.print());
    print.id = 'imprimir-certificado';
    root.append(label, input, element('small', t('O nome fica nesta tela até reiniciar ou sair. Quem receber o PDF poderá lê-lo.',
      'The name stays on this screen until you restart or leave. Anyone with the PDF can read it.')), card, print);
  }

  const minimum = 4;

  function start(root, items, lab) {
    if (!root) return;
    root.classList.add('stack');
    let index = 0;
    let score = 0;
    const intro = lab
      ? t('Leia cada cena fictícia, abra as pistas e escolha uma ação. O exercício não detecta IA.',
        'Read each fictional scene, reveal the clues and choose an action. This exercise does not detect AI.')
      : t('Acerte pelo menos 4 de 5 questões para emitir o certificado gratuito. Cada escolha vale uma resposta. Você pode repetir a avaliação.',
        'Get at least 4 of 5 questions right to earn a free certificate. Each selection counts as an answer. You can retake the assessment.');

    function finish() {
      const result = t('Acertos', 'Score') + ' · ' + score + '/' + items.length;
      const heading = element('h3', result);
      heading.tabIndex = -1;
      root.replaceChildren(heading);
      if (lab) {
        root.append(element('p', t('Antes de agir, confira quem fez o pedido, o que a pessoa quer e como confirmar por outra via.',
          'Before acting, check who made the request, what they want and how to verify it independently.')));
      } else if (score >= minimum) {
        root.append(element('p', t('Meta atingida. Seu certificado está disponível abaixo.', 'You passed. Your certificate is available below.'), 'result'));
        certificate(root, result);
      } else {
        root.append(element('p', t('Você precisa acertar pelo menos quatro questões. Revise as orientações e tente novamente, sem custo.',
          'You need at least four correct answers. Review the guidance and try again for free.'), 'result'));
      }
      root.append(button(lab ? t('Repetir as cenas', 'Repeat the scenes') : t('Refazer a avaliação', 'Retake the assessment'), 'secondary reiniciar', () => {
        score = 0;
        index = 0;
        show(true);
      }));
      heading.focus();
    }

    function show(moveFocus) {
      const item = items[index];
      const step = (lab ? t('Cena', 'Scene') : t('Questão', 'Question')) + ' ' + (index + 1) + '/' + items.length;
      const heading = element('h3', step + ' · ' + item.title);
      heading.tabIndex = -1;
      root.replaceChildren(element('p', intro, 'notice'), heading);
      if (lab) {
        root.append(element('p', item.message));
        item.clues.forEach((clue, i) => {
          const details = element('details');
          details.append(element('summary', i ? t('Pista do pedido', 'Request clue') : t('Pista da mídia', 'Media clue')), element('p', clue));
          root.append(details);
        });
        root.append(element('strong', t('Como você agiria?', 'How would you respond?')));
      }
      const choices = element('div', '', 'stack');
      item.options.forEach((option, i) => {
        const label = lab ? option[0] : option;
        choices.append(button(label, 'secondary opcao', () => {
          const correct = i === item.correct;
          if (correct) score += 1;
          const feedback = element('div', '', 'result');
          feedback.tabIndex = -1;
          feedback.append(
            element('strong', correct ? t('Boa escolha.', 'Good choice.') : t('Atenção ao risco.', 'Consider the risk.')),
            element('p', t('Sua escolha', 'Your choice') + ' · ' + label),
            element('p', lab ? option[1] : item.why)
          );
          if (!correct) feedback.append(element('p', t('Ação recomendada', 'Recommended action') + ' · ' +
            (lab ? item.options[item.correct][0] : item.options[item.correct])));
          const last = index === items.length - 1;
          choices.replaceChildren(feedback, button(last ? t('Ver resultado', 'See result') : t('Avançar', 'Next'), 'avancar', () => {
            index += 1;
            if (last) finish();
            else show(true);
          }));
          feedback.focus();
        }));
      });
      root.append(choices);
      if (moveFocus) heading.focus();
    }
    show(false);
  }

  window.addEventListener('pagehide', () => {
    const input = document.getElementById('nome-certificado');
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input'));
    }
  });

  start(document.getElementById('lab-app'), scenes, true);
  start(document.getElementById('prova-app'), questions, false);
})();
