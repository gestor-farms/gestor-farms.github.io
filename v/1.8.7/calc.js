const TIPOS = ['Galinha','Morcego','Ovelha','Vaca','Snow Golem','Coelho','Bruxa','Copa','Enderman','Blaze','Iron Golem'];
// Farms de plantação: produção por dia, por nível (1–12). Sem lista de combustível.
const PLANT = {"Abeto": [1800000, 2158200, 2587680, 3102480, 3719880, 3801960, 4047480, 4488120, 5184000, 6236640, 7814880, 10199880], "Carvalho": [2070000, 2481840, 2975760, 3567960, 4277880, 4372200, 4654440, 5161320, 5961600, 7172280, 8987040, 11729880], "Betula": [2376000, 2848680, 3415680, 4095360, 4910400, 5018760, 5342760, 5924160, 6842880, 8232480, 10315800, 13464000], "Selva": [2718000, 3258720, 3907440, 4684680, 5617080, 5740920, 6111720, 6777000, 7827840, 9417240, 11800440, 15401880], "Acacia": [3114000, 3733560, 4476600, 5367240, 6435360, 6577560, 7002000, 7764480, 8968320, 10789560, 13519800, 17645760], "Carvalho Escuro": [3582000, 4294800, 5149440, 6174000, 7402680, 7565760, 8054640, 8931240, 10316160, 12411000, 15551640, 20297880], "Cogumelo Marrom": [4104000, 4920840, 5900040, 7073640, 8481240, 8668440, 9228240, 10233000, 11819520, 14219640, 17817840, 23255640], "Cogumelo Vermelho": [4716000, 5654520, 6779880, 8128440, 9745920, 9961200, 10604520, 11759040, 13582080, 16340040, 20475000, 26723520], "Prismarinho": [5400000, 6474600, 7763040, 9307440, 11159640, 11405880, 12142440, 13464360, 15552000, 18709920, 23444640, 30599640]};
// Farms de cacto e cana: sem níveis; [por dia, por dia com Booster 100%]. Sem lista de combustível.
const CACTUS = {"Cacto meia plot": [1307041.2, 2614080], "Cacto 1 plot": [2441160, 4852320], "Cacto 4 plot": [5167800, 10414560], "Cana meia plot": [2087280, 3935760], "Cana 1 plot": [2729880, 5435760], "Cana 4 plot": [5628600, 10936800]};
// Catálogo de farms (editável no Modo Deus). Sem configuração, usa estes valores de origem.
const DEF_GROUPS = [{ id: 'mob', key: 'grpMob' }, { id: 'plant', key: 'grpPlant' }, { id: 'cactus', key: 'grpCactus' }];
const DEF_TYPES = [
  ...TIPOS.map((id) => ({ id, grp: 'mob', fuel: true, levels: true, color: true, boost: 'double' })),
  ...Object.keys(PLANT).map((id) => ({ id, grp: 'plant', fuel: false, levels: true, color: true, boost: 'double' })),
  ...Object.keys(CACTUS).map((id) => ({ id, grp: 'cactus', fuel: false, levels: false, color: false, boost: 'custom' }))
];
const TYPES = {};
const GROUPS = []; // [rótulo ou chave i18n, [tipos]]
let GROUP_DEFS = DEF_GROUPS;
function setCatalog(groups, types) {
  groups = Array.isArray(groups) && groups.length ? groups : DEF_GROUPS;
  types = Array.isArray(types) && types.length ? types : DEF_TYPES;
  GROUP_DEFS = groups;
  Object.keys(TYPES).forEach((k) => delete TYPES[k]);
  types.forEach((ty) => { TYPES[ty.id] = ty; });
  GROUPS.length = 0;
  groups.forEach((g) => GROUPS.push([g.label || g.key || g.id, types.filter((ty) => ty.grp === g.id).map((ty) => ty.id)]));
}
setCatalog();
const noFuelList = (tipo) => !!TYPES[tipo] && !TYPES[tipo].fuel; // sem lista de combustível: «Precisa comb.?» fica em Sim
const MAXLV = 15;
// Nº de níveis do tipo (0 = sem níveis). Aceita número (1–15) ou, por compatibilidade, true = 12.
const lvCount = (tipo) => { const l = TYPES[tipo] && TYPES[tipo].levels; if (typeof l === 'number') return Math.max(0, Math.min(MAXLV, Math.round(l))); return l ? 12 : 0; };
const noLevels = (tipo) => !!TYPES[tipo] && lvCount(tipo) === 0;
const maxLv = (tipo) => Math.max(1, lvCount(tipo));
const noColor = (tipo) => !!TYPES[tipo] && !TYPES[tipo].color; // a cor fica travada em «Sem cor»
const customBoost = (tipo) => !!TYPES[tipo] && TYPES[tipo].boost === 'custom'; // valor próprio com Booster 100%
const DEF_COLOURS = [{ id: 'Azul', hex: '#5AA2FF' }, { id: 'Rosa', hex: '#F58AC0' }, { id: 'Laranja', hex: '#FFA04D' }, { id: 'Roxa', hex: '#B497FF' }];
const CORES = [];
const COR_HEX = { 'Sem cor': '#7D8697' };
function setColours(list) {
  list = Array.isArray(list) && list.length ? list : DEF_COLOURS;
  CORES.length = 0; list.forEach((x) => { CORES.push(x.id); COR_HEX[x.id] = x.hex; });
}
setColours();
const SEM_COR = 'Sem cor';

const fmt = (n) => new Intl.NumberFormat(locale(), { useGrouping: 'always', maximumFractionDigits: 0 }).format(Math.round(n || 0));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// tables: Map "tipo|nivel" -> { geracao, combustivel_hora }
// Valores por defeito (usados enquanto a base de dados não tiver a linha): [geracao, combustivel_hora]. No cacto/cana, combustivel_hora guarda o valor "por dia com Booster 100%".
const defaultRow = (tipo, nivel) => {
  if (PLANT[tipo]) return { geracao: PLANT[tipo][(Number(nivel) || 1) - 1] || 0, combustivel_hora: 0 };
  if (CACTUS[tipo]) return { geracao: CACTUS[tipo][0], combustivel_hora: CACTUS[tipo][1] };
  return { geracao: 0, combustivel_hora: 0 };
};
const rowOf = (tables, tipo, nivel) => tables.get(tipo + '|' + nivel) || defaultRow(tipo, nivel);

function calcFarm(f, tables) {
  const stacks = Number(f.stacks) || 0;
  const row = rowOf(tables, f.tipo, noLevels(f.tipo) ? 1 : f.nivel);
  const gen = Number(row.geracao) || 0, ch = Number(row.combustivel_hora) || 0;
  const genB = customBoost(f.tipo) ? ch : null, fuelH = noFuelList(f.tipo) ? 0 : ch;
  const needs = noFuelList(f.tipo) ? true : f.precisa_comb !== false, supplied = f.abastecida !== false;
  if (needs && !supplied) return { gross: 0, fuel: 0, net: 0 }; // sem combustível: não gera nem gasta
  const gross = gen * stacks;
  const fuel = needs ? fuelH * 24 * stacks : 0;
  const net = f.boost ? (genB != null ? genB : gen * 2) * stacks - fuel : gross - fuel;
  return { gross, fuel, net };
}
