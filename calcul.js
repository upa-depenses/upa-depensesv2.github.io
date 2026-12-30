// Règles et formules reprises du formulaire Excel (feuille « Modèle »).
const TAUX = { km: 0.67, covoitCond: 0.05, covoitPass: 0.20, famille: 35 };
const LISTES = {
  reunions: ['CA','CA en région','CE','AGA provinciale',"Congrès de l'UPA",'CMMVG','CMMBA','CMMBR','CMMVE','CMMVL','CNVG','CNBA','CNBR','CNVE','CNVL','CCPVG','CCPBA','CCPBR','CCPVE','CCP - tous les secteurs','Autres: spécifiez ci-dessous'],
  perdiem: [['Présentiel', 274.2], ['Virtuel, moins de 3 h', 137.1], ['Virtuel, 3 h et plus', 274.2], ['Forfait, aller-retour de plus de 800 km', 250]],
  transport: ['Auto de location','Taxi','Avion','Train','Transport en commun (autobus)','Traversier'],
  heberg: ['Hôtel','Famille'],
  repas: { 'Déjeuner': 20, 'Dîner': 30, 'Souper': 45 },
  autres: ['Péage','Stationnement','Essence']
};
const LIGNES = [0, 1, 3]; // les trois lignes utilisables d'un bloc de réunion
const num = v => { const n = parseFloat(String(v ?? '').replace(/[\s\u00a0$]/g, '').replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
const rond = x => Math.round(+(x * 100).toFixed(7)) / 100;
const dateSerie = d => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5) + 25569;

/** Retourne { saisie, calc } : cellule -> valeur, plus un résumé par réunion. */
function calculer(c) {
  const S = {}, F = {}, reunions = [];
  const put = (k, v) => { if (v !== '' && v != null && v !== 0) S[k] = v; };
  put('B3', (c.name || '').trim()); put('A60', (c.com || '').trim());
  const T = { K: 0, M: 0, O: 0, R: 0, T: 0, U: 0, W: 0, X: 0, tps: 0, tvq: 0, net: 0, imp: 0 };
  for (let b = 0; b < 8; b++) {
    const m = c.m[b], r0 = 8 + 6 * b, at = i => r0 + i;
    const g = m || {}, st = g.st || {};
    if (m) {
      if (g.date) put('A' + r0, dateSerie(g.date));
      put('B' + r0, g.type); put('B' + at(2), (g.prec || '').trim());
      put('D' + r0, g.deb); put('D' + at(2), g.fin);
      put('F' + r0, g.fA); put('G' + r0, g.tA);
      put('F' + at(2), g.same ? g.tA : g.fR); put('G' + at(2), g.same ? g.fA : g.tR);
    }
    const kS = st.s ? Math.round(num(g.kS)) : 0, kC = st.c ? Math.round(num(g.kC)) : 0, kP = st.p ? Math.round(num(g.kP)) : 0;
    put('J' + r0, kS); put('J' + at(1), kC); put('J' + at(3), kP);
    if (st.c) put('J' + at(2), g.nP); if (st.p) put('J' + at(4), g.nC);
    const K = [kS * TAUX.km, kC * TAUX.km], W = [kC * TAUX.covoitCond, kP * TAUX.covoitPass];
    F['K' + r0] = K[0]; F['K' + at(1)] = K[1]; F['W' + at(1)] = W[0]; F['W' + at(2)] = W[1];
    let tps = 0, tvq = 0, net = 0; const s = { tr: 0, he: 0, re: 0, au: 0, pd: 0 };
    K.forEach((k, i) => { const y = rond(k * 5 / 105), z = rond(k * 9.975 / 109.975); F['Y' + at(i)] = y; F['Z' + at(i)] = z; F['AA' + at(i)] = k - y - z; tps += y; tvq += z; net += k - y - z; });
    LIGNES.forEach((o, i) => {
      const r = at(o), tr = (g.tr || [])[i] || {}, he = (g.he || [])[i] || {}, re = (g.re || [])[i] || {}, au = (g.au || [])[i] || {}, pd = (g.pd || [])[i];
      const M = num(tr.a), O = num(he.a), R = num(re.a), A = num(au.a), U = pd != null && pd !== '' ? LISTES.perdiem[pd][1] : 0;
      put('L' + r, tr.t); put('M' + r, M); put('N' + r, he.t); put('O' + r, O);
      if (re.t) { put('P' + r, re.t); put('Q' + r, num(re.q) || 1); } put('R' + r, R);
      put('S' + r, au.t); put('T' + r, A); put('U' + r, U);
      const base = he.t === 'Famille' ? A + M : O + A + M;
      const ab = rond(base * 5 / 114.975), ac = rond(base * 9.975 / 114.975), ae = rond(R * 0.5 * 4 / 104), af = rond(R * 0.5 * 9 / 109);
      Object.assign(F, { ['AB' + r]: ab, ['AC' + r]: ac, ['AD' + r]: M + O + A - ab - ac, ['AE' + r]: ae, ['AF' + r]: af, ['AG' + r]: R - ae - af });
      tps += ab + ae; tvq += ac + af; net += M + O + A - ab - ac + R - ae - af;
      s.tr += M; s.he += O; s.re += R; s.au += A; s.pd += U;
    });
    const k = K[0] + K[1], w = W[0] + W[1], imp = s.pd + w, tot = k + s.tr + s.he + s.re + s.au + imp;
    Object.assign(F, { ['X' + r0]: tot, ['AH' + r0]: tps, ['AI' + r0]: tvq, ['AJ' + at(1)]: net, ['AK' + at(1)]: net, ['AJ' + at(3)]: imp, ['AK' + at(3)]: imp });
    if (m) reunions.push({ ...s, km: k, kmN: kS + kC + kP, al: w, total: tot });
    T.K += k; T.M += s.tr; T.O += s.he; T.R += s.re; T.T += s.au; T.U += s.pd; T.W += w; T.X += tot; T.tps += tps; T.tvq += tvq; T.net += net; T.imp += imp;
  }
  for (const l of ['K', 'M', 'O', 'R', 'T', 'U', 'W', 'X']) F[l + 56] = T[l];
  for (const l of ['AJ', 'AK']) Object.assign(F, { [l + 57]: T.tps, [l + 58]: T.tvq, [l + 59]: T.tps + T.tvq + T.net + T.imp, [l + 60]: T.imp });
  for (const k in F) F[k] = +F[k].toFixed(6);
  return { S, F, T, reunions };
}

const xesc = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** Remplit une copie du formulaire original; `parts` = modele.json, `Zip` = JSZip. */
async function remplirExcel(c, parts, Zip, type = 'blob') {
  const { S, F } = calculer(c), code = (c.code || '').trim().toUpperCase(), cp = (c.cp || '').trim().toUpperCase();
  const ecrire = (xml, valeurs) => {
    const reste = new Set(Object.keys(valeurs));
    xml = xml.replace(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>(.*?)<\/c>)/gs, (tout, ref, att, dans) => {
      if (!reste.has(ref)) return tout; reste.delete(ref);
      const v = valeurs[ref], f = (dans || '').match(/<f\b[^>]*?(?:\/>|>.*?<\/f>)/s)?.[0] || '';
      att = att.replace(/\st="[^"]*"/, '').trimEnd();
      if (typeof v === 'number') return `<c r="${ref}"${att}>${f}<v>${v}</v></c>`;
      return f ? `<c r="${ref}"${att} t="str">${f}<v>${xesc(v)}</v></c>` : `<c r="${ref}"${att} t="inlineStr"><is><t xml:space="preserve">${xesc(v)}</t></is></c>`;
    });
    if (reste.size) throw new Error('Cellules absentes : ' + [...reste]);
    return xml;
  };
  const zip = new Zip(), fiche = code && S.B3;
  for (const p of parts) {
    let t = p.t;
    if (t != null && typeof DESTINATAIRE === 'string') t = t.replaceAll('administrationpbq@upa.qc.ca', xesc(DESTINATAIRE));
    if (p.n === 'xl/worksheets/sheet1.xml') t = ecrire(t, { ...F, ...S, ...(fiche ? { AJ56: code, AL3: cp } : {}) });
    // la ligne 52 de « Listes » alimente les RECHERCHEV du code administrateur et du code postal
    if (p.n === 'xl/worksheets/sheet2.xml' && fiche) t = ecrire(t, { A52: S.B3, B52: code, C52: cp });
    t != null ? zip.file(p.n, t) : zip.file(p.n, p.b, { base64: true });
  }
  return zip.generateAsync({ type, compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
if (typeof module !== 'undefined') module.exports = { calculer, remplirExcel };
