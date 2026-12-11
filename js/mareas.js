/* TPTV · Mareas por predicción armónica.
   Constantes ajustadas por mínimos cuadrados a las tablas de tablademareas.com (pleamares y bajamares de dic-2025 a
   ene-2027, 11 puntos de la costa). Comprobado con meses que no entraron en el ajuste (2024, 2025, dic-2026 y ene-2027):
   horas con ~1-2 min de error medio (máx. 5) y alturas iguales a las de la tabla en más del 90 % de los casos.
   Alturas sobre el nivel medio del mar, como en esa web. Coeficiente: el mismo para toda la costa, desde la Luna y el Sol. */
(function () {
  'use strict';
  // Componentes: velocidad (grados/hora) y tipo de corrección nodal
  const C = [
    [28.9841042, 'm2'], [30, 's'], [28.4397295, 'm2'], [30.0821373, 'k2'], [15.0410686, 'k1'], [13.9430356, 'o1'],
    [14.9589314, 's'], [13.3986609, 'o1'], [27.8953548, 'm2'], [27.9682084, 'm2'], [28.5125831, 'm2'], [29.5284789, 'm2'],
    [29.9589333, 's'], [29.4556253, 'm2'], [57.9682084, 'm4'], [58.9841042, 'ms4'], [57.4238337, 'm4'], [86.9523127, 'm6'],
    [44.0251729, 'mk3'], [43.4761563, 'm3'], [87.9682084, 'm4'], [15.5854433, 'j1'], [16.1391017, 's'], [0.0410686, 's'],
    [0.0821373, 's'], [1.0158958, 'msf'], [0.5443747, 'mm'],
  ];
  const W = C.map(([v]) => v * Math.PI / 180); // rad/hora
  const T0 = Date.UTC(2026, 0, 1);
  // Nivel medio y pares (coseno, seno) de cada componente, en décimas de milímetro
  const RAW = {
    'los-canos-de-meca': '-5,7835,-2533,778,2756,1486,-838,-428,-602,217,165,-259,-207,58,75,-128,2,215,-190,-105,-208,-83,-323,-270,37,51,152,0,-10,129,47,7,39,19,-7,-16,4,-2,2,-2,1,-5,-3,-17,32,2,-11,-3,5,11,5,9,0,5,-9',
    barbate: '0,7210,-2440,751,2499,1347,-780,-400,-542,204,155,-224,-188,56,73,-121,6,193,-180,-98,-187,-86,-292,-250,36,58,132,-8,-9,130,52,2,40,21,-5,-21,19,1,-1,0,2,-6,2,-23,21,-4,6,-9,7,4,11,-11,9,-16,-18',
    'zahara-de-los-atunes': '12,6609,-2114,646,2324,1257,-697,-359,-507,192,138,-198,-181,56,65,-108,6,181,-164,-89,-171,-72,-268,-228,25,46,124,-8,-14,99,28,10,30,14,-8,-11,5,4,0,-3,-2,-5,-3,-14,25,-2,-8,3,12,-12,6,2,0,-19,12',
    'punta-paloma': '0,5726,-1720,503,2021,1068,-555,-289,-442,17,306,-29,-105,-18,94,-90,21,157,-131,-75,-132,-58,-216,-194,12,34,94,-9,-8,140,12,21,44,21,-16,-6,8,2,0,-2,1,-5,6,-26,22,-3,4,19,-5,-13,11,2,-13,-39,-33',
    valdevaqueros: '-16,5587,-1617,464,1993,1032,-527,-280,-426,19,304,-21,-101,0,73,-87,28,144,-125,-85,-155,-51,-210,-180,14,35,90,-5,-6,131,16,18,38,18,-12,-15,11,2,3,-4,-1,-9,-3,-26,24,5,6,0,0,-8,17,-13,35,-19,-21',
    tarifa: '2,5042,-1363,365,1761,943,-452,-231,-392,17,260,-38,-98,-16,88,-73,3,153,-111,-66,-107,-40,-194,-169,2,31,86,-1,-8,115,8,20,37,16,-14,-7,10,2,5,0,-4,-1,5,-19,11,-17,1,14,-8,-1,-8,-8,-6,-2,-5',
    algeciras: '7,4501,-1194,337,1569,827,-391,-205,-343,2,239,-22,-74,-26,63,-50,21,129,-97,-54,-108,-42,-179,-153,-2,28,73,-7,0,144,90,-15,45,26,3,-13,22,-3,-3,2,-1,-9,3,-27,27,14,1,7,4,-13,3,-21,-11,-35,-36',
    'la-linea-de-la-concepcion': '5,3950,-1116,316,1418,755,-376,-195,-315,13,202,-33,-71,-4,68,-63,11,119,-101,-56,-75,-35,-163,-139,16,22,68,5,-5,179,172,-50,55,39,20,7,15,-6,4,0,-3,-10,7,-21,9,3,0,4,5,-15,-9,-60,1,-4,-64',
    'la-alcaidesa': '10,3814,-1142,327,1336,707,-355,-184,-286,8,183,-18,-72,-10,56,-44,16,108,-93,-63,-97,-39,-147,-116,6,25,60,1,1,146,117,-32,44,31,13,-7,33,0,0,0,-5,-14,5,-23,14,4,-3,-7,-3,8,6,-34,8,8,-41',
    sotogrande: '34,3652,-1101,317,1266,672,-337,-173,-277,18,193,-28,-63,-7,57,-44,11,106,-78,-51,-90,-35,-139,-116,0,28,60,0,-2,125,72,-13,40,25,2,-8,27,-3,1,1,0,-10,5,-16,23,3,6,9,-6,-17,-8,-29,20,0,-26',
    'la-duquesa': '45,3427,-1024,292,1202,616,-327,-178,-257,6,183,-20,-65,-10,41,-48,5,84,-81,-43,-82,-29,-127,-124,13,24,56,-7,-12,95,27,4,29,15,-4,-15,8,0,2,3,2,-2,-2,-16,10,-1,1,2,3,-7,8,-5,10,3,-22',
  };
  const INFO = {
    'los-canos-de-meca': ['Caños de Meca', 36.187, -6.03], barbate: ['Barbate', 36.18, -5.92],
    'zahara-de-los-atunes': ['Zahara de los Atunes', 36.135, -5.85], 'punta-paloma': ['Punta Paloma', 36.06, -5.72],
    valdevaqueros: ['Valdevaqueros', 36.07, -5.69], tarifa: ['Tarifa', 36.01, -5.6], algeciras: ['Algeciras', 36.13, -5.44],
    'la-linea-de-la-concepcion': ['La Línea', 36.16, -5.35], 'la-alcaidesa': ['Alcaidesa', 36.24, -5.3],
    sotogrande: ['Sotogrande', 36.28, -5.27], 'la-duquesa': ['La Duquesa', 36.35, -5.23],
  };
  const P = {};
  for (const id in RAW) {
    const v = RAW[id].split(',').map((x) => +x / 1e4);
    P[id] = { id, n: INFO[id][0], lat: INFO[id][1], lon: INFO[id][2], z: v[0], c: v.slice(1), url: 'https://tablademareas.com/es/cadiz/' + id };
  }
  // Cada pesquero, con el punto de la tabla que tiene al lado
  const SPOT = {};
  const asg = (port, ids) => ids.split(' ').forEach((s) => { SPOT[s] = port; });
  asg('los-canos-de-meca', 'faro-trafalgar canos-de-meca');
  asg('barbate', 'hierbabuena espigon-barbate playa-carmen-barbate rio-barbate');
  asg('zahara-de-los-atunes', 'playa-zahara-barbate rio-cachon-zahara atlanterra bunker-zahara los-alemanes');
  asg('punta-paloma', 'punta-paloma');
  asg('valdevaqueros', 'valdevaqueros punta-la-pena lances-rio-jara');
  asg('tarifa', 'lances-sur isla-tarifa guadalmesi');
  asg('algeciras', 'pelayo-cala-arenas faro-punta-carnero ballenera-getares playa-getares rinconcillo desembocadura-palmones playa-palmones desembocadura-guadarranque');
  asg('la-linea-de-la-concepcion', 'espigon-la-linea poniente-la-linea santa-barbara levante-la-linea atunara-el-burgo');
  asg('la-alcaidesa', 'alcaidesa punta-carbonera guadalquiton');
  asg('sotogrande', 'sotogrande-espigones desembocadura-guadiaro torreguadiaro punta-chullera');
  asg('la-duquesa', 'castillo-duquesa puerto-duquesa sabinillas');

  // Corrección nodal (ciclo de 18,6 años): factor y fase de cada tipo; cambia muy despacio, se guarda por día
  let nk = null, nv = null;
  function nodal(ms) {
    const day = Math.floor(ms / 864e5);
    if (day === nk) return nv;
    const d = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, N = (125.0445 - 0.0529539 * d) * Math.PI / 180, r = Math.PI / 180;
    const c = Math.cos, s = Math.sin;
    const fM2 = 1.0004 - 0.0373 * c(N) + 0.0002 * c(2 * N), uM2 = -2.14 * s(N) * r;
    const fK1 = 1.006 + 0.115 * c(N) - 0.0088 * c(2 * N) + 0.0006 * c(3 * N), uK1 = (-8.86 * s(N) + 0.68 * s(2 * N) - 0.07 * s(3 * N)) * r;
    const fO1 = 1.0089 + 0.1871 * c(N) - 0.0147 * c(2 * N) + 0.0014 * c(3 * N), uO1 = (10.8 * s(N) - 1.34 * s(2 * N) + 0.19 * s(3 * N)) * r;
    const fK2 = 1.0241 + 0.2863 * c(N) + 0.0083 * c(2 * N) - 0.0015 * c(3 * N), uK2 = (-17.74 * s(N) + 0.68 * s(2 * N) - 0.04 * s(3 * N)) * r;
    const fJ1 = 1.0129 + 0.1676 * c(N) - 0.017 * c(2 * N) + 0.0016 * c(3 * N), uJ1 = (-12.94 * s(N) + 1.34 * s(2 * N) - 0.19 * s(3 * N)) * r;
    const t = {
      m2: [fM2, uM2], s: [1, 0], k1: [fK1, uK1], o1: [fO1, uO1], k2: [fK2, uK2], j1: [fJ1, uJ1], mm: [1 - 0.13 * c(N), 0],
      msf: [fM2, -uM2], m4: [fM2 * fM2, 2 * uM2], ms4: [fM2, uM2], m6: [fM2 ** 3, 3 * uM2], mk3: [fM2 * fK1, uM2 + uK1], m3: [fM2 ** 1.5, 1.5 * uM2],
    };
    nk = day; nv = C.map(([, ty]) => t[ty]);
    return nv;
  }
  function sum(p, ms, der) {
    const th = (ms - T0) / 3600e3, nd = nodal(ms), c = p.c;
    let s = der ? 0 : p.z;
    for (let k = 0; k < W.length; k++) {
      const [f, u] = nd[k], a = W[k] * th + u, A = c[2 * k], B = c[2 * k + 1];
      s += der ? f * W[k] * (B * Math.cos(a) - A * Math.sin(a)) : f * (A * Math.cos(a) + B * Math.sin(a));
    }
    return s;
  }
  const level = (p, ms) => sum(p, +ms, false); // metros sobre el nivel medio
  const rate = (p, ms) => sum(p, +ms, true); // metros por hora
  // Pleamares y bajamares entre a y b (ms): donde la pendiente cambia de signo, afinado por bisección
  function extremes(p, a, b) {
    const out = [], st = 600e3;
    let t0 = +a, d0 = rate(p, t0);
    for (let t = t0 + st; t <= b; t += st) {
      const d1 = rate(p, t);
      if ((d0 > 0 && d1 <= 0) || (d0 < 0 && d1 >= 0)) {
        let lo = t - st, hi = t, dl = d0;
        for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2, dm = rate(p, m); if (dl > 0 === dm > 0) { lo = m; dl = dm; } else hi = m; }
        const tm = Math.round((lo + hi) / 2 / 60000) * 60000;
        out.push({ type: d0 > 0 ? 'hi' : 'lo', t: new Date(tm), h: level(p, tm) });
      }
      d0 = d1;
    }
    return out;
  }
  // Coeficiente de marea (20-120): envolvente semidiurna de Luna y Sol (ajustada a la misma web)
  function coef(ms) {
    const r = Math.PI / 180, d = (+ms + 3600e3) / 864e5 - 10957.5, e = r * 23.4397;
    const L = r * (218.316 + 13.176396 * d), M = r * (134.963 + 13.064993 * d), F = r * (93.272 + 13.22935 * d), D = r * (297.85 + 12.190749 * d), Ms = r * (357.5291 + 0.98560028 * d);
    const sn = Math.sin, cs = Math.cos;
    const lm = L + r * (6.289 * sn(M) + 1.274 * sn(2 * D - M) + 0.658 * sn(2 * D) - 0.186 * sn(Ms) - 0.059 * sn(2 * D - 2 * M) - 0.057 * sn(2 * D - M - Ms) + 0.053 * sn(2 * D + M) + 0.046 * sn(2 * D - Ms) + 0.041 * sn(M - Ms) - 0.035 * sn(D) - 0.031 * sn(M + Ms));
    const bm = r * (5.128 * sn(F) + 0.281 * sn(M + F) + 0.278 * sn(M - F) + 0.173 * sn(2 * D - F));
    const dm = 385001 - 20905 * cs(M) - 3699 * cs(2 * D - M) - 2956 * cs(2 * D) - 570 * cs(2 * M) + 246 * cs(2 * M - 2 * D) - 205 * cs(Ms - 2 * D) - 171 * cs(M + 2 * D) - 152 * cs(M + Ms - 2 * D);
    const ram = Math.atan2(sn(lm) * cs(e) - Math.tan(bm) * sn(e), cs(lm)), dem = Math.asin(sn(bm) * cs(e) + cs(bm) * sn(e) * sn(lm));
    const ls = Ms + r * (1.9148 * sn(Ms) + 0.02 * sn(2 * Ms) + 0.0003 * sn(3 * Ms)) + r * 102.9372 + Math.PI;
    const ras = Math.atan2(sn(ls) * cs(e), cs(ls)), des = Math.asin(sn(e) * sn(ls)), ds = 1 - 0.0167 * cs(Ms);
    const Am = cs(dem) ** 2 * (385001 / dm) ** 3, As = cs(des) ** 2 / ds ** 3, k = 0.335;
    return Math.round(73.203 * Math.sqrt(Am * Am + k * k * As * As + 2 * k * Am * As * cs(2 * (ram - ras))) + 0.081);
  }
  const coefName = (c) => (c >= 90 ? 'muy alto' : c >= 70 ? 'alto' : c >= 50 ? 'medio' : 'bajo');
  // Vivas / medias / muertas según el coeficiente (para las tarjetas que ya lo usaban por la fase lunar)
  const kind = (c) => (c >= 70 ? 'vivas' : c < 50 ? 'muertas' : 'medias');
  function portFor(sp) {
    if (!sp) return null;
    if (SPOT[sp.id]) return P[SPOT[sp.id]];
    if (sp.lat == null) return null;
    let best = null, bd = Infinity; // marcas propias: el punto más cercano, si está en esta costa
    for (const id in P) { const q = P[id], dd = Math.hypot(q.lat - sp.lat, (q.lon - sp.lon) * 0.81); if (dd < bd) { bd = dd; best = q; } }
    return bd < 0.25 ? best : null;
  }
  window.Mareas = { ports: P, portFor, level, rate, extremes, coef, coefName, kind };
})();
