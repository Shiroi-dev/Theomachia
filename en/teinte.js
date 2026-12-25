// Un sens, une couleur : hordes en orange, temps en bleu, or en jaune, âmes en vert, et chaque nom à la couleur de son camp.
let tnK = '', tnR = null, tnC = {}; const tnE = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function tnMake() {
  const C = {}, on = G && G.cities && !G.demo; for (const h in HEROES) C[HEROES[h].n] = 'k-he'; for (const g in GODS) { C[GODS[g].name] = 'col:' + GODS[g].col; C[GODS[g].heroName] = 'k-he'; C[GODS[g].bossName] = 'k-en'; } for (const d in DEITY) C[DEITY[d].n] = 'col:' + DEITY[d].col;
  if (on) for (const c of G.cities) if (c.name) C[c.name] = c.o === 0 ? 'k-mi' : c.o === 1 ? 'k-en' : 'k-li'; tnC = C; const N = Object.keys(C).filter(n => n && n.length > 2).sort((a, b) => b.length - a.length).map(tnE).join('|');
  tnR = new RegExp('(^|[^\\p{L}\\d])(?:((?:[Hh]orde|[Vv]ague|[Ww]ave)s? )(\\d+(?:/\\d+)?)|(\\d+ min(?:utes?)?(?: \\d\\d)?(?!\\p{L})|\\d+ s(?:econdes?|econds?)?(?!\\p{L}))|([+−-]?\\d+ (?:pièces? d\'or|or|gold)(?!\\p{L}))|([+−-]?\\d+ (?:âmes?|ongles|prières|savoirs|serments|larmes|souls?|nails|prayers|lore|vows|tears)(?!\\p{L}))|([+−-]?\\d+ (?:soldats?|soldiers?|hoplites?|convives?|guerriers?|warriors?)(?!\\p{L}))|([+−-]\\d+(?:[.,]\\d+)?[ \\u00a0]?%?)|(' + N + ')(?!\\p{L}))', 'gu');
}
// « 1 ville », jamais « 1 villes »
const tnU = /(^|[^\d.,\/])1 (serment|faveur|place|convive|soldat|point|ongle|guerrier|mort|récit|carte|monstre|combattant|survivant|emplacement|peuple|seconde|horde|repaire|ville|socle|secret|obstacle|chapitre|terrain|soldier|warrior|cit(?=ies)|town|place|slot|horde|second|guest|card|people|monster|point|survivor|fighter|lair|oath|favou?r)(s|ies)(?!\p{L})( libres| possibles)?/gu;
// une seule ressource par dieu : « 60 or » devient 60 âmes, 60 prières, 60 savoirs…
const rN = () => resO().n, oR = t => G && G.cities && !G.demo && t ? String(t).replace(/(\d)[ \u00a0](?:or|gold)(?!\p{L})/gu, (m, d) => d + ' ' + rN()) : t;
const teinteT = t0 => oR(t0).replace(tnU, (m, p, w, s, a) => p + '1 ' + w + (s === 'ies' ? 'y' : '') + (a ? a.slice(0, -1) : '')).replace(tnR, (m, p, h, hn, tp, go, sl, sd, sg, nm) => p + (hn ? `${h}<var class="kk k-hd">${hn}</var>` : tp ? `<var class="kk k-tp">${tp}</var>` : go ? `<var class="kk k-go">${go}</var>` : sl ? `<var class="kk k-sl">${sl}</var>` : sd ? `<var class="kk k-sd">${sd}</var>` : sg ? `<var class="kk ${sg[0] === '+' ? 'k-pl' : 'k-mo'}">${sg}</var>` : tnC[nm].startsWith('col:') ? `<var class="kk" style="color:${tnC[nm].slice(4)}">${nm}</var>` : `<var class="kk ${tnC[nm]}">${nm}</var>`)).replace(/ (?=[%?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0'); // jamais un signe tout seul à la ligne
// ne touche qu'au texte, jamais aux balises ; les titres, les prix et ce qui est déjà coloré restent comme ils sont
function teinte(h) {
  if (!h) return h; const k = G && G.cities && !G.demo ? G.sid + G.cities.map(c => c.o + c.name).join() : ''; if (!tnR || k !== tnK) { tnK = k; tnMake(); } let no = 0; const pile = [];
  return String(h).replace(/(<\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g, (m, o, tag, at, t) => { if (t !== undefined) return no ? oR(t) : teinteT(t); if (/^(img|br|input|path|use)$/i.test(tag) || at.endsWith('/')) return m; if (o === '<') { const s = /^(h2|h3|em|button)$/i.test(tag) && !/class="(it|jl|obj|pl)/.test(at) || /style="color|class="(k-|kk|fr |fi|tabs|vlq|chp)/.test(at) ? 1 : 0; pile.push(s); no += s; } else no -= pile.pop() || 0; return m; });
}
