(() => {
  'use strict';

  const root = document.getElementById('treino');
  if (!root) return;
  const english = document.documentElement.lang === 'en';
  const t = (pt, en) => english ? en : pt;
  // Each option can change what happens at the next step of this fictional case.
  const choice = (label, feedback, consequence = '') => ({label, feedback, consequence});
  const cases = [
    {
      title: t('A ligação do banco', 'The bank call'),
      lesson: t('Autoridade', 'Authority'),
      rule: t('Desligue e procure o banco por um canal que você já conhece.',
              'Hang up and reach the bank through a channel you already know.'),
      steps: [
        {
          question: t('Uma pessoa que diz ser gerente sabe seu nome e avisa que há uma compra suspeita. Como você reage?',
                      'A caller claiming to be a bank manager knows your name and reports a suspicious purchase. What do you do?'),
          best: 1,
          options: [
            choice(t('Pedir que diga mais dados meus', 'Ask for more of my personal details'),
              t('Dados verdadeiros não confirmam quem está na linha. Encerre a ligação.',
                'Accurate details cannot prove who is calling. End the call.'),
              t('A pessoa cita uma compra antiga. Você encerra a ligação, ainda em dúvida.',
                'The caller mentions a past purchase. You hang up, still unsure.')),
            choice(t('Desligar e conferir por conta própria', 'Hang up and check independently'),
              t('Você sai da conversa e recupera a liberdade de escolher o canal.',
                'You leave the conversation and regain control of how to check.'),
              t('Mesmo depois de desligar, você quer saber se a compra existe.',
                'After hanging up, you still want to know if the purchase is real.')),
            choice(t('Confiar no número que apareceu na tela', 'Trust the number on my screen'),
              t('O número exibido pode ser imitado. Desligue e procure o banco diretamente.',
                'Caller ID can be spoofed. Hang up and reach the bank directly.'),
              t('A ligação cai. O número parece igual ao da central.',
                'The call drops. The number looks just like the bank’s.'))
          ]
        },
        {
          question: t('Chega uma mensagem oferecendo ajuda. Onde você confere a compra?',
                      'A message offers help. Where will you check the purchase?'),
          best: 2,
          options: [
            choice(t('No endereço da mensagem', 'At the address in the message'),
              t('Evite abrir esse endereço. A mesma pessoa pode controlar os dois contatos.',
                'Avoid opening that address. Both contacts might be controlled by the same person.'),
              t('Você percebe que não conhece o endereço e fecha a mensagem.',
                'You realize you do not know this address and close the message.')),
            choice(t('No telefone indicado pela mensagem', 'At the number in the message'),
              t('Escolha um número que já tinha, como o impresso no verso do cartão.',
                'Use a known number, such as the one printed on the back of your card.'),
              t('Antes de discar, você decide procurar outro canal.',
                'Before dialing, you decide to use a different channel.')),
            choice(t('No aplicativo habitual, em aparelho confiável', 'In my usual app on a trusted device'),
              t('Abrir o aplicativo por conta própria permite consultar o extrato sem seguir instruções da mensagem.',
                'Opening the app independently lets you check your statement without following the message.'),
              t('Você abre o extrato sem usar os contatos recebidos.',
                'You reach your statement without using any of the contacts sent to you.'))
          ]
        },
        {
          question: t('No aplicativo oficial há uma compra que você não reconhece. Qual é a prioridade?',
                      'The official app shows a purchase you do not recognize. What comes first?'),
          best: 0,
          options: [
            choice(t('Avisar o banco agora e contestar a compra', 'Contact the bank now and dispute it'),
              t('Peça ajuda para bloquear o cartão afetado e guarde o protocolo em privado.',
                'Ask for help blocking the affected card and keep the case number private.')),
            choice(t('Esperar a próxima fatura', 'Wait for my next statement'),
              t('Avise o banco imediatamente. A demora pode deixar o cartão exposto a novas compras.',
                'Notify the bank immediately. Waiting may leave the card exposed to further purchases.')),
            choice(t('Retomar a conversa com quem ligou', 'Call the original caller back'),
              t('Uma compra real não autentica uma ligação. Conteste diretamente com o banco agora.',
                'A genuine purchase does not authenticate a call. Dispute it directly with the bank now.'))
          ]
        }
      ]
    },
    {
      title: t('O presente inesperado', 'The surprise gift'),
      lesson: t('Reciprocidade', 'Reciprocity'),
      rule: t('Você pode recusar uma cobrança inesperada sem dever explicações.',
              'You can refuse an unexpected charge without owing an explanation.'),
      steps: [
        {
          question: t('Na portaria, há flores em seu nome. Você não esperava nada. A entrega exige uma pequena taxa. O que fazer?',
                      'Flowers addressed to you arrive at reception. You were not expecting anything. A small fee is due. What do you do?'),
          best: 2,
          options: [
            choice(t('Pagar por educação', 'Pay to be polite'),
              t('A gentileza não cria uma dívida. É legítimo recusar uma cobrança inesperada.',
                'A kind gesture creates no debt. It is reasonable to decline an unexpected charge.'),
              t('Você pensa em pagar para não parecer indelicado, mas ainda pode recuar.',
                'You consider paying to be polite. You still have time to step back.')),
            choice(t('Pedir à portaria que pague por mim', 'Ask reception to pay for me'),
              t('Transferir o pagamento também transfere o risco. Peça à portaria que não adiante valores.',
                'Passing on payment passes on the risk. Ask reception not to advance any money.'),
              t('A portaria pergunta se deve adiantar o dinheiro.',
                'Reception asks whether to advance the money.')),
            choice(t('Recusar a cobrança e verificar a origem', 'Decline the fee and verify the sender'),
              t('Você pode agradecer a intenção sem assumir o custo. Confirme com quem teria enviado.',
                'You can appreciate the gesture without agreeing to pay. Check with the supposed sender.'),
              t('A entrega fica suspensa. Ainda bate a dúvida sobre quem mandou as flores.',
                'The delivery is on hold. You still wonder who sent the flowers.'))
          ]
        },
        {
          question: t('O cartão nas flores tem o nome de uma amiga. Qual caminho é independente?',
                      'The card on the flowers names a friend. Which check is independent?'),
          best: 0,
          options: [
            choice(t('Ligar para o contato que eu já tinha dela', 'Call her on the number I already had'),
              t('Você escolheu o contato antes de receber as flores. É uma forma de sair da conversa original.',
                'You had that number before the flowers arrived. It takes you outside the original conversation.'),
              t('Sua amiga atende e diz que não enviou as flores.',
                'Your friend answers and says she did not send flowers.')),
            choice(t('Ligar para o número no cartão das flores', 'Call the number on the flower card'),
              t('Esse telefone veio junto com a cobrança. Prefira o contato antigo da sua amiga.',
                'That number arrived with the payment request. Use the number you already had.'),
              t('Você percebe que o número do cartão difere do que estava na sua agenda.',
                'You notice the number on the card differs from the one in your contacts.')),
            choice(t('Pedir ao entregador que confirme', 'Ask the courier to confirm'),
              t('O entregador pode desconhecer a origem da encomenda. Consulte a amiga diretamente.',
                'The courier may not know who ordered the flowers. Check directly with your friend.'),
              t('Quem faz a entrega também não consegue confirmar a origem.',
                'The courier cannot confirm the sender either.'))
          ]
        },
        {
          question: t('Outras pessoas do prédio podem receber pedidos parecidos. Como avisar sem expor ninguém?',
                      'Other residents may get similar requests. How do you warn them while protecting privacy?'),
          best: 1,
          options: [
            choice(t('Publicar uma foto do entregador', 'Post a photo of the courier'),
              t('Quem entrega pode agir de boa-fé. Evite identificar pessoas ou fazer acusações públicas.',
                'The courier may be acting in good faith. Avoid naming people or making public accusations.')),
            choice(t('Alertar sobre a cobrança sem nomes ou imagens', 'Describe the charge without names or photos'),
              t('Uma orientação prática ajuda a comunidade. Recuse taxas imprevistas e confirme a origem.',
                'A practical warning helps everyone. Decline unexpected fees and verify the sender.')),
            choice(t('Encaminhar a foto do cartão com os telefones', 'Forward a photo of the card with phone numbers'),
              t('Contatos expostos podem gerar novos pedidos. Compartilhe apenas o sinal de alerta.',
                'Exposed contacts could invite more requests. Share only the warning sign.'))
          ]
        }
      ]
    },
    {
      title: t('O pedido de família', 'The family request'),
      lesson: t('Urgência e segredo', 'Urgency and secrecy'),
      rule: t('Confirme por outro caminho. Se já houve perda, procure o banco imediatamente.',
              'Check through another channel. If money was lost, contact the bank immediately.'),
      steps: [
        {
          question: t('Um áudio parece ser de alguém da família. Pede um Pix em segredo para resolver um imprevisto. Não há sinal de perigo físico. Como ajudar?',
                      'A voice message sounds like a relative. They need a secret Pix transfer for a sudden expense. There is no sign of physical danger. How can you help?'),
          best: 0,
          options: [
            choice(t('Pausar o Pix e ligar para o contato antigo', 'Pause payment and call the old number'),
              t('Uma voz pode ser imitada. A confirmação precisa vir por outro caminho.',
                'A voice can be imitated. Verify the request through a different route.'),
              t('O contato antigo não atende. Você ainda não fez o Pix.',
                'The old number goes unanswered. You have not sent money.')),
            choice(t('Pedir outro áudio antes de pagar', 'Ask for another voice message before paying'),
              t('Outra gravação da mesma origem não esclarece quem fez o pedido. Procure um contato anterior.',
                'Another recording from the same source cannot establish who asked. Use a known contact.'),
              t('O segundo áudio parece convincente, mas a origem continua incerta.',
                'The second recording sounds convincing, but the sender is still uncertain.')),
            choice(t('Negociar um valor menor', 'Negotiate a smaller amount'),
              t('Reduzir a quantia não resolve a dúvida. Suspenda a transferência e confirme a identidade.',
                'A smaller amount does not resolve the uncertainty. Pause the transfer and check identity.'),
              t('A quantia diminui. Você continua sem confirmar quem receberia.',
                'The amount comes down. You still cannot verify who would receive it.'))
          ]
        },
        {
          question: t('Um novo contato oferece confirmar a história. Quem você procura?',
                      'A new contact offers to confirm the story. Whom do you reach out to?'),
          best: 2,
          options: [
            choice(t('O novo contato sugerido na conversa', 'The new contact suggested in the conversation'),
              t('Quem pediu o dinheiro pode ter indicado a segunda pessoa. Procure alguém escolhido por você.',
                'The person asking for money may have chosen the second contact. Reach out to someone you choose.'),
              t('Duas mensagens concordam, mas vieram pelo mesmo caminho.',
                'Two messages agree, but both came through the same channel.')),
            choice(t('Ninguém, para manter o segredo', 'No one, to keep it secret'),
              t('Você pode pedir ajuda em particular sem divulgar a história. Escolha alguém de confiança.',
                'You can ask for private help without sharing the whole story. Choose someone you trust.'),
              t('O silêncio aumenta a dúvida. Você decide procurar apoio.',
                'Keeping quiet adds to the uncertainty. You decide to seek support.')),
            choice(t('Uma pessoa de confiança da minha agenda', 'Someone I trust from my own contacts'),
              t('Converse em particular e compartilhe só o necessário. Você mantém a decisão.',
                'Speak privately and share only what is necessary. The decision remains yours.'),
              t('A pessoa confirma que outros familiares receberam o mesmo pedido.',
                'Your trusted contact confirms that other relatives got the same request.'))
          ]
        },
        {
          question: t('Agora um familiar conta que já fez o Pix e suspeita de fraude. Como apoiar?',
                      'A relative now tells you they already sent the Pix transfer and suspect fraud. How do you help?'),
          best: 1,
          options: [
            choice(t('Esperar todos responderem no grupo', 'Wait for everyone in the group to reply'),
              t('O banco deve ser avisado agora. A conversa em família pode esperar.',
                'Notify the bank now. The family discussion can wait.')),
            choice(t('Ajudar a pessoa a acionar o próprio banco agora', 'Help them contact their own bank now'),
              t('Sem pedir códigos, apoie a contestação no canal oficial e o pedido de análise pelo MED do Pix. A devolução não é garantida.',
                'Without asking for codes, help them dispute it through the official channel and ask for a Pix MED review in Brazil. Recovery is not guaranteed.')),
            choice(t('Assumir a conta da pessoa para resolver', 'Take over their account to fix it'),
              t('Você pode acompanhar a pessoa enquanto ela avisa o banco agora. Mantenha as credenciais com o titular.',
                'Stay with them while they contact their bank now. Credentials should remain with the account holder.'))
          ]
        }
      ]
    }
  ];

  root.classList.add('box');
  const answers = cases.map(() => []);
  function element(tag, text, id, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (id) node.id = id;
    if (className) node.className = className;
    return node;
  }
  function button(label, action, id, className) {
    const node = element('button', label, id, className);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }
  function reset() {
    answers.forEach(list => { list.length = 0; });
    show(0, 0, true);
  }
  function resetButton() {
    return button(t('Recomeçar tudo', 'Start over'), reset, 'sim-reset');
  }
  function show(level, stage, focus, replay = false) {
    const story = cases[level];
    const step = story.steps[stage];
    const previous = stage ? story.steps[stage - 1].options[answers[level][stage - 1]].consequence : '';
    const end = stage + 1 === story.steps.length;
    const done = end && (replay || level + 1 === cases.length);
    const heading = element('h3', story.title, 'sim-case');
    const progress = element('p', t('Nível ', 'Level ') + (level + 1) + ' / ' + cases.length +
      t(' · Etapa ', ' · Step ') + (stage + 1) + ' / ' + story.steps.length, 'sim-stage', 'label');
    const question = element('p', [previous, step.question].filter(Boolean).join(' '), 'sim-question');
    const choices = element('div', '', 'sim-options', 'actions');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-labelledby', question.id);
    const feedback = element('p', '', 'sim-feedback');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-atomic', 'true');
    const nav = element('div', '', '', 'actions');
    const advance = done ? t('Rever as decisões', 'Review decisions') :
      end ? t('Próximo nível', 'Next level') : t('Próxima etapa', 'Next step');
    const next = button(advance + ' →', () => {
      if (done) review();
      else if (end) show(level + 1, 0, true);
      else show(level, stage + 1, true, replay);
    }, 'sim-next', 'primary');
    next.disabled = true;
    step.options.forEach((item, index) => {
      const select = button(item.label, () => {
        answers[level][stage] = index;
        for (const option of choices.children) option.setAttribute('aria-pressed', String(option === select));
        const safer = index === step.best;
        feedback.className = safer ? 'result' : 'result urgent';
        feedback.textContent = (safer ? t('Boa escolha. ', 'Good choice. ') :
          t('Vale repensar. ', 'Pause and reconsider. ')) + item.feedback;
        next.disabled = false;
      });
      select.setAttribute('aria-pressed', 'false');
      choices.append(select);
    });
    const hint = element('p', t('Sem cronômetro. Você pode mudar sua escolha antes de avançar.',
      'No timer. You may change your choice before moving on.'), '', 'small');
    nav.append(next, resetButton());
    heading.tabIndex = -1;
    heading.setAttribute('aria-describedby', progress.id + ' ' + question.id);
    root.replaceChildren(progress, heading, question, hint, choices, feedback, nav);
    if (focus) heading.focus();
  }
  function review() {
    const heading = element('h3', t('O que levar deste treino', 'What to take away'));
    heading.tabIndex = -1;
    const list = element('ol', '', 'sim-summary');
    cases.forEach((story, level) => {
      const item = element('li');
      const recap = element('strong', story.lesson);
      const reminder = element('p', story.rule);
      const revisit = story.steps.findIndex((step, i) => step.best !== answers[level][i]);
      const message = revisit < 0 ? t('Você praticou as três respostas de proteção.', 'You practiced all three protective responses.') :
        t('Experimente na etapa ', 'Try this in step ') + (revisit + 1) + ' — ' +
        story.steps[revisit].options[story.steps[revisit].best].label + '.';
      const detail = element('p', message, '', 'small');
      const again = button(t('Rever nível ', 'Replay level ') + (level + 1), () => show(level, 0, true, true));
      again.dataset.replay = String(level + 1);
      item.append(recap, reminder, detail, again);
      list.append(item);
    });
    root.replaceChildren(heading, element('p', t('Este treino não mede sua vulnerabilidade. Reveja uma história no seu ritmo.',
      'This practice does not measure vulnerability. Revisit any story at your own pace.')), list, resetButton());
    heading.focus();
  }
  show(0, 0, false);
})();
