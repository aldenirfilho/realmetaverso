/* Realmetaverso 360X · Códice das Essências v0.3 · 18/12/2026.
 * Identity is local and ephemeral. No requests, cookies or identity storage.
 * Pure CommonJS exports: parseDate, reduceNumerology, numerologyFromDate,
 * buildProfile, CONSTELLATIONS, PATHS and TRACKS.
 */
(function () {
  'use strict';

  const CONSTELLATIONS = Object.freeze([
    {id:'aries',name:'Aries',territory:'Portal of the First Flame',element:'Fire'},
    {id:'touro',name:'Taurus',territory:'Basalt Gardens',element:'Earth'},
    {id:'gemeos',name:'Gemini',territory:'Library of Echoes',element:'Air'},
    {id:'cancer',name:'Cancer',territory:'Sanctuary of the Tides',element:'Water'},
    {id:'leao',name:'Leo',territory:'Palace of Dawn',element:'Fire'},
    {id:'virgem',name:'Virgo',territory:'Observatory of Detail',element:'Earth'},
    {id:'libra',name:'Libra',territory:'Bridge of Alliances',element:'Air'},
    {id:'escorpiao',name:'Scorpio',territory:'Chamber of Transmutation',element:'Water'},
    {id:'sagitario',name:'Sagittarius',territory:'Horizon of the Explorers',element:'Fire'},
    {id:'capricornio',name:'Capricorn',territory:'Citadel of the Mountains',element:'Earth'},
    {id:'aquario',name:'Aquarius',territory:'Tower of Free Circuits',element:'Air'},
    {id:'peixes',name:'Pisces',territory:'Sea of Dreams',element:'Water'}
  ].map(Object.freeze));
  const PATHS = Object.freeze([
    {number:1,name:'Pioneer'}, {number:2,name:'Mediator'},
    {number:3,name:'Creator'}, {number:4,name:'Builder'},
    {number:5,name:'Explorer'}, {number:6,name:'Guardian'},
    {number:7,name:'Sage'}, {number:8,name:'Steward'},
    {number:9,name:'Humanitarian'}, {number:11,name:'Visionary'},
    {number:22,name:'Architect'}, {number:33,name:'Master of Care'}
  ].map(Object.freeze));
  const TRACKS = Object.freeze([
    {id:'sabedoria',name:'Wisdom',school:'Wisdom',mission:'Investigate a question and share the sources.'},
    {id:'criacao',name:'Creation',school:'Service and Creation',mission:'Create a work that widens cultural participation.'},
    {id:'tecnologia',name:'Technology',school:'Technology and Oracle',mission:'Build an accessible tool for community use.'},
    {id:'natureza',name:'Nature',school:'Nature',mission:'Care for a space and document its recovery.'},
    {id:'cuidado',name:'Care',school:'Humanity and Care',mission:'Organize a welcome action with clear limits.'},
    {id:'coragem',name:'Courage',school:'Ethics and Courage',mission:'Face a problem by fair and cooperative means.'}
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
    if (!Number.isSafeInteger(total) || total <= 0) throw new RangeError('The sum must be a positive integer.');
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
    if (!parseDate(value)) throw new RangeError('Choose a valid calendar date.');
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
    const name = cleanText(input.pseudonym, 80, false) || 'Traveler of Essences';
    const constellation = CONSTELLATIONS.find(function(item) { return item.id === input.constellation; });
    const path = PATHS.find(function(item) { return String(item.number) === String(input.path); });
    const track = TRACKS.find(function(item) { return item.id === input.track; });
    const virtue = cleanText(input.virtue, 90, false) || 'A quality to choose and cultivate.';
    const mission = cleanText(input.mission, 280, true) || (track ? track.mission : 'Choose a small, possible action, carry it out and reflect on its effects.');
    const fields = [
      {label:'Constellation', value:constellation ? constellation.name : 'Free identity · no constellation'},
      {label:'Territory', value:constellation ? constellation.territory : 'A place of belonging to choose'},
      {label:'Symbolic element', value:constellation ? constellation.element : 'No element defined'},
      {label:'Path', value:path ? path.number + ' — ' + path.name : 'Open path · no number'},
      {label:'Track', value:track ? track.name : 'Free route · I\'ll choose later'},
      {label:'Reference school', value:track ? track.school : 'Free movement across the Seven Schools'},
      {label:'Virtue to cultivate', value:virtue},
      {label:'Work or mission', value:mission}
    ];
    const lines = ['REALMETAVERSO 360X', 'Notebook of Essences · edition v0.3', '', name, ''];
    fields.forEach(function(field) { lines.push(field.label + ': ' + field.value); });
    lines.push('', 'Symbolic and fictional identity. No choice determines personality, destiny, rights or human worth.', 'The sheet does not grant XP, titles or professional qualifications.', 'Free knowledge · Humanity · Freedom · Gratitude');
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
        feedback.textContent = 'Your choices have changed. Select “Generate sheet” to update the result before copying or downloading.';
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
        dateFeedback.textContent = 'v0.3 calculation: ' + result.steps.join(' → ') + '. Path ' + result.number + ' — ' + path.name + '. You can change this choice manually.';
        dateFeedback.classList.remove('error');
        dateInput.removeAttribute('aria-invalid');
        markDirty();
      } catch (_) {
        dateFeedback.textContent = 'Choose a complete, valid date. Your previous path was kept.';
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
      feedback.textContent = 'Sheet generated. No data was sent or saved automatically.';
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
      feedback.textContent = message || 'Automatic copying is not available. The text has been selected for you to copy manually.';
    }

    byId('copy-profile').addEventListener('click', async function() {
      if (!currentProfile) return;
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(currentProfile.text);
        feedback.textContent = 'Sheet copied. The date used in the calculation is not part of the text.';
      } catch (_) {
        showCopyFallback();
      }
    });

    byId('download-profile').addEventListener('click', function() {
      if (!currentProfile) return;
      if (typeof Blob === 'undefined' || typeof URL.createObjectURL !== 'function') {
        showCopyFallback('Downloading is not available in this browser. Copy the selected text and save it to a file.');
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
      feedback.textContent = 'Sheet download requested. The date used in the calculation is not in the file.';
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
      byId('profile-title').textContent = 'Your sheet';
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
