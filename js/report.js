// Compte rendu pour la nutritionniste : A4 paysage, une semaine par page, jours en colonnes, repas en lignes.
import * as M from './model.js';
import { labelDay, labelDayLong } from './dates.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const moodIcon = v => (M.MOODS.find(m => m.v === v) || {}).icon || '';

function entryHtml(e) {
  const bits = [`<span class="rp-time">${esc(e.time)}</span>`];
  if (e.photos && e.photos.length) bits.push(`<span class="rp-photos">${e.photos.map(p => `<img data-photo="${esc(p)}" alt="">`).join('')}</span>`);
  if (e.text) bits.push(`<span class="rp-text">${esc(e.text)}</span>`);
  const feel = [moodIcon(e.mood), ...(e.feel || []).map(M.feelName)].filter(Boolean).join(' · ');
  if (feel) bits.push(`<span class="rp-feel">${esc(feel)}</span>`);
  if (e.note) bits.push(`<span class="rp-note">« ${esc(e.note)} »</span>`);
  return `<div class="rp-entry">${bits.join(' ')}</div>`;
}

export function reportHtml(state, from, to) {
  const pages = M.reportPages(state, from, to);
  const goal = state.settings.waterGoal || 1500;
  const hasTreat = pages.some(p => p.some(d => d.treatments.length));
  return pages.map(days => {
    const head = days.map(d => `<th>${esc(labelDay(d.date))}</th>`).join('');
    const rows = M.SLOTS.map(s => `<tr><th>${s.icon} ${esc(s.name)}</th>${days.map(d => `<td>${d.slots[s.id].map(entryHtml).join('') || '<span class="rp-empty">—</span>'}</td>`).join('')}</tr>`).join('');
    const water = `<tr class="rp-small"><th>💧 Eau</th>${days.map(d => `<td>${d.water ? `${M.liters(d.water)}${d.water >= goal ? ' ✓' : ''}` : '<span class="rp-empty">—</span>'}</td>`).join('')}</tr>`;
    const treat = hasTreat ? `<tr class="rp-small"><th>💊 Traitement</th>${days.map(d => `<td>${d.treatments.map(t => `${esc(t.name)} : ${t.taken ? `✓ ${esc(t.time || '')}` : '✗'}`).join('<br>') || '<span class="rp-empty">—</span>'}</td>`).join('')}</tr>` : '';
    return `<section class="rp-page">
      <header class="rp-head"><b>Journal alimentaire</b> · du ${esc(labelDayLong(days[0].date))} au ${esc(labelDayLong(days[days.length - 1].date))} ${days[0].date.slice(0, 4)}
        <span>Ressenti : 😊 bien · 😐 moyen · 😣 pas bien · repère eau ${M.liters(goal)}</span></header>
      <table class="rp-table"><thead><tr><th></th>${head}</tr></thead><tbody>${rows}${water}${treat}</tbody></table>
    </section>`;
  }).join('');
}
