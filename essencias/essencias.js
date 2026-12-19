/* Realmetaverso 360X · Códice das Essências v0.3 · 18/12/2026.
 * Identity is local and ephemeral. No requests, cookies or identity storage.
 * Pure CommonJS exports: parseDate, reduceNumerology, numerologyFromDate,
 * buildProfile, CONSTELLATIONS, PATHS and TRACKS.
 */
(function () {
  'use strict';

  const CONSTELLATIONS = Object.freeze([
    {id:'aries',name:'Áries',territory:'Portal da Primeira Chama',element:'Fogo'},
    {id:'touro',name:'Touro',territory:'Jardins de Basalto',element:'Terra'},
    {id:'gemeos',name:'Gêmeos',territory:'Biblioteca dos Ecos',element:'Ar'},
    {id:'cancer',name:'Câncer',territory:'Santuário das Marés',element:'Água'},
    {id:'leao',name:'Leão',territory:'Palácio da Aurora',element:'Fogo'},
    {id:'virgem',name:'Virgem',territory:'Observatório do Detalhe',element:'Terra'},
    {id:'libra',name:'Libra',territory:'Ponte das Alianças',element:'Ar'},
    {id:'escorpiao',name:'Escorpião',territory:'Câmara da Transmutação',element:'Água'},
    {id:'sagitario',name:'Sagitário',territory:'Horizonte dos Exploradores',element:'Fogo'},
    {id:'capricornio',name:'Capricórnio',territory:'Cidadela das Montanhas',element:'Terra'},
    {id:'aquario',name:'Aquário',territory:'Torre dos Circuitos Livres',element:'Ar'},
    {id:'peixes',name:'Peixes',territory:'Mar dos Sonhos',element:'Água'}
  ].map(Object.freeze));
  const PATHS = Object.freeze([
    {number:1,name:'Pioneiro'}, {number:2,name:'Mediador'},
    {number:3,name:'Criador'}, {number:4,name:'Construtor'},
    {number:5,name:'Explorador'}, {number:6,name:'Guardião'},
    {number:7,name:'Sábio'}, {number:8,name:'Gestor'},
    {number:9,name:'Humanitário'}, {number:11,name:'Visionário'},
    {number:22,name:'Arquiteto'}, {number:33,name:'Mestre do Cuidado'}
  ].map(Object.freeze));
  const TRACKS = Object.freeze([
    {id:'sabedoria',name:'Sabedoria',school:'Sabedoria',mission:'Investigar uma pergunta e compartilhar as fontes.'},
    {id:'criacao',name:'Criação',school:'Serviço e Criação',mission:'Criar uma obra que amplie a participação cultural.'},
    {id:'tecnologia',name:'Tecnologia',school:'Tecnologia e Oráculo',mission:'Construir uma ferramenta acessível de uso comunitário.'},
    {id:'natureza',name:'Natureza',school:'Natureza',mission:'Cuidar de um espaço e documentar sua recuperação.'},
    {id:'cuidado',name:'Cuidado',school:'Humanidade e Cuidado',mission:'Organizar uma ação de acolhimento com limites claros.'},
    {id:'coragem',name:'Coragem',school:'Ética e Coragem',mission:'Enfrentar um problema por meios justos e cooperativos.'}
  ].map(Object.freeze));

  /** Strict Gregorian YYYY-MM-DD; valid fictional future dates are allowed.
   * Returns {year, month, day} or null. No Date parsing or timezone conversion.
   */
  function parseDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const parts = value.split('-').map(Number);
    const year = parts[0], month = parts[1], day = parts[2];
    if (year < 1 || year > 9999 || month < 1 || month > 12 || day < 1) return null;
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return day <= days[month - 1] ? {year:year, month:month, day:day} : null;
  }

  /** Returns {number, steps}; preserves 11, 22 and 33 at every reduction. */
  function reduceNumerology(total) {
    if (!Number.isSafeInteger(total) || total <= 0) throw new RangeError('A soma deve ser um inteiro positivo.');
    let number = total;
    const steps = [total];
    while (number > 9 && number !== 11 && number !== 22 && number !== 33) {
      number = String(number).split('').reduce(function(sum, digit) { return sum + Number(digit); }, 0);
      steps.push(number);
    }
    return {number:number, steps:steps};
  }

  /** Returns {number, total, steps}; invalid dates throw RangeError.
   * Sums all date digits together, not day/month/year reductions separately.
   * The date itself is never returned or included in a generated profile.
   */
  function numerologyFromDate(value) {
    if (!parseDate(value)) throw new RangeError('Escolha uma data válida no calendário.');
    const total = value.replace(/-/g, '').split('').reduce(function(sum, digit) { return sum + Number(digit); }, 0);
    const reduced = reduceNumerology(total);
    return {number:reduced.number, total:total, steps:reduced.steps};
  }

  function cleanText(value, maxLength, multiline) {
    if (typeof value !== 'string') return '';
    let text = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
    text = multiline ? text.replace(/\r\n?/g, '\n') : text.replace(/\s+/g, ' ');
    return text.trim().slice(0, maxLength);
  }

  /** Accepts {pseudonym, constellation, path, track, virtue, mission}.
   * Unknown or empty symbols resolve to a free identity.
   * Returns {name, fields:[{label,value}], text}; ignores any DOB/date property.
   */
  function buildProfile(input) {
    input = input && typeof input === 'object' ? input : {};
    const name = cleanText(input.pseudonym, 80, false) || 'Viajante das Essências';
    const constellation = CONSTELLATIONS.find(function(item) { return item.id === input.constellation; });
    const path = PATHS.find(function(item) { return String(item.number) === String(input.path); });
    const track = TRACKS.find(function(item) { return item.id === input.track; });
    const virtue = cleanText(input.virtue, 90, false) || 'Uma qualidade a escolher e cultivar.';
    const mission = cleanText(input.mission, 280, true) || (track ? track.mission : 'Escolher uma pequena ação possível, realizá-la e refletir sobre seus efeitos.');
    const fields = [
      {label:'Constelação', value:constellation ? constellation.name : 'Identidade livre · sem constelação'},
      {label:'Território', value:constellation ? constellation.territory : 'Lugar de pertencimento a escolher'},
      {label:'Elemento simbólico', value:constellation ? constellation.element : 'Sem elemento definido'},
      {label:'Caminho', value:path ? path.number + ' — ' + path.name : 'Caminho aberto · sem número'},
      {label:'Trilha', value:track ? track.name : 'Percurso livre · ainda vou escolher'},
      {label:'Escola de referência', value:track ? track.school : 'Livre circulação pelas Sete Escolas'},
      {label:'Virtude a cultivar', value:virtue},
      {label:'Obra ou missão', value:mission}
    ];
    const lines = ['REALMETAVERSO 360X', 'Caderno das Essências · edição v0.3', '', name, ''];
    fields.forEach(function(field) { lines.push(field.label + ': ' + field.value); });
    lines.push('', 'Identidade simbólica e ficcional. Nenhuma escolha determina personalidade, destino, direitos ou valor humano.', 'A ficha não concede XP, títulos ou habilitação profissional.', 'Conhecimento gratuito · Humanidade · Liberdade · Gratidão');
    return {name:name, fields:fields, text:lines.join('\n')};
  }

  const api = Object.freeze({parseDate:parseDate, reduceNumerology:reduceNumerology, numerologyFromDate:numerologyFromDate, buildProfile:buildProfile, CONSTELLATIONS:CONSTELLATIONS, PATHS:PATHS, TRACKS:TRACKS});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  function mount() {
    const byId = function(id) { return document.getElementById(id); };
    if (!byId('essence-form')) return;
    let currentProfile = null;
    const ids = ['pseudonym','constellation','path','track','virtue','mission'];
    const result = byId('profile-result');
    const feedback = byId('profile-feedback');
    const dateInput = byId('symbolic-date');
    const dateFeedback = byId('date-feedback');

    function markDirty() {
      if (currentProfile) {
        feedback.textContent = 'Suas escolhas mudaram. Selecione “Gerar ficha” para atualizar o resultado antes de copiar ou baixar.';
        byId('copy-profile').disabled = true;
        byId('download-profile').disabled = true;
      }
    }
    ids.forEach(function(id) {
      byId(id).addEventListener('input', markDirty);
      byId(id).addEventListener('change', markDirty);
    });
    dateInput.addEventListener('input', function() {
      dateInput.removeAttribute('aria-invalid');
      dateFeedback.textContent = '';
      dateFeedback.classList.remove('error');
    });

    byId('calculate-path').addEventListener('click', function() {
      try {
        const result = numerologyFromDate(dateInput.value);
        byId('path').value = String(result.number);
        const path = PATHS.find(function(item) { return item.number === result.number; });
        dateFeedback.textContent = 'Cálculo v0.3: ' + result.steps.join(' → ') + '. Caminho ' + result.number + ' — ' + path.name + '. Você pode trocar essa escolha manualmente.';
        dateFeedback.classList.remove('error');
        dateInput.removeAttribute('aria-invalid');
        markDirty();
      } catch (_) {
        dateFeedback.textContent = 'Escolha uma data completa e válida. Seu caminho anterior foi mantido.';
        dateFeedback.classList.add('error');
        dateInput.setAttribute('aria-invalid', 'true');
        dateInput.focus();
      }
    });

    function generateProfile() {
      const input = {};
      ids.forEach(function(id) { input[id] = byId(id).value; });
      currentProfile = buildProfile(input);
      byId('profile-title').textContent = currentProfile.name;
      const dl = byId('profile-fields');
      dl.replaceChildren();
      currentProfile.fields.forEach(function(field) {
        const term = document.createElement('dt');
        const definition = document.createElement('dd');
        term.textContent = field.label;
        definition.textContent = field.value;
        dl.append(term, definition);
      });
      byId('profile-text').value = currentProfile.text;
      byId('copy-fallback').hidden = true;
      byId('profile-placeholder').hidden = true;
      result.hidden = false;
      byId('copy-profile').disabled = false;
      byId('download-profile').disabled = false;
      feedback.textContent = 'Ficha gerada. Nenhum dado foi enviado ou salvo automaticamente.';
      byId('profile-title').focus();
    }
    byId('generate-profile').addEventListener('click', generateProfile);
    byId('essence-form').addEventListener('keydown', function(event) {
      if (event.key === 'Enter' && event.target.tagName === 'INPUT' && event.target !== dateInput) {
        event.preventDefault();
        generateProfile();
      }
    });

    function showCopyFallback(message) {
      if (!currentProfile) return;
      byId('copy-fallback').hidden = false;
      byId('profile-text').value = currentProfile.text;
      byId('profile-text').focus();
      byId('profile-text').select();
      feedback.textContent = message || 'A cópia automática não está disponível. O texto foi selecionado para você copiar manualmente.';
    }

    byId('copy-profile').addEventListener('click', async function() {
      if (!currentProfile) return;
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(currentProfile.text);
        feedback.textContent = 'Ficha copiada. A data usada no cálculo não faz parte do texto.';
      } catch (_) {
        showCopyFallback();
      }
    });

    byId('download-profile').addEventListener('click', function() {
      if (!currentProfile) return;
      if (typeof Blob === 'undefined' || typeof URL.createObjectURL !== 'function') {
        showCopyFallback('O download não está disponível neste navegador. Copie o texto selecionado e salve-o em um arquivo.');
        return;
      }
      const blob = new Blob([currentProfile.text], {type:'text/plain;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Realmetaverso_Ficha_de_Essencias.txt';
      link.hidden = true;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
      feedback.textContent = 'Download da ficha solicitado. A data usada no cálculo não está no arquivo.';
    });

    byId('reset-profile').addEventListener('click', function() {
      ids.forEach(function(id) { byId(id).value = ''; });
      dateInput.value = '';
      dateInput.removeAttribute('aria-invalid');
      dateFeedback.textContent = '';
      dateFeedback.classList.remove('error');
      currentProfile = null;
      byId('profile-fields').replaceChildren();
      byId('profile-text').value = '';
      byId('profile-title').textContent = 'Sua ficha';
      feedback.textContent = '';
      byId('copy-fallback').hidden = true;
      result.hidden = true;
      byId('profile-placeholder').hidden = false;
      byId('pseudonym').focus();
    });

    let printDetails = [];
    window.addEventListener('beforeprint', function() {
      printDetails = Array.from(document.querySelectorAll('details')).map(function(detail) { return {element:detail, open:detail.open}; });
      printDetails.forEach(function(item) { item.element.open = true; });
    });
    window.addEventListener('afterprint', function() {
      printDetails.forEach(function(item) { item.element.open = item.open; });
      printDetails = [];
    });
    byId('print-page').addEventListener('click', function() { window.print(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
}());
