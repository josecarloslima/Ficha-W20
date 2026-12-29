import {
  rollAttributeAbility,
  rollAttribute,
  rollAbility
} from './roll-controller.js';

/* ============ Dados do livro (W20 Core Rulebook, caps. 3 e ficha da p. 550) ============ */
const ATTRS = { Physical: ['Strength', 'Dexterity', 'Stamina'], Social: ['Charisma', 'Manipulation', 'Appearance'], Mental: ['Perception', 'Intelligence', 'Wits'] };
const ABIL = {
  Talents: ['Alertness', 'Athletics', 'Brawl', 'Empathy', 'Expression', 'Leadership', 'Intimidation', 'Primal-Urge', 'Streetwise', 'Subterfuge'],
  Skills: ['Animal Ken', 'Crafts', 'Drive', 'Etiquette', 'Firearms', 'Larceny', 'Melee', 'Performance', 'Stealth', 'Survival'],
  Knowledges: ['Academics', 'Computer', 'Enigmas', 'Investigation', 'Law', 'Medicine', 'Occult', 'Rituals', 'Science', 'Technology']
};
const CUSTOM = { Talents: ['tal_x', 'Hobby Talent'], Skills: ['ski_x', 'Professional Skill'], Knowledges: ['kno_x', 'Expert Knowledge'] };
const key = n => n.toLowerCase().replace(/[^a-z]/g, '');
const ATTR_KEYS = Object.values(ATTRS).flat();
const HEALTH = [['Bruised', 0], ['Hurt', -1], ['Injured', -1], ['Wounded', -2], ['Mauled', -2], ['Crippled', -5], ['Incapacitated', null]];
const PEN = [0, 0, -1, -1, -2, -2, -5, null];
const SYM = ['', '/', 'X', '*'];
const RANKS = ['', 'Cliath', 'Fostern', 'Adren', 'Athro', 'Elder', 'Rank 6'];
const FORMS = [
  { n: 'Homid', m: {}, dif: 6, note: 'Sem mudança.' },
  { n: 'Glabro', m: { strength: 2, stamina: 2, appearance: -1, manipulation: -2 }, dif: 7, note: '' },
  { n: 'Crinos', m: { strength: 4, dexterity: 1, stamina: 3, appearance: '0', manipulation: -3 }, dif: 6, note: 'Incita o Delírio em humanos.' },
  { n: 'Hispo', m: { strength: 3, dexterity: 2, stamina: 3, manipulation: -3 }, dif: 7, note: '+1 dado no dano da mordida.' },
  { n: 'Lupus', m: { strength: 1, dexterity: 2, stamina: 2, manipulation: -3 }, dif: 6, note: 'Dificuldades de Percepção −2.' }
];
const BRAWL = [['Bite', 'Dex + Brawl', 5, 'Strength + 1 / A'], ['Body Tackle', 'Dex + Brawl', 7, 'Special / B'], ['Claw', 'Dex + Brawl', 6, 'Strength + 1 / A'], ['Grapple', 'Dex + Brawl', 6, 'Strength / B'], ['Kick', 'Dex + Brawl', 7, 'Strength + 1 / B'], ['Punch', 'Dex + Brawl', 6, 'Strength / B']];
const BREEDS = {
  Homid: { gnosis: 1, gifts: ["Apecraft's Blessings", "City Running", "Master of Fire", "Persuasion", "Smell of Man"] },
  Metis: { gnosis: 3, gifts: ["Create Element", "Primal Anger", "Rat Head", "Sense Wyrm", "Shed"] },
  Lupus: { gnosis: 5, gifts: ["Hare's Leap", "Heightened Senses", "Predator's Arsenal", "Prey Mind", "Sense Prey"] }
};
const AUSPICES = {
  Ragabash: { rage: 1, ren: null, gifts: ["Blur of the Milky Eye", "Liar's Face", "Open Seal", "Scent of Running Water", "Spider's Song"], rn: '3 pontos de Renown à escolha' },
  Theurge: { rage: 2, ren: { wisdom: 3 }, gifts: ["Mother's Touch", "Sense Wyrm", "Spirit Binding", "Spirit Speech", "Umbral Tether"], rn: '3 Wisdom' },
  Philodox: { rage: 3, ren: { honor: 3 }, gifts: ["Fangs of Judgment", "Persuasion", "Resist Pain", "Scent of the True Form", "Truth of Gaia"], rn: '3 Honor' },
  Galliard: { rage: 4, ren: { glory: 2, wisdom: 1 }, gifts: ["Beast Speech", "Call of the Wyld", "Heightened Senses", "Mindspeak", "Perfect Recall"], rn: '2 Glory, 1 Wisdom' },
  Ahroun: { rage: 5, ren: { glory: 2, honor: 1 }, gifts: ["Falling Touch", "Inspiration", "Pack Tactics", "Razor Claws", "Spur Claws"], rn: '2 Glory, 1 Honor' }
};
const TRIBES = {
  'Black Furies': { will: 3, gifts: ["Breath of the Wyld", "Man's Skin", "Heightened Senses", "Sense Wyrm", "Wyld Resurgence"], bg: 'Sem restrições.' },
  'Bone Gnawers': { will: 4, gifts: ["Cooking", "Desperate Strength", "Resist Toxin", "Scent of Sweet Honey"], bg: 'Resources desencorajado; Ancestors e Pure Breed restritos.' },
  'Children of Gaia': { will: 4, gifts: ["Brother's Scent", "Jam Weapon", "Mercy", "Mother's Touch", "Resist Pain"], bg: 'Sem restrições.' },
  'Fianna': { will: 3, gifts: ["Faerie Light", "Hare's Leap", "Persuasion", "Resist Toxin", "Two Tongues"], bg: 'Sem restrições; Kinfolk recomendado.' },
  'Get of Fenris': { will: 3, gifts: ["Lightning Reflexes", "Master of Fire", "Razor Claws", "Resist Pain", "Visage of Fenris"], bg: 'Contacts desencorajado.' },
  'Glass Walkers': { will: 3, gifts: ["Control Simple Machine", "Diagnostics", "Persuasion", "Plug and Play", "Trick Shot"], bg: 'Ancestors e Pure Breed restritos; Mentor desencorajado.' },
  'Red Talons': { will: 3, gifts: ["Beast Speech", "Eye of the Hunter", "Hidden Killer", "Scent of Running Water", "Wolf at the Door"], bg: 'Allies e Contacts desencorajados; Resources restrito. Só têm Kinfolk lobos.' },
  'Shadow Lords': { will: 3, gifts: ["Aura of Confidence", "Fatal Flaw", "Seizing the Edge", "Shadow Weaving", "Whisper Catching"], bg: 'Allies e Mentor desencorajados.' },
  'Silent Striders': { will: 3, gifts: ["Heaven's Guidance", "Sense Wyrm", "Silence", "Speed of Thought", "Visions of Duat"], bg: 'Ancestors restrito; Resources desencorajado.' },
  'Silver Fangs': { will: 3, gifts: ["Eye of the Falcon", "Falcon's Grasp", "Inspiration", "Lambent Flame", "Sense Wyrm"], bg: 'Obrigatório: no mínimo 3 pontos de Pure Breed.' },
  'Stargazers': { will: 4, gifts: ["Balance", "Channeling", "Falling Touch", "Iron Resolve", "Sense Wyrm"], bg: 'Allies, Fetish e Resources desencorajados.' },
  'Uktena': { will: 3, gifts: ["Sense Magic", "Sense Wyrm", "Shroud", "Spirit of the Lizard", "Spirit Speech"], bg: 'Sem restrições.' },
  'Wendigo': { will: 4, gifts: ["Beat of the Heart-Drum", "Call the Breeze", "Camouflage", "Ice Echo", "Resist Pain"], bg: 'Contacts e Resources desencorajados.' }
};
const FREEBIE_TOTAL = 15;

