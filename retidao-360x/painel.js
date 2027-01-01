/* NEXUS 360X — demonstrador educacional local, sem coleta de dados. */
(function (root) {
  "use strict";
  function calc(d) {
    const { revenue, expenses, adSpend, newClients, dueOrders, completeOnTime, waterBefore, waterAfter, trained, targetTraining } = d;
    if (Object.values(d).some(n => typeof n !== "number" || !Number.isFinite(n) || n < 0)) throw new Error("invalid");
    if ([newClients, dueOrders, completeOnTime, trained, targetTraining].some(n => !Number.isSafeInteger(n))) throw new Error("invalid");
    if (completeOnTime > dueOrders) throw new Error("invalid");
    const margin = revenue > 0 ? (revenue - expenses) / revenue * 100 : null;
    return {
      surplus: revenue - expenses,
      margin: margin,
      cac: newClients > 0 ? adSpend / newClients : null,
      otif: dueOrders > 0 ? completeOnTime / dueOrders * 100 : null,
      waterReduction: waterBefore > 0 ? (waterBefore - waterAfter) / waterBefore * 100 : null,
      trainingProgress: targetTraining > 0 ? trained / targetTraining * 100 : null
    };
  }
  if (typeof module === "object" && module.exports) module.exports = {calc};
  if (typeof document === "undefined") return;
  const host = document.getElementById("painel-metas");
  if (!host) return;
  const en = document.documentElement.lang.toLowerCase().startsWith("en");
  const tr = (pt, eng) => en ? eng : pt;
  const fields = [
    ["revenue",tr("Receita mensal (R$)","Monthly revenue (BRL)"),50000,0.01],
    ["expenses",tr("Custos e despesas totais, inclusive publicidade (R$)","Total costs and expenses, including ads (BRL)"),42500,0.01],
    ["adSpend",tr("Investimento no canal de marketing (R$)","Marketing channel spending (BRL)"),2000,0.01],
    ["newClients",tr("Novos clientes atribuídos ao canal no mesmo período","New customers attributed to the channel in the same period"),20,1],
    ["dueOrders",tr("Pedidos com vencimento no período","Orders due in the period"),200,1],
    ["completeOnTime",tr("Pedidos completos e pontuais (OTIF)","Orders delivered on time and in full (OTIF)"),180,1],
    ["waterBefore",tr("Consumo de água de referência (m³/unidade de produto)","Baseline water use (m³/unit of product)"),1.2,0.001],
    ["waterAfter",tr("Consumo de água atual (mesma unidade)","Current water use (same unit)"),1,0.001],
    ["trained",tr("Pessoas com formação concluída (contagem única)","People who completed training (unique count)"),12,1],
    ["targetTraining",tr("Meta de pessoas a capacitar","Training target (people)"),20,1]
  ];
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if(className) node.className = className;
    return node;
  }
  host.classList.add("calc-card");
  host.append(el("h3",tr("Painel integrado de metas","Integrated goal dashboard")));
  host.append(el("p",tr("Simulação de gestão, marketing, logística, ambiente e formação. Os valores iniciais são fictícios. Compare períodos equivalentes e confirme com os responsáveis; não é um demonstrativo contábil nem prova de impacto.","Management, marketing, logistics, environment and training simulation. Initial values are fictional. Compare equivalent periods and verify with responsible staff; this is not an accounting statement or proof of impact.")));
  const form = el("form",undefined,"meta-form");
  const grid = el("div",undefined,"calc-grid");
  const inputs = {};
  for(const [key,label,value,step] of fields) {
    const wrap = el("label",label);
    const input = el("input");
    input.type="number"; input.min="0"; input.step=String(step); input.required=true; input.value=String(value);
    input.id="meta-"+key; input.inputMode="decimal"; wrap.htmlFor=input.id;
    inputs[key]=input; wrap.append(input); grid.append(wrap);
  }
  const button = el("button",tr("Atualizar painel","Update dashboard")); button.type="submit";
  form.append(grid,button); host.append(form);
  const results = el("div",undefined,"meta-results"); results.setAttribute("role","status"); results.setAttribute("aria-live","polite"); host.append(results);
  const money = n => n==null?tr("Não avaliável","Not assessable"):new Intl.NumberFormat(en?"en-US":"pt-BR",{style:"currency",currency:"BRL"}).format(n);
  const pct = n => n==null?tr("Não avaliável","Not assessable"):new Intl.NumberFormat(en?"en-US":"pt-BR",{maximumFractionDigits:1}).format(n)+"%";
  const labels = [
    ["surplus",tr("Resultado simplificado","Simplified result"),money],
    ["margin",tr("Margem simplificada","Simplified margin"),pct],
    ["cac",tr("Custo de aquisição de cliente (CAC)","Customer acquisition cost (CAC)"),money],
    ["otif",tr("Pedidos entregues completos e no prazo","On-time, in-full delivery"),pct],
    ["waterReduction",tr("Redução de intensidade hídrica; negativo = aumento","Water intensity reduction; negative = increase"),pct],
    ["trainingProgress",tr("Progresso da meta de formação","Training target progress"),pct]
  ];
  function render(){
    results.replaceChildren();
    try {
      const d = Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.valueAsNumber]));
      const metrics=calc(d);
      if(d.adSpend>d.expenses) throw new Error("invalid");
      const dl=el("dl",undefined,"metrics-grid");
      for(const [key,label,fmt] of labels) dl.append(el("dt",label),el("dd",fmt(metrics[key])));
      results.append(dl,el("p",tr("O CAC depende de atribuição real; a margem não é fluxo de caixa. O painel não transforma metas em nota de índole nem autoriza selo. Nenhuma informação é enviada ou armazenada pelo painel.","CAC depends on actual attribution; margin is not cash flow. This dashboard neither turns metrics into a character score nor authorizes a seal. No information is sent or stored by the dashboard.")));
    } catch (_) {
      results.append(el("p",tr("Confira os dados: valores não negativos, contagens inteiras, pedidos completos não superiores aos pedidos devidos e publicidade incluída nas despesas.","Check inputs: non-negative values, integer counts, complete orders not exceeding orders due, and marketing spending included in expenses.")));
    }
  }
  form.addEventListener("submit",e=>{e.preventDefault();render();});
  render();
})(typeof globalThis !== "undefined" ? globalThis : this);
