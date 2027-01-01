/* RETIDÃO EMPRESARIAL 360X — laboratório educativo local (v0.1).
   Sem rede, armazenamento, notas morais, emissão de selo ou decisões automáticas. */
(function () {
  'use strict';

  const MAX_VALUE = 1e9;
  const CATEGORIES = ['environment', 'sport', 'education', 'technology', 'product', 'humanitarian'];
  const PILLARS = ['integrity', 'work', 'customers', 'suppliers', 'efficiency', 'impact', 'prosperity'];
  const EVIDENCE_STATES = ['not_evaluated', 'reported', 'insufficient', 'contested', 'documented', 'corroborated'];
  const CRITICAL_STATES = ['not_assessed', 'none_known', 'unresolved', 'confirmed'];
  const VERIFIED_STATES = ['documented', 'corroborated'];

  function fail(code) {
    const error = new RangeError(code);
    error.code = code;
    throw error;
  }

  function money(value, { positive = false } = {}) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 ||
        value > MAX_VALUE || (positive && value <= 0)) fail('money');
    // Currency entries must represent whole cents; preserve cent precision.
    if (Math.abs(value * 100 - Math.round(value * 100)) > 0.00005) fail('precision');
    return value;
  }

  function pct(value, inclusive = true) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 ||
        value > 100 || (!inclusive && value === 100)) fail('percentage');
    if (Math.abs(value * 100 - Math.round(value * 100)) > 0.00005) fail('precision');
    return value;
  }

  function fairPrice(input) {
    const material = money(input.material);
    const labor = money(input.labor);
    const overhead = money(input.overhead);
    const reserve = money(input.reserve);
    const fee = pct(input.fee, false);
    const margin = pct(input.margin, false);
    if (fee + margin >= 100 - 1e-9) fail('price_total');
    const cost = material + labor + overhead;
    if (cost <= 0) fail('price_zero');
    const coveredCost = cost + reserve;
    return {
      cost,
      coveredCost,
      breakEven: cost / (1 - fee / 100),
      coveragePrice: coveredCost / (1 - fee / 100),
      sustainablePrice: coveredCost / (1 - (fee + margin) / 100)
    };
  }

  function remuneration(input) {
    const floor = money(input.floor, { positive: true });
    const market = money(input.market, { positive: true });
    const living = money(input.living, { positive: true });
    const gross = money(input.gross);
    const benefits = money(input.benefits);
    const deductions = pct(input.deductions, false);
    const livingGross = living / (1 - deductions / 100);
    const reference = Math.max(floor, market, livingGross);
    return {
      floor,
      market,
      livingGross,
      reference,
      gross,
      benefits,
      floorGap: Math.max(0, floor - gross),
      planningGap: Math.max(0, reference - gross)
    };
  }

  function distributeBudget(budget, weights) {
    const cents = Math.round(money(budget) * 100);
    if (!weights || typeof weights !== 'object') fail('percentage');
    const basis = CATEGORIES.map(key => Math.round(pct(weights[key]) * 100));
    if (basis.reduce((a, b) => a + b, 0) !== 10000) fail('budget_total');
    const allocated = basis.map((weight, index) => {
      const numerator = cents * weight;
      return { index, cents: Math.floor(numerator / 10000), remainder: numerator % 10000 };
    });
    let remaining = cents - allocated.reduce((total, item) => total + item.cents, 0);
    // Largest fractional remainders get the leftover cents; ties preserve category order.
    const order = allocated.slice().sort((a, b) => b.remainder - a.remainder || a.index - b.index);
    for (let i = 0; i < remaining; i += 1) order[i].cents += 1;
    return Object.fromEntries(allocated.map(item => [CATEGORIES[item.index], item.cents / 100]));
  }

  function evidenceReview(evidence, critical) {
    if (!evidence || !CRITICAL_STATES.includes(critical)) fail('review');
    const supported = [], pending = [];
    PILLARS.forEach(pillar => {
      const state = evidence[pillar];
      if (!EVIDENCE_STATES.includes(state)) fail('review');
      (VERIFIED_STATES.includes(state) ? supported : pending).push(pillar);
    });
    // An unresolved or confirmed critical issue is a hard gate, not a penalty averaged away.
    const status = ['unresolved', 'confirmed'].includes(critical) ? 'critical'
      : critical === 'not_assessed' ? 'critical_unknown'
      : pending.length ? 'pending' : 'review_only';
    return { status, supported, pending, recognitionIssued: false };
  }

  const PT = {
    intro: 'Laboratório didático — preencha valores fictícios ou faça simulações sem informações identificáveis. Nada é enviado nem armazenado.',
    brl: 'R$',
    calc: 'Calcular cenário', review: 'Revisar evidências', resultIdle: 'O resultado aparecerá aqui.',
    changed: 'Valores alterados. Calcule novamente para atualizar o resultado.',
    errors: {
      money: 'Informe valores monetários válidos entre zero e R$ 1 bilhão. Os campos obrigatórios de referência precisam ser positivos.',
      precision: 'Use até duas casas decimais nos valores e porcentagens.',
      percentage: 'Informe percentuais válidos. Taxas, deduções e margens isoladas devem ser inferiores a 100%.',
      price_total: 'A soma das taxas e da margem precisa ser inferior a 100% do preço.',
      price_zero: 'Informe pelo menos um custo operacional positivo.',
      budget_total: 'A soma dos seis percentuais precisa ser exatamente 100%.',
      review: 'Preencha todos os estados de evidência e de criticidade.',
      unknown: 'Revise os dados e tente novamente.'
    },
    price: {
      title: 'Preço digno do produto', desc: 'Simule um preço que cubra custos, trabalho, taxas, reserva e margem planejada. Insira valores por unidade.',
      note: 'Hipótese simplificada: taxas e margem incidem sobre o preço final. Os custos fixos e a mão de obra já devem estar rateados por unidade; não conte o mesmo item duas vezes. A reserva não é lucro. Não é preço obrigatório nem orientação fiscal.',
      fields: [
        ['material', 'Insumos e custos diretos por unidade (R$)', 40],
        ['labor', 'Mão de obra por unidade (R$)', 20],
        ['overhead', 'Custos indiretos rateados por unidade (R$)', 10],
        ['reserve', 'Reserva por unidade (R$)', 5],
        ['fee', 'Taxas e tributos sobre o preço (%)', 8, 'pct'],
        ['margin', 'Margem desejada sobre o preço (%)', 15, 'pct']
      ],
      outputs: [
        ['cost', 'Custo operacional unitário'],
        ['breakEven', 'Preço de equilíbrio sem reserva/margem'],
        ['coveragePrice', 'Preço de cobertura com reserva, sem margem'],
        ['sustainablePrice', 'Preço indicativo sustentável']
      ],
      conclusion: 'Compare o cenário com alternativas, qualidade, acessibilidade e custos reais. Não há promessa de lucro ou garantia de demanda.'
    },
    pay: {
      title: 'Remuneração digna do trabalho', desc: 'Compare referências mensais da mesma ocupação, jornada e localidade. O valor humano de uma pessoa é incondicional e jamais é calculado.',
      note: 'O piso aplicável é informado pelo responsável e deve ser validado segundo o caso concreto. O orçamento de vida informado é líquido; as deduções são uma hipótese média para estimar seu equivalente bruto. Benefícios não são subtraídos do piso nem da lacuna salarial.',
      fields: [
        ['floor', 'Piso bruto mensal informado (R$)', 1800, 'positive'],
        ['market', 'Referência comparável de mercado — bruto (R$)', 2300, 'positive'],
        ['living', 'Orçamento mensal de vida digna — líquido (R$)', 2200, 'positive'],
        ['deductions', 'Deduções incidentes — hipótese média (%)', 10, 'pct'],
        ['gross', 'Remuneração mensal bruta atual (R$)', 2000],
        ['benefits', 'Benefícios mensais estimados, em separado (R$)', 400]
      ],
      outputs: [
        ['livingGross', 'Equivalente bruto estimado do orçamento de vida'],
        ['reference', 'Referência de planejamento (maior referência informada/estimada)'],
        ['floorGap', 'Diferença para o piso informado'],
        ['planningGap', 'Diferença para a referência de planejamento'],
        ['benefits', 'Benefícios informados — não descontados da lacuna']
      ],
      conclusion: 'Não determina salário, contratação, promoção ou mérito pessoal. Compare jornada, função, obrigações, igualdade de tratamento e viabilidade com revisão humana e apoio profissional.'
    },
    budget: {
      title: 'Orçamento de impacto e inovação', desc: 'Distribua um orçamento já disponível entre seis finalidades. Os percentuais iniciais são exemplos fictícios, não uma recomendação de investimento.',
      note: 'Use somente um orçamento definido após verificar obrigações, caixa e prioridades. Mantenha doações, reparação de danos, despesas operacionais e investimentos produtivos separados na contabilidade. Percentuais devem somar 100%.',
      amount: 'Orçamento disponível (R$)',
      categoryLabels: ['Meio ambiente', 'Esporte e inclusão', 'Educação', 'Tecnologia e inovação', 'Desenvolvimento do produto', 'Projetos humanitários'],
      conclusion: 'Defina beneficiários, resultados mensuráveis, execução e prestação de contas; a quantia alocada não comprova impacto e não substitui obrigações.'
    },
    evidence: {
      title: 'Revisão de práticas observáveis', desc: 'Organize a disponibilidade de evidências em sete dimensões. Este exercício qualitativo não avalia a intenção, a fé, a reputação ou o valor moral de ninguém.',
      note: 'Documentado não equivale a corroborado por fonte independente. Não trate relato como comprovação. Ausência de dados não é nota zero. Não inclua nomes, CNPJ ou relatos pessoais.',
      pillars: ['Integridade', 'Condições e dignidade no trabalho', 'Consumidor e qualidade', 'Fornecedores', 'Eficiência operacional', 'Impacto social e ambiental', 'Prosperidade responsável'],
      states: ['Não avaliado', 'Relatado', 'Insuficiente', 'Contestado', 'Documentado', 'Corroborado'],
      criticalLabel: 'Sinais de dano material grave ou risco crítico',
      criticalOptions: ['Não avaliados', 'Nenhum conhecido na análise delimitada', 'Possível sinal ainda não resolvido', 'Dano ou risco crítico documentado'],
      statuses: {
        critical: 'Prioridade crítica: conter dano, apurar com contraditório e reparar. Qualquer proposta de reconhecimento fica bloqueada enquanto a questão exigir revisão.',
        critical_unknown: 'Criticidade não avaliada: não há base para reconhecimento; delimite a análise e investigue riscos.',
        pending: 'Evidências incompletas ou contestadas: busque documentos, esclarecimentos e revisão das lacunas. Não conclua favorável ou desfavoravelmente.',
        review_only: 'Práticas declaradas com documentação/corroboração: apenas encaminhamento possível para revisão humana independente e autorizada, com verificação real das fontes.'
      },
      supportedLabel: 'Dimensões informadas como documentadas ou corroboradas:',
      pendingLabel: 'Dimensões que exigem esclarecimento ou avaliação:',
      none: 'Nenhuma neste cenário.',
      conclusion: 'Nenhuma nota de honra, classificação pessoal, endosso ou selo foi emitido. O site não verifica documentos nem concede qualidade certificada.'
    }
  };

  const EN = {
    intro: 'Educational laboratory — use fictional or non-identifiable inputs. Nothing is transmitted or stored.',
    brl: 'BRL',
    calc: 'Calculate scenario', review: 'Review evidence', resultIdle: 'Results will appear here.',
    changed: 'Inputs changed. Recalculate to refresh your result.',
    errors: {
      money: 'Enter monetary values between zero and BRL 1 billion. Required reference values must be positive.',
      precision: 'Use at most two decimal places in amounts and percentages.',
      percentage: 'Enter valid percentages. Individual fees, deductions and margins must be below 100%.',
      price_total: 'Fees and margin combined must be below 100% of the sale price.',
      price_zero: 'Enter at least one positive operating cost.',
      budget_total: 'The six percentages must add up to exactly 100%.',
      review: 'Complete all evidence and critical-risk fields.',
      unknown: 'Check your inputs and try again.'
    },
    price: {
      title: 'Dignified product pricing', desc: 'Model a price covering costs, labor, fees, reserves and planned margin. Enter per-unit amounts.',
      note: 'Simplified assumption: fees and margin are percentages of the sale price. Allocate overhead and labor per unit beforehand; avoid double counting. Reserves are not profit. Not a compulsory price or tax advice.',
      fields: [
        ['material', 'Direct inputs and costs per unit (BRL)', 40],
        ['labor', 'Labor per unit (BRL)', 20],
        ['overhead', 'Allocated overhead per unit (BRL)', 10],
        ['reserve', 'Reserve per unit (BRL)', 5],
        ['fee', 'Fees and taxes on sale price (%)', 8, 'pct'],
        ['margin', 'Target margin on sale price (%)', 15, 'pct']
      ],
      outputs: [
        ['cost', 'Operating cost per unit'],
        ['breakEven', 'Break-even price (no reserve or margin)'],
        ['coveragePrice', 'Cost coverage with reserve (no margin)'],
        ['sustainablePrice', 'Indicative sustainable price']
      ],
      conclusion: 'Compare the scenario with alternatives, quality, affordability and actual costs. No promise of profit or demand.'
    },
    pay: {
      title: 'Dignified compensation for work', desc: 'Compare monthly references for the same job, working hours and location. Human worth is unconditional and never calculated.',
      note: 'The applicable wage floor is supplied by the user and must be validated for each case. The living budget is net income; deductions are a simplified estimated rate to obtain a gross equivalent. Benefits are not subtracted from the wage floor or salary gap.',
      fields: [
        ['floor', 'Supplied gross monthly wage floor (BRL)', 1800, 'positive'],
        ['market', 'Comparable gross monthly market reference (BRL)', 2300, 'positive'],
        ['living', 'Net monthly living budget (BRL)', 2200, 'positive'],
        ['deductions', 'Average assumed deduction rate (%)', 10, 'pct'],
        ['gross', 'Current gross monthly compensation (BRL)', 2000],
        ['benefits', 'Estimated monthly benefits, separate (BRL)', 400]
      ],
      outputs: [
        ['livingGross', 'Estimated gross equivalent of living budget'],
        ['reference', 'Planning reference (largest supplied/estimated reference)'],
        ['floorGap', 'Gap to supplied wage floor'],
        ['planningGap', 'Gap to planning reference'],
        ['benefits', 'Supplied benefits — not deducted from the gap']
      ],
      conclusion: 'Does not determine salaries, hiring, promotions or personal merit. Assess working hours, role, obligations, equal treatment and feasibility with human review and professional support.'
    },
    budget: {
      title: 'Impact and innovation budget', desc: 'Allocate an already available budget across six purposes. Initial percentages are fictional examples, not investment recommendations.',
      note: 'Use a budget set after checking obligations, cash and priorities. Keep donations, remedying harm, operating expenses and productive investments separate in accounting. Percentages must total 100%.',
      amount: 'Available budget (BRL)',
      categoryLabels: ['Environment', 'Sport and inclusion', 'Education', 'Technology and innovation', 'Product development', 'Humanitarian projects'],
      conclusion: 'Define beneficiaries, measurable outcomes, implementation and accountability; allocated money alone does not prove impact or replace obligations.'
    },
    evidence: {
      title: 'Review of observable practices', desc: 'Organize evidence availability across seven dimensions. This qualitative exercise does not measure anyone’s intentions, faith, reputation or inherent moral worth.',
      note: 'Documented does not mean independently corroborated. Reports are not proof. Missing data does not mean zero. Do not include names, tax IDs or personal accounts.',
      pillars: ['Integrity', 'Working conditions and dignity', 'Consumer and quality', 'Suppliers', 'Operational efficiency', 'Social and environmental impact', 'Responsible prosperity'],
      states: ['Not evaluated', 'Reported', 'Insufficient', 'Contested', 'Documented', 'Corroborated'],
      criticalLabel: 'Signs of serious material harm or critical risk',
      criticalOptions: ['Not assessed', 'None known within the limited analysis', 'Potential unresolved issue', 'Documented critical harm or risk'],
      statuses: {
        critical: 'Critical priority: contain harm, investigate with a right to respond and remedy. Any recognition proposal is blocked while the issue requires review.',
        critical_unknown: 'Critical risks unassessed: no basis for recognition; define the scope and investigate risks.',
        pending: 'Incomplete or contested evidence: seek documents, clarifications and a review of gaps. Do not reach favorable or unfavorable conclusions.',
        review_only: 'Practices reported as documented/corroborated: possible referral for separately authorized independent human review with actual source verification only.'
      },
      supportedLabel: 'Dimensions reported as documented or corroborated:',
      pendingLabel: 'Dimensions requiring assessment or clarification:',
      none: 'None in this scenario.',
      conclusion: 'No honor score, personal classification, endorsement or seal has been issued. This site does not authenticate evidence or grant certified quality.'
    }
  };

  function mount(doc) {
    const root = doc.getElementById('calculadoras');
    if (!root) return;
    const english = doc.documentElement.lang.toLowerCase().startsWith('en');
    const t = english ? EN : PT;
    const fmt = new Intl.NumberFormat(english ? 'en-US' : 'pt-BR', {
      style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2
    });
    const element = (tag, className, txt = '') => {
      const el = doc.createElement(tag);
      if (className) el.className = className;
      if (txt !== '') el.textContent = txt;
      return el;
    };
    const addText = (host, text, className = '') => host.append(element('p', className, text));
    root.replaceChildren();
    addText(root, t.intro, 'calc-note');
    const grid = element('div', 'calc-grid');
    root.append(grid);

    function card(title, desc, note) {
      const article = element('article', 'calc-card');
      article.append(element('h3', '', title));
      addText(article, desc);
      const form = element('form', 'calc-form');
      const fields = element('div', 'calc-fields');
      form.append(fields);
      const result = element('div', 'calc-result', t.resultIdle);
      result.setAttribute('role', 'status');
      result.setAttribute('aria-live', 'polite');
      result.setAttribute('aria-atomic', 'true');
      article.append(form);
      addText(article, note, 'calc-note');
      article.append(result);
      grid.append(article);
      return { form, fields, result };
    }

    function num(fieldset, id, text, value, type) {
      const label = element('label', 'calc-field');
      label.htmlFor = id;
      label.append(element('span', '', text));
      const input = element('input');
      input.id = id;
      input.type = 'number';
      input.inputMode = 'decimal';
      input.step = '0.01';
      input.min = type === 'positive' ? '0.01' : '0';
      input.max = type === 'pct' ? '99.99' : type === 'inclusive' ? '100' : String(MAX_VALUE);
      input.value = String(value);
      input.required = true;
      label.append(input);
      fieldset.append(label);
      return input;
    }

    function select(fieldset, id, title, opts, labels) {
      const label = element('label', 'calc-field');
      label.htmlFor = id;
      label.append(element('span', '', title));
      const input = element('select');
      input.id = id;
      opts.forEach((value, i) => {
        const opt = element('option', '', labels[i]);
        opt.value = value;
        input.append(opt);
      });
      label.append(input);
      fieldset.append(label);
      return input;
    }

    function formValues(inputs) {
      return Object.fromEntries(Object.entries(inputs).map(([key, input]) => [key, input.valueAsNumber]));
    }

    function wire(ui, buttonLabel, calculate, render) {
      const button = element('button', 'calc-button', buttonLabel);
      button.type = 'submit';
      ui.form.append(button);
      ui.form.noValidate = true; // Show localized validation without leaking any fields or reloading.
      ui.form.addEventListener('submit', event => {
        event.preventDefault();
        ui.result.replaceChildren();
        try {
          render(calculate(), ui.result);
        } catch (error) {
          addText(ui.result, t.errors[error && error.code] || t.errors.unknown);
        }
      });
      ui.form.addEventListener('input', () => { ui.result.textContent = t.changed; });
      ui.form.addEventListener('change', () => { ui.result.textContent = t.changed; });
    }

    function lines(target, entries, conclusion) {
      const list = element('dl', 'calc-output');
      entries.forEach(([label, value]) => {
        list.append(element('dt', '', label), element('dd', '', value));
      });
      target.append(list);
      addText(target, conclusion, 'calc-note');
    }

    function createMonetary(section, id, calculator) {
      const ui = card(section.title, section.desc, section.note);
      const inputs = Object.fromEntries(section.fields.map(field => [
        field[0], num(ui.fields, id + '-' + field[0], field[1], field[2], field[3])
      ]));
      wire(ui, t.calc, () => calculator(formValues(inputs)), (res, result) => {
        lines(result, section.outputs.map(([key, label]) => [label, fmt.format(res[key])]), section.conclusion);
      });
    }

    createMonetary(t.price, 'pricing', fairPrice);
    createMonetary(t.pay, 'pay', remuneration);

    const budgetUI = card(t.budget.title, t.budget.desc, t.budget.note);
    const total = num(budgetUI.fields, 'allocation-budget', t.budget.amount, 10000);
    const examples = [15, 10, 20, 15, 25, 15];
    const weights = Object.fromEntries(CATEGORIES.map((key, i) => [
      key, num(budgetUI.fields, 'allocation-' + key, t.budget.categoryLabels[i] + ' (%)', examples[i], 'inclusive')
    ]));
    wire(budgetUI, t.calc,
      () => distributeBudget(total.valueAsNumber, formValues(weights)),
      (res, result) => lines(result, CATEGORIES.map((key, i) => [t.budget.categoryLabels[i], fmt.format(res[key])]), t.budget.conclusion)
    );

    const evUI = card(t.evidence.title, t.evidence.desc, t.evidence.note);
    const inputs = Object.fromEntries(PILLARS.map((key, i) => [
      key, select(evUI.fields, 'evidence-' + key, t.evidence.pillars[i], EVIDENCE_STATES, t.evidence.states)
    ]));
    const critical = select(evUI.fields, 'evidence-critical', t.evidence.criticalLabel, CRITICAL_STATES, t.evidence.criticalOptions);
    const localized = keys => keys.map(key => t.evidence.pillars[PILLARS.indexOf(key)]).join('; ') || t.evidence.none;
    wire(evUI, t.review,
      () => evidenceReview(Object.fromEntries(Object.entries(inputs).map(([k, inp]) => [k, inp.value])), critical.value),
      (res, result) => {
        addText(result, t.evidence.statuses[res.status]);
        lines(result, [
          [t.evidence.supportedLabel, localized(res.supported)],
          [t.evidence.pendingLabel, localized(res.pending)]
        ], t.evidence.conclusion);
      }
    );
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { fairPrice, remuneration, distributeBudget, evidenceReview, CATEGORIES, PILLARS };
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount(document), { once: true });
    else mount(document);
  }
}());