/* ============ Estado ============ */
const uid = () => 's' + Math.random().toString(36).slice(2, 9);
const rows = (n, f) => Array.from({ length: n }, f);
function newSheet() {
  const d = {}; ATTR_KEYS.forEach(k => d[k] = 1);
  const z = { rage: 0, gnosis: 0, willpower: 0, glory: 0, honor: 0, wisdom: 0 };
  return {
    id: uid(), f: {}, d, perm: { ...z }, temp: { ...z }, rank: 1, health: [0, 0, 0, 0, 0, 0, 0],
    xp: { total: 0, spent: 0, log: '' }, notes: { scars: '', deform: '', armor: '', extra: '' },
    lists: {
      backgrounds: rows(5, () => ({ name: '', v: 0 })), gifts: rows(5, () => ({ name: '', lvl: 1, note: '' })),
      traits: rows(6, () => ({ name: '', v: 0 })), fetishes: rows(2, () => ({ name: '', lvl: '', gnosis: '', power: '' })),
      rites: rows(4, () => ({ name: '', lvl: 1 })),
      weapons: rows(3, () => ({ name: '', roll: '', diff: '', dmg: '', range: '', rate: '', clip: '' }))
    },
    cre: { attr: { Physical: 7, Social: 5, Mental: 3 }, abil: { Talents: 13, Skills: 9, Knowledges: 5 } }
  };
}
function normalize(x) {
  const b = newSheet();
  if (!x || typeof x !== 'object' || !x.d || !x.lists) return null;
  for (const k of Object.keys(b)) { if (!(k in x)) x[k] = b[k]; }
  for (const k of Object.keys(b.lists)) { if (!Array.isArray(x.lists[k])) x.lists[k] = b.lists[k]; }
  if (!Array.isArray(x.health) || x.health.length !== 7) x.health = b.health;
  ATTR_KEYS.forEach(k => { if (!x.d[k]) x.d[k] = 1; });
  return x;
}
const LS = 'w20-fichas-v1';
let store = null, tab = 'ficha', armed = null, armTimer = null, saveTimer = null;
function loadLS() { try { const r = localStorage.getItem(LS); if (!r) return null; const o = JSON.parse(r); if (o && Array.isArray(o.sheets) && o.sheets.length) { o.sheets = o.sheets.map(normalize).filter(Boolean); if (o.sheets.length) return o; } } catch (e) { } return null; }
function persist() { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) { } }
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(persist, 250); }
const cur = () => store.sheets.find(s => s.id === store.cur) || store.sheets[0];
function getP(o, p) { return p.split('.').reduce((a, k) => a == null ? a : a[k], o); }
function setP(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; }
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };

/* ============ Componentes ============ */
function dots(path, max, val, min) {
  let h = '<span class="dots" role="group">';
  for (let i = 1; i <= max; i++) {
    if (max > 5 && i === 6) h += '<span class="gap"></span>';
    h += `<button type="button" class="dot${i <= val ? ' on' : ''}" data-dot="${path}" data-v="${i}" data-min="${min || 0}" aria-label="${i} de ${max}" aria-pressed="${i <= val}"></button>`;
  }
  return h + '</span>';
}
function squares(path, max, val, limPath) {
  const s = cur(), lim = limPath ? getP(s, limPath) : max;
  let h = '<span class="dots">';
  for (let i = 1; i <= max; i++) {
    if (max > 5 && i === 6) h += '<span class="gap"></span>';
    const off = limPath && i > lim;
    h += `<button type="button" class="sq${i <= val ? ' on' : ''}${off ? ' off' : ''}" data-sq="${path}" data-v="${i}" data-lim="${limPath || ''}" aria-label="${i}"${off ? ' disabled' : ''}></button>`;
  }
  return h + '</span>';
}
const inp = (path, ph, cls) => `<input type="text" class="${cls || ''}" data-p="${path}" value="${esc(getP(cur(), path))}" placeholder="${esc(ph || '')}" autocomplete="off">`;
const area = (path, ph) => `<textarea data-p="${path}" placeholder="${esc(ph || '')}">${esc(getP(cur(), path))}</textarea>`;
function select(path, opts, blank, numeric) {
  const v = getP(cur(), path);
  return `<select data-p="${path}"${numeric ? ' data-num="1"' : ''}>${blank !== undefined ? `<option value="">${esc(blank)}</option>` : ''}${opts.map(o => { const val = Array.isArray(o) ? o[0] : o, lab = Array.isArray(o) ? o[1] : o; return `<option value="${esc(val)}"${String(v) === String(val) ? ' selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
}
function abRow(label, k, s) { return `<div class="row"><span class="lab">${esc(label)}</span>${dots('d.' + k, 5, s.d[k] || 0, 0)}</div>`; }

/* ============ Aba: Ficha ============ */
function sheetTab(s) {
  const idn = `<div class="ident">
    <label class="fld">Name${inp('f.name', 'Nome do personagem')}</label>
    <label class="fld">Breed${select('f.breed', Object.keys(BREEDS), '—')}</label>
    <label class="fld">Pack Name${inp('f.pack', '')}</label>
    <label class="fld">Player${inp('f.player', '')}</label>
    <label class="fld">Auspice${select('f.auspice', Object.keys(AUSPICES), '—')}</label>
    <label class="fld">Pack Totem${inp('f.totem', '')}</label>
    <label class="fld">Chronicle${inp('f.chronicle', '')}</label>
    <label class="fld">Tribe${select('f.tribe', Object.keys(TRIBES), '—')}</label>
    <label class="fld">Concept${inp('f.concept', '')}</label>
  </div>`;
  const attrs = Object.entries(ATTRS).map(([g, list]) => `<div class="block"><h3>${g}</h3>${list.map(n => abRow(n, key(n), s)).join('')}</div>`).join('');
  const abil = Object.entries(ABIL).map(([g, list]) => {
    const [ck, ph] = CUSTOM[g];
    return `<div class="block"><h3>${g}</h3>${list.map(n => abRow(n, key(n), s)).join('')}
      <div class="row">${inp('f.' + ck, ph, 'line')}${dots('d.' + ck, 5, s.d[ck] || 0, 0)}</div></div>`;
  }).join('');
  const bgs = s.lists.backgrounds.map((r, i) => `<div class="lrow bg"><input type="text" class="line" list="bglist" data-p="lists.backgrounds.${i}.name" value="${esc(r.name)}" placeholder="Background">${dots(`lists.backgrounds.${i}.v`, 5, r.v, 0)}<button type="button" class="x" data-act="del" data-list="backgrounds" data-i="${i}" aria-label="Remover">×</button></div>`).join('');
  const gifts = s.lists.gifts.map((r, i) => `<div class="lrow gift"><input type="text" class="line gn" data-p="lists.gifts.${i}.name" value="${esc(r.name)}" placeholder="Gift"><select data-p="lists.gifts.${i}.lvl" data-num="1" aria-label="Nível">${[1, 2, 3, 4, 5, 6].map(n => `<option value="${n}"${r.lvl == n ? ' selected' : ''}>Nv ${n}</option>`).join('')}</select><input type="text" class="line" data-p="lists.gifts.${i}.note" value="${esc(r.note)}" placeholder="Reserva / efeito"><button type="button" class="x" data-act="del" data-list="gifts" data-i="${i}" aria-label="Remover">×</button></div>`).join('');
  const ren = ['glory', 'honor', 'wisdom'].map(k => `<div class="meter"><div class="name">${k[0].toUpperCase() + k.slice(1)}<span>permanente ● · temporário ■</span></div>${dots('perm.' + k, 10, s.perm[k], 0)}${squares('temp.' + k, 10, s.temp[k])}</div>`).join('');
  const mt = (k, lab, sub) => `<div class="meter"><div class="name">${lab}<span>${sub}</span></div>${dots('perm.' + k, 10, s.perm[k], 0)}${squares('temp.' + k, 10, s.temp[k], 'perm.' + k)}</div>`;
  const hp = s.health.filter(x => x > 0).length, pen = PEN[hp];
  const health = HEALTH.map(([n, p], i) => `<div class="hl"><span>${n}</span><span class="pen">${p === null || p === 0 ? '' : p}</span><button type="button" class="hbox" data-h="${i}" data-s="${s.health[i]}" aria-label="${n}: ${['sem dano', 'contusão', 'letal', 'agravado'][s.health[i]]}">${SYM[s.health[i]]}</button></div>`).join('');
  return `
  <div class="sec"><h2>Identidade</h2></div>${idn}
  <div class="sec"><h2>Attributes</h2></div><div class="cols">${attrs}</div>
  <div class="sec"><h2>Abilities</h2></div><div class="cols">${abil}</div>
  <div class="sec"><h2>Advantages</h2></div>
  <div class="cols">
    <div class="block"><h3>Backgrounds</h3><div class="list">${bgs}</div><div class="addrow"><button type="button" class="btn small" data-act="add" data-list="backgrounds">+ Background</button></div></div>
    <div class="block span2"><h3>Gifts</h3><div class="list">${gifts}</div><div class="addrow"><button type="button" class="btn small" data-act="add" data-list="gifts">+ Gift</button></div></div>
  </div>
  <div class="cols" style="margin-top:16px">
    <div class="block"><h3>Renown</h3>${ren}
      <div class="rank"><span class="sub" style="margin:0">Rank</span>${select('rank', [1, 2, 3, 4, 5, 6].map(n => [n, n + (RANKS[n] ? ' · ' + RANKS[n] : '')]), undefined, true)}</div></div>
    <div class="block"><h3>Fúria e Espírito</h3>${mt('rage', 'Rage', '')}${mt('gnosis', 'Gnosis', '')}${mt('willpower', 'Willpower', '')}</div>
    <div class="block"><h3>Health</h3>${health}
      <p class="note" style="margin:8px 0 0">Toque na caixa para alternar: / contusão · X letal · * agravado.</p>
      <p style="margin:6px 0 0" id="penalty">${penText(hp, pen)}</p>
      <button type="button" class="btn small" data-act="heal" style="margin-top:6px">Curar tudo</button>
      <h3 style="margin-top:16px">Experience</h3>
      <div class="grid2" style="grid-template-columns:1fr 1fr 1fr;gap:8px">
        <label class="fld">Total<input type="number" min="0" data-p="xp.total" data-num="1" value="${esc(s.xp.total)}"></label>
        <label class="fld">Gasto<input type="number" min="0" data-p="xp.spent" data-num="1" value="${esc(s.xp.spent)}"></label>
        <label class="fld">Livre<span id="xpfree" style="font-size:1.2rem;color:var(--ink)">${num(s.xp.total) - num(s.xp.spent)}</span></label>
      </div>
      ${area('xp.log', 'Registro: no que gastou, quando…')}
    </div>
  </div>`;
}
const penText = (n, p) => n >= 7 ? '<span class="pill bad">Incapacitated</span>' : n <= 1 ? '<span class="pill ok">Sem penalidade nos dados</span>' : `<span class="pill ${p < 0 ? 'low' : 'ok'}">Penalidade atual: ${p === 0 ? '0' : p} nos dados</span>`;

/* ============ Aba: Formas e combate ============ */
function formsHTML(s) {
  const g = k => Math.max(0, num(s.d[k]));
  const val = (f, k) => { const base = g(k); if (f.m[k] === undefined) return `<td>${base}</td>`; if (f.m[k] === '0') return `<td>0 <span class="mod">(fixo)</span></td>`; const v = Math.max(0, base + f.m[k]); return `<td>${v} <span class="mod">(${f.m[k] > 0 ? '+' : ''}${f.m[k]})</span></td>`; };
  return `<div class="scroll"><table><thead><tr><th>Forma</th><th>Strength</th><th>Dexterity</th><th>Stamina</th><th>Appearance</th><th>Manipulation</th><th>Dif.</th><th>Notas</th></tr></thead><tbody>
  ${FORMS.map(f => `<tr><td class="fn">${f.n}</td>${['strength', 'dexterity', 'stamina', 'appearance', 'manipulation'].map(k => val(f, k)).join('')}<td><b>${f.dif}</b></td><td style="text-align:left">${esc(f.note)}</td></tr>`).join('')}
  </tbody></table></div><p class="note">Valores calculados dos seus Attributes atuais (mínimo 0). Dif. é a dificuldade para mudar de forma.</p>`;
}
function formsTab(s) {
  const L = s.lists;
  const tr = L.traits.map((r, i) => `<div class="lrow bg"><input type="text" class="line" data-p="lists.traits.${i}.name" value="${esc(r.name)}" placeholder="Trait">${dots(`lists.traits.${i}.v`, 5, r.v, 0)}<button type="button" class="x" data-act="del" data-list="traits" data-i="${i}" aria-label="Remover">×</button></div>`).join('');
  const fe = L.fetishes.map((r, i) => `<div class="fetwrap"><div class="lrow fet"><input type="text" class="line" data-p="lists.fetishes.${i}.name" value="${esc(r.name)}" placeholder="Item"><input type="text" class="line" data-p="lists.fetishes.${i}.lvl" value="${esc(r.lvl)}" placeholder="Nível"><input type="text" class="line" data-p="lists.fetishes.${i}.gnosis" value="${esc(r.gnosis)}" placeholder="Gnosis"><button type="button" class="x" data-act="del" data-list="fetishes" data-i="${i}" aria-label="Remover">×</button><input type="text" class="line pw" data-p="lists.fetishes.${i}.power" value="${esc(r.power)}" placeholder="Poder"></div></div>`).join('');
  const ri = L.rites.map((r, i) => `<div class="lrow rite"><input type="text" class="line" data-p="lists.rites.${i}.name" value="${esc(r.name)}" placeholder="Rito"><select data-p="lists.rites.${i}.lvl" data-num="1" aria-label="Nível">${[1, 2, 3, 4, 5].map(n => `<option value="${n}"${r.lvl == n ? ' selected' : ''}>Nv ${n}</option>`).join('')} </select><button type="button" class="x" data-act="del" data-list="rites" data-i="${i}" aria-label="Remover">×</button></div>`).join('');
  const we = L.weapons.map((r, i) => `<div class="lrow weap">${['name', 'roll', 'diff', 'dmg', 'range', 'rate', 'clip'].map(f => `<input type="text" class="line" data-p="lists.weapons.${i}.${f}" value="${esc(r[f])}" aria-label="${f}">`).join('')}<button type="button" class="x" data-act="del" data-list="weapons" data-i="${i}" aria-label="Remover">×</button></div>`).join('');
  return `
  <div class="sec"><h2>Formas</h2></div><div class="block" id="forms">${formsHTML(s)}</div>
  <div class="sec"><h2>Other Traits</h2></div>
  <div class="cols">
    <div class="block"><h3>Other Traits</h3><div class="list">${tr}</div><div class="addrow"><button type="button" class="btn small" data-act="add" data-list="traits">+ Trait</button></div>
      <h3 style="margin-top:14px">Battle Scars</h3>${area('notes.scars', '')}
      <h3 style="margin-top:14px">Metis Deformity</h3>${area('notes.deform', '')}</div>
    <div class="block span2"><h3>Fetishes</h3><div class="list">${fe}</div><div class="addrow"><button type="button" class="btn small" data-act="add" data-list="fetishes">+ Fetish</button></div>
      <h3 style="margin-top:14px">Rites</h3><div class="list">${ri}</div><div class="addrow"><button type="button" class="btn small" data-act="add" data-list="rites">+ Rite</button></div></div>
  </div>
  <div class="sec"><h2>Combat</h2></div>
  <div class="block"><div class="scroll"><div class="list">
    <div class="lrow weap note"><span>Weapon / Attack</span><span>Roll</span><span>Diff.</span><span>Damage</span><span>Range</span><span>Rate</span><span>Clip</span><span></span></div>${we}</div></div>
    <div class="addrow"><button type="button" class="btn small" data-act="add" data-list="weapons">+ Arma</button></div>
    <label class="fld" style="margin-top:12px">Armor${inp('notes.armor', '', 'line')}</label></div>
  <div class="block" style="margin-top:16px"><h3>Brawling Chart</h3><div class="scroll"><table><thead><tr><th>Maneuver</th><th>Roll</th><th>Diff</th><th>Damage</th></tr></thead><tbody>
    ${BRAWL.map(b => `<tr><td>${b[0]}</td><td>${b[1]}</td><td>${b[2]}</td><td>${b[3]}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">A = dano agravado, B = dano contusivo (bashing).</p></div>
  <div class="sec"><h2>Notas</h2></div><div class="block">${area('notes.extra', 'Quirks, aparência, história, contatos…')}</div>`;
}

/* ============ Aba: Criação ============ */
function calcCreation(s) {
  const sumDots = keys => keys.reduce((a, k) => a + num(s.d[k]), 0);
  const out = { rows: [], warn: [], free: 0 };
  for (const g of Object.keys(ATTRS)) {
    const spent = sumDots(ATTRS[g].map(key)) - 3, allot = s.cre.attr[g], over = Math.max(0, spent - allot);
    out.rows.push({ g, kind: 'attr', spent, allot, over, cost: 5, fb: over * 5 });
  }
  for (const g of Object.keys(ABIL)) {
    const ks = ABIL[g].map(key).concat(CUSTOM[g][0]);
    const spent = sumDots(ks), allot = s.cre.abil[g], over = Math.max(0, spent - allot);
    out.rows.push({ g, kind: 'abil', spent, allot, over, cost: 2, fb: over * 2 });
    ABIL[g].forEach(n => { if (num(s.d[key(n)]) > 3) out.warn.push(n); });
    if (num(s.d[CUSTOM[g][0]]) > 3) out.warn.push(s.f[CUSTOM[g][0]] || CUSTOM[g][1]);
  }
  const bg = s.lists.backgrounds.reduce((a, r) => a + num(r.v), 0);
  out.rows.push({ g: 'Backgrounds', kind: 'bg', spent: bg, allot: 5, over: Math.max(0, bg - 5), cost: 1, fb: Math.max(0, bg - 5) });
  const gifts = s.lists.gifts.filter(r => r.name.trim()).length;
  out.rows.push({ g: 'Gifts (nível 1)', kind: 'gift', spent: gifts, allot: 3, over: Math.max(0, gifts - 3), cost: 7, fb: Math.max(0, gifts - 3) * 7 });
  const iv = { rage: AUSPICES[s.f.auspice]?.rage, gnosis: BREEDS[s.f.breed]?.gnosis, willpower: TRIBES[s.f.tribe]?.will };
  [['rage', 'Rage', 1], ['gnosis', 'Gnosis', 2], ['willpower', 'Willpower', 1]].forEach(([k, lab, c]) => {
    const init = iv[k], spent = num(s.perm[k]);
    const over = init === undefined ? 0 : Math.max(0, spent - init);
    out.rows.push({ g: lab, kind: 'trait', spent, allot: init, over, cost: c, fb: over * c });
  });
  out.free = out.rows.reduce((a, r) => a + r.fb, 0);
  const pv = Object.values(s.cre.attr).slice().sort().join(), ok = pv === '3,5,7';
  if (!ok) out.prio = 'Prioridades de Attributes repetidas: use 7, 5 e 3 uma vez cada.';
  const pa = Object.values(s.cre.abil).slice().sort((a, b) => a - b).join();
  if (pa !== '5,9,13') out.prioA = 'Prioridades de Abilities repetidas: use 13, 9 e 5 uma vez cada.';
  return out;
}
function creationHTML(s) {
  const c = calcCreation(s);
  const st = r => {
    if (r.allot === undefined) return '<span class="note">escolha Breed/Auspice/Tribe</span>';
    if (r.kind === 'trait' || r.kind === 'gift') return r.over ? `<span class="pill low">+${r.over} acima do inicial</span>` : '<span class="pill ok">no inicial</span>';
    if (r.over) return `<span class="pill low">+${r.over} (freebies)</span>`;
    if (r.spent < r.allot) return `<span class="pill bad">faltam ${r.allot - r.spent}</span>`;
    return '<span class="pill ok">completo</span>';
  };
  const prio = r => {
    if (r.kind === 'attr') return select('cre.attr.' + r.g, [7, 5, 3], undefined, true);
    if (r.kind === 'abil') return select('cre.abil.' + r.g, [13, 9, 5], undefined, true);
    return r.allot === undefined ? '—' : r.allot;
  };
  const left = FREEBIE_TOTAL - c.free;
  const bsrc = BREEDS[s.f.breed], asrc = AUSPICES[s.f.auspice], tsrc = TRIBES[s.f.tribe];
  const chips = (src, lab, list) => src ? `<div><b>${lab}</b><div class="chips">${list.map(n => `<button type="button" class="chip" data-act="addgift" data-g="${esc(n)}" data-src="${esc(lab)}">${esc(n)}</button>`).join('')}</div></div>` : `<div class="note">${lab}: escolha na aba Ficha.</div>`;
  return `
  <div class="block">
   <p class="note" style="margin-top:0">Segue o livro: Attributes 7/5/3 (cada um já começa com 1 ponto), Abilities 13/9/5, 5 Backgrounds, 3 Gifts, 15 freebies. Custo em freebies: Attribute 5, Ability 2, Background 1, Gift 7, Rage 1, Gnosis 2, Willpower 1 por ponto. Nenhuma Ability acima de 3 antes dos freebies.</p>
   <div class="scroll"><table><thead><tr><th>Categoria</th><th>Pontos</th><th>Gastos</th><th>Situação</th><th>Freebies</th></tr></thead><tbody>
   ${c.rows.map(r => `<tr><td>${esc(r.g)}</td><td>${prio(r)}</td><td>${r.spent}</td><td>${st(r)}</td><td>${r.fb || '—'}</td></tr>`).join('')}
   <tr class="tot"><td colspan="4">Freebies usados (de ${FREEBIE_TOTAL})</td><td>${c.free} ${left < 0 ? `<span class="pill bad">passou ${-left}</span>` : `<span class="pill ${left === 0 ? 'ok' : 'low'}">sobram ${left}</span>`}</td></tr>
   </tbody></table></div>
   ${c.prio ? `<p><span class="pill bad">${c.prio}</span></p>` : ''}${c.prioA ? `<p><span class="pill bad">${c.prioA}</span></p>` : ''}
   ${c.warn.length ? `<p><span class="pill low">Acima de 3 (precisa de freebies): ${esc(c.warn.join(', '))}</span></p>` : ''}
   <p class="note">Gifts são contados pelas linhas preenchidas. Rage, Gnosis e Willpower comparam com o valor inicial da Breed, Auspice e Tribe escolhidas.</p>
  </div>
  <div class="sec"><h2>Valores iniciais</h2></div>
  <div class="block">
   <p style="margin-top:0">${asrc ? `Auspice <b>${esc(s.f.auspice)}</b>: Rage ${asrc.rage}, Renown ${esc(asrc.rn)}. ` : ''}${bsrc ? `Breed <b>${esc(s.f.breed)}</b>: Gnosis ${bsrc.gnosis}. ` : ''}${tsrc ? `Tribe <b>${esc(s.f.tribe)}</b>: Willpower ${tsrc.will}.` : ''}</p>
   ${tsrc ? `<p class="note">Backgrounds da tribo: ${esc(tsrc.bg)} Desencorajados e restritos têm regra própria na seção de Backgrounds do livro.</p>` : ''}
   <button type="button" class="btn" data-act="apply">${armed === 'apply' ? 'Confirmar: sobrescreve Rage, Gnosis, Willpower, Renown e Rank' : 'Aplicar valores iniciais'}</button>
  </div>
  <div class="sec"><h2>Beginning Gifts</h2></div>
  <div class="block"><p class="note" style="margin-top:0">Escolha um Gift de cada lista. Tocar no nome adiciona na ficha.</p>
   ${chips(bsrc, 'Breed', bsrc ? bsrc.gifts : [])}${chips(asrc, 'Auspice', asrc ? asrc.gifts : [])}${chips(tsrc, 'Tribe', tsrc ? tsrc.gifts : [])}</div>`;
}
function creationTab(s) { return `<div class="sec"><h2>Pontos de criação</h2></div><div id="creation">${creationHTML(s)}</div>`; }

function rollOptions(groups) {
  return Object.values(groups).flat();
}

function rollFieldsHTML(mode) {
  if (mode === 'attributeAbility') {
    return `
      <div class="field">
        <label for="rollAttribute">Atributo</label>
        <select id="rollAttribute">
          ${rollOptions(ATTRS).map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}
        </select>
      </div>

      <div class="field">
        <label for="rollAbility">Habilidade</label>
        <select id="rollAbility">
          ${rollOptions(ABIL).map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}
        </select>
      </div>
    `;
  }

  if (mode === 'attribute') {
    return `
      <div class="field">
        <label for="rollAttribute">Atributo</label>
        <select id="rollAttribute">
          ${rollOptions(ATTRS).map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}
        </select>
      </div>
    `;
  }

  if (mode === 'ability') {
    return `
      <div class="field">
        <label for="rollAbility">Habilidade</label>
        <select id="rollAbility">
          ${rollOptions(ABIL).map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}
        </select>
      </div>
    `;
  }

  return '';
}

function calculateRollPool(s, mode, attribute, ability, modifier = 0) {
  let total = 0;

  if (mode === 'attributeAbility') {
    total = (s.d[key(attribute)] || 0) + (s.d[key(ability)] || 0);
  }

  if (mode === 'attribute') {
    total = s.d[key(attribute)] || 0;
  }

  if (mode === 'ability') {
    total = s.d[key(ability)] || 0;
  }

  return Math.max(0, total + modifier);
}

function updateRollPool() {
  const mode = document.getElementById('rollMode');
  const pool = document.getElementById('rollPool');

  if (!mode || !pool) return;

  const s = cur();
  const attribute = document.getElementById('rollAttribute')?.value;
  const ability = document.getElementById('rollAbility')?.value;

  const modifier=Number(document.getElementById('rollModifier')?.value)||0;

  const total=calculateRollPool(s,mode.value,attribute,ability,modifier);

  pool.textContent = `${total} ${total === 1 ? 'dado' : 'dados'}`;
}

function updateWillpowerAvailability() {
  const rollType = document.getElementById('rollType');
  const willpower = document.getElementById('rollWillpower');

  if (!rollType || !willpower) return;

  const available = rollType.value === 'standard';

  willpower.disabled = !available;

  if (!available) {
    willpower.checked = false;
  }
}

function updateSpecialtyAvailability() {
  const rollType = document.getElementById('rollType');
  const specialty = document.getElementById('rollSpecialty');

  if (!rollType || !specialty) return;

  const available = rollType.value !== 'damage';

  specialty.disabled = !available;

  if (!available) {
    specialty.checked = false;
  }
}

function executeRoll() {
  const s = cur();

  const mode = document.getElementById('rollMode').value;
  const attribute = document.getElementById('rollAttribute')?.value;
  const ability = document.getElementById('rollAbility')?.value;

  const attributeValue = attribute ? (s.d[key(attribute)] || 0) : 0;
  const abilityValue = ability ? (s.d[key(ability)] || 0) : 0;

  const modifier = Number(document.getElementById('rollModifier').value) || 0;
  const difficulty = Number(document.getElementById('rollDifficulty').value);
  const specialty = document.getElementById('rollSpecialty').checked;
  const willpowerSuccess = document.getElementById('rollWillpower').checked;
  const rollType = document.getElementById('rollType').value;

  const params = {
    modifier,
    difficulty,
    specialty,
    willpowerSuccess,
    rollType
  };

  if (mode === 'attributeAbility') {
    return rollAttributeAbility({
      ...params,
      attribute: attributeValue,
      ability: abilityValue
    });
  }

  if (mode === 'attribute') {
    return rollAttribute({
      ...params,
      attribute: attributeValue
    });
  }

  if (mode === 'ability') {
    return rollAbility({
      ...params,
      ability: abilityValue
    });
  }

  throw new Error('Tipo de parada de dados inválido.');
}

function renderRollResult(result) {
  const container = document.getElementById('rollResult');

  if (!container) return;

  const outcomeLabels = {
    success: 'Sucesso',
    failure: 'Falha',
    botch: 'Falha crítica'
  };

  container.innerHTML = `
    <div class="field">
      <h3>Resultados dos dados</h3>
      <div class="row">
        ${result.dice.map(value => `
          <span class="dot">${value}</span>
        `).join('')}
      </div>
    </div>

    <div class="field">
      <p><strong>Dificuldade:</strong> ${result.difficulty}</p>
      <p><strong>Sucessos brutos:</strong> ${result.rawSuccesses}</p>
      <p><strong>Resultados 1:</strong> ${result.ones}</p>
      <p><strong>Sucessos cancelados:</strong> ${result.canceledSuccesses}</p>
      <p><strong>Sucesso automático:</strong> ${result.willpowerSuccesses}</p>
      <p><strong>Sucessos finais:</strong> ${result.finalSuccesses}</p>
      <p><strong>Resultado:</strong> ${outcomeLabels[result.outcome]}</p>
      ${result.description
        ? `<p><strong>Qualidade:</strong> ${result.description}</p>`
        : ''}
    </div>
  `;
}

function updateRollFields() {
  const mode = document.getElementById('rollMode');
  const fields = document.getElementById('rollFields');
  const pool = document.getElementById('rollPool');

  if (!mode || !fields || !pool) return;

  fields.innerHTML = rollFieldsHTML(mode.value);

  const s = cur();
  const attribute = document.getElementById('rollAttribute')?.value;
  const ability = document.getElementById('rollAbility')?.value;

  const modifier=Number(document.getElementById('rollModifier')?.value)||0;

  const total=calculateRollPool(s,mode.value,attribute,ability,modifier);

  pool.textContent = `${total} ${total === 1 ? 'dado' : 'dados'}`;
}

function rollsTab(s) {
  return `
    <div class="section">
      <h2>Rolagens</h2>
      <p>Ferramentas de rolagem do sistema W20.</p>

      <div class="field">
        <label for="rollType">Tipo de rolagem</label>
        <select id="rollType">
          <option value="standard">Teste comum</option>
          <option value="damage">Dano</option>
          <option value="gift_activation">Ativação de Dom</option>
        </select>
      </div>

      <div class="field">
        <label for="rollMode">Tipo de parada de dados</label>
        <select id="rollMode">
          <option value="attributeAbility">Atributo + Habilidade</option>
          <option value="attribute">Somente Atributo</option>
          <option value="ability">Somente Habilidade</option>
        </select>
      </div>

      <div id="rollFields"></div>

      <div class="field">
        <label>Dados na parada</label>
        <strong id="rollPool">0 dados</strong>
      </div>
    </div>

    <div class="field">
      <label for="rollDifficulty">Dificuldade</label>
      <input
        type="number"
        id="rollDifficulty"
        value="6"
        min="2"
        max="10"
      >
    </div>

    <div class="field">
      <label for="rollModifier">Modificador de dados</label>
      <input
        type="number"
        id="rollModifier"
        value="0"
        step="1"
        >
    </div>

    <div class="field">
      <label>
      <input type="checkbox" id="rollSpecialty">
        Aplicar Especialidade
      </label>
    </div>

    <div class="field">
      <label>
        <input type="checkbox" id="rollWillpower">
        Gastar 1 ponto de Força de Vontade (+1 sucesso automático)
      </label>
    </div>

    <div class="field">
      <button type="button" id="rollButton">
        Rolar dados
      </button>
    </div>

    <div id="rollResult"></div>

  `;
}

/* ============ Cabeçalho, render, eventos ============ */
function rosterHTML() {
  const s = cur();
  return `${`<select id="rosterSel" aria-label="Ficha ativa">${store.sheets.map(x => `<option value="${x.id}"${x.id === s.id ? ' selected' : ''}>${esc(x.f.name || 'Sem nome')}</option>`).join('')}</select>`}
  <button type="button" class="btn" data-act="new">Nova</button>
  <button type="button" class="btn" data-act="dup">Duplicar</button>
  <button type="button" class="btn warn" data-act="delsheet">${armed === 'delsheet' ? 'Confirmar exclusão' : 'Excluir'}</button>
  <button type="button" class="btn" data-act="backup">Backup</button>`;
}
const TABS = [
  ['ficha', 'Ficha'],
  ['formas', 'Formas e combate'],
  ['criacao', 'Criação'],
  ['rolagens', 'Rolagens']
];

function render() {
  const s = cur();

  document.getElementById('roster').innerHTML = rosterHTML();

  document.getElementById('tabs').innerHTML = TABS.map(([k, l]) =>
    `<button type="button" role="tab" class="tab" aria-selected="${tab === k}" data-act="tab" data-tab="${k}">${l}</button>`
  ).join('');

  document.getElementById('app').innerHTML = `
    <section class="panel${tab === 'ficha' ? ' on' : ''}">${sheetTab(s)}</section>
    <section class="panel${tab === 'formas' ? ' on' : ''}">${formsTab(s)}</section>
    <section class="panel${tab === 'criacao' ? ' on' : ''}">${creationTab(s)}</section>
    <section class="panel${tab === 'rolagens' ? ' on' : ''}">${rollsTab(s)}</section>
  `;

  if (tab === 'rolagens') updateRollFields();

  document.title = (s.f.name ? s.f.name + ' · ' : '') + 'Ficha de Lobisomem W20';
}

function refresh(srcEl) {
  const s = cur();
  const f = document.getElementById('forms'); if (f && !(srcEl && f.contains(srcEl))) f.innerHTML = formsHTML(s);
  const c = document.getElementById('creation'); if (c && !(srcEl && c.contains(srcEl))) c.innerHTML = creationHTML(s);
  const xf = document.getElementById('xpfree'); if (xf) xf.textContent = num(s.xp.total) - num(s.xp.spent);
  const sel = document.getElementById('rosterSel'); if (sel) { const o = sel.querySelector(`option[value="${s.id}"]`); if (o) o.textContent = s.f.name || 'Sem nome'; }
  document.title = (s.f.name ? s.f.name + ' · ' : '') + 'Ficha de Lobisomem W20';
}
function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
function arm(k) {
  if (armed === k) { armed = null; clearTimeout(armTimer); return true; }
  armed = k; clearTimeout(armTimer); armTimer = setTimeout(() => { armed = null; render(); }, 3500); render(); return false;
}
function setTab(t) { tab = t; try { history.replaceState(null, '', '#' + t); } catch (e) { } render(); window.scrollTo(0, 0); }

document.addEventListener('input', e => {
  const t = e.target, p = t.dataset && t.dataset.p; if (!p) return;
  const s = cur(); let v = t.value; if (t.dataset.num) v = t.value === '' ? '' : Number(v);
  setP(s, p, v); save();
  if (/^(f\.(breed|auspice|tribe)|cre\.)/.test(p)) render(); else refresh(t);
});

document.addEventListener('change', e => {
  const t = e.target;

  if (t.id === 'rollMode') {
    updateRollFields();
    return;
  }

  if (
    t.id === 'rollAttribute' ||
    t.id === 'rollAbility' ||
    t.id === 'rollModifier'
  ) {
    updateRollPool();
    return;
  }

  if (t.id === 'rollSpecialty') {
    return;
  }

  if (t.id === 'rollType') {
    updateWillpowerAvailability();
    updateSpecialtyAvailability();
    return;
  }

  if (t.id === 'rosterSel') {
    store.cur = t.value;
    persist();
    render();
    return;
  }

  if (t.dataset && t.dataset.p && t.tagName === 'SELECT') {
    /* já tratado por 'input' */
  }
});

document.addEventListener('click', e => {
  if (e.target.id === 'rollButton') {
    try {
      const result = executeRoll();
      renderRollResult(result);
      console.log('Resultado da rolagem:', result);
    } catch (error) {
      alert(error.message);
    }
  }
});

document.addEventListener('click', e => {
  const s = cur();
  const dot = e.target.closest('[data-dot]');
  if (dot) {
    const p = dot.dataset.dot, v = +dot.dataset.v, min = +dot.dataset.min; const old = num(getP(s, p));
    let nv = (old === v && v > min) ? v - 1 : v; if (nv < min) nv = min;
    setP(s, p, nv);
    const m = p.match(/^perm\.(rage|gnosis|willpower)$/);
    if (m) { const k = m[1]; if (num(s.temp[k]) === old || num(s.temp[k]) > nv) s.temp[k] = nv; }
    save(); render(); return;
  }
  const sq = e.target.closest('[data-sq]');
  if (sq) {
    const p = sq.dataset.sq, v = +sq.dataset.v, old = num(getP(s, p)); let nv = old === v ? v - 1 : v;
    if (sq.dataset.lim) { nv = Math.min(nv, num(getP(s, sq.dataset.lim))); }
    setP(s, p, Math.max(0, nv)); save(); render(); return;
  }
  const hb = e.target.closest('[data-h]');
  if (hb) { const i = +hb.dataset.h; s.health[i] = (s.health[i] + 1) % 4; save(); render(); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'tab') return setTab(b.dataset.tab);
  if (a === 'add') { const L = b.dataset.list; const mk = { backgrounds: () => ({ name: '', v: 0 }), gifts: () => ({ name: '', lvl: 1, note: '' }), traits: () => ({ name: '', v: 0 }), fetishes: () => ({ name: '', lvl: '', gnosis: '', power: '' }), rites: () => ({ name: '', lvl: 1 }), weapons: () => ({ name: '', roll: '', diff: '', dmg: '', range: '', rate: '', clip: '' }) }[L]; s.lists[L].push(mk()); save(); render(); return; }
  if (a === 'del') { s.lists[b.dataset.list].splice(+b.dataset.i, 1); save(); render(); return; }
  if (a === 'heal') { s.health = [0, 0, 0, 0, 0, 0, 0]; save(); render(); return; }
  if (a === 'new') { const n = newSheet(); store.sheets.push(n); store.cur = n.id; persist(); render(); toast('Nova ficha criada'); return; }
  if (a === 'dup') { const n = JSON.parse(JSON.stringify(s)); n.id = uid(); n.f.name = (s.f.name || 'Sem nome') + ' (cópia)'; store.sheets.push(n); store.cur = n.id; persist(); render(); toast('Ficha duplicada'); return; }
  if (a === 'delsheet') {
    if (!arm('delsheet')) return;
    store.sheets = store.sheets.filter(x => x.id !== s.id); if (!store.sheets.length) store.sheets.push(newSheet());
    store.cur = store.sheets[0].id; persist(); render(); toast('Ficha excluída'); return;
  }
  if (a === 'apply') {
    if (!arm('apply')) return;
    const au = AUSPICES[s.f.auspice], br = BREEDS[s.f.breed], tr = TRIBES[s.f.tribe];
    if (au) { s.perm.rage = s.temp.rage = au.rage; if (au.ren) { ['glory', 'honor', 'wisdom'].forEach(k => { s.perm[k] = au.ren[k] || 0; }); } }
    if (br) s.perm.gnosis = s.temp.gnosis = br.gnosis;
    if (tr) s.perm.willpower = s.temp.willpower = tr.will;
    s.rank = 1; save(); render(); toast('Valores iniciais aplicados'); return;
  }
  if (a === 'addgift') {
    const name = b.dataset.g; if (s.lists.gifts.some(r => r.name === name)) { toast('Esse Gift já está na ficha'); return; }
    let r = s.lists.gifts.find(x => !x.name.trim()); if (!r) { r = { name: '', lvl: 1, note: '' }; s.lists.gifts.push(r); }
    r.name = name; r.lvl = 1; r.note = b.dataset.src; save(); render(); toast(name + ' adicionado'); return;
  }
  if (a === 'backup') return backup();
});

/* ============ Backup (copiar, baixar, importar) ============ */
function closeModal() { document.getElementById('overlay').classList.remove('on'); }
function backup() {
  const s = cur(); const json = JSON.stringify(s, null, 1);
  const m = document.getElementById('modal');
  m.innerHTML = `<h3>Backup da ficha</h3>
   <p class="note" style="margin-top:0">As fichas ficam salvas neste navegador. Use Baixar backup para guardar um arquivo JSON no computador ou Copiar backup para copiar o conteúdo. Para restaurar, escolha um arquivo ou cole um backup na caixa e importe como nova ficha.</p>
   <textarea id="bk" spellcheck="false">${esc(json)}</textarea>
   <div class="acts">
     <button type="button" class="btn" id="bkDown">Baixar backup</button>
     <button type="button" class="btn" id="bkCopy">Copiar backup</button>
     <button type="button" class="btn" id="bkImp">Importar como nova ficha</button>
     <label class="btn">Escolher arquivo<input type="file" id="bkFile" accept=".json,application/json" hidden></label>
     <button type="button" class="btn" id="bkClose" style="margin-left:auto">Fechar</button>
   </div>`;
  document.getElementById('overlay').classList.add('on');
  const ta = document.getElementById('bk');
  document.getElementById('bkClose').onclick = closeModal;
  document.getElementById('bkCopy').onclick = async () => { ta.select(); try { await navigator.clipboard.writeText(ta.value); toast('Copiado'); } catch (e) { toast('Selecionei o texto: use Ctrl+C'); } };
  document.getElementById('bkDown').onclick = () => {
    const nome = (s.f.name || 'w20').replace(/[^\w-]+/g, '_');
    const blob = new Blob([ta.value], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ficha-' + nome + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Backup baixado');
  };
  const imp = txt => {
    try { const o = normalize(JSON.parse(txt)); if (!o) throw 0; o.id = uid(); store.sheets.push(o); store.cur = o.id; persist(); closeModal(); render(); toast('Ficha importada'); }
    catch (e) { toast('Texto inválido: cole o backup completo'); }
  };
  document.getElementById('bkImp').onclick = () => imp(ta.value);
  document.getElementById('bkFile').onchange = ev => { const f = ev.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => imp(String(r.result)); r.readAsText(f); };
}
document.getElementById('overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ============ Boot ============ */
function start(d) {
  const hash = (location.hash || '').slice(1); if (TABS.some(t => t[0] === hash)) tab = hash;
  store = (d && d.store && Array.isArray(d.store.sheets) && d.store.sheets.length ? d.store : null) || loadLS();
  if (!store) { const n = newSheet(); store = { cur: n.id, sheets: [n] }; }
  render();
}
addEventListener('hashchange', () => { const h = (location.hash || '').slice(1); if (TABS.some(t => t[0] === h) && h !== tab) { tab = h; render(); } });
if (window.claude?.hot?.snapshot) window.claude.hot.snapshot(() => ({ store }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
