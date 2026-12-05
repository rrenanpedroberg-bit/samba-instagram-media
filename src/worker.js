// samba-painel v2 — painel do dono + modo garçom + automações + campanhas.
// Banco: D1 samba_clientes (o mesmo do samba-cupons).
// Secrets: PAINEL_SENHA (dono), GARCOM_PIN (garçom = mesmo PIN da tela antiga),
//          RESEND_API_KEY (campanhas por e-mail), TWILIO_SID + TWILIO_TOKEN (SMS).
import PAGE from './page.html';

const COOKIE = 'sp';
const DIAS_SESSAO = 30;
const TZ = 'America/New_York';
const SITE = 'https://sambabrazilmiami.com';
const CUPONS = 'https://samba-cupons.rrenanpedroberg.workers.dev';
const TWILIO_MSID = 'MG65a33207191446c302901acf7f8736f2';
const EMAIL_FROM = 'Samba Brazil <hello@sambabrazilmiami.com>';
const SMS_MES = 3;          // máximo de SMS por pessoa por mês
const LOTE = 40;            // envios por rodada (limite de subrequests do Cloudflare)
const tentativas = new Map();

// ---------------- util ----------------
const enc = new TextEncoder();
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, enc.encode(msg));
  return [...new Uint8Array(s)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function igual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });
const corsPub = { 'Access-Control-Allow-Origin': SITE, 'Vary': 'Origin' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nyParts = (d = new Date()) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false })
  .formatToParts(d).filter(p => p.type !== 'literal').map(p => [p.type, p.value]));
const hojeNY = () => { const p = nyParts(); return `${p.year}-${p.month}-${p.day}`; };
const mesNY = () => hojeNY().slice(0, 7);
const horaNY = () => Number(nyParts().hour) % 24;
const primeiroNome = n => (n || '').trim().split(/\s+/)[0] || '';
const curto = code => String(code || '').replace(/^SAMBA-/i, '');
const linkCupom = code => `${SITE}/c/?${curto(code)}`;

// ---------------- banco ----------------
let pronto = false;
async function prepararBanco(env) {
  if (pronto) return;
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS visits (id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT NOT NULL, at TEXT NOT NULL, day TEXT NOT NULL, kind TEXT, ref TEXT, by_role TEXT)'),
    env.DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_visits_phone_day ON visits(phone, day)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS campaigns (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, title TEXT, channel TEXT NOT NULL, audience TEXT, total INTEGER DEFAULT 0, sent INTEGER DEFAULT 0, failed INTEGER DEFAULT 0, skipped INTEGER DEFAULT 0, status TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, campaign_id INTEGER, auto TEXT, channel TEXT NOT NULL, phone TEXT, to_addr TEXT NOT NULL, subject TEXT, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT \'pending\', sent_at TEXT, month TEXT, err TEXT, dedupe TEXT UNIQUE)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_outbox_status ON outbox(status)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_outbox_phone_month ON outbox(phone, month)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS optouts (addr TEXT PRIMARY KEY, channel TEXT, at TEXT)'),
  ]);
  pronto = true;
}

// ---------------- sessão ----------------
async function sessao(req, env) {
  const c = (req.headers.get('Cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '='));
  if (!c || !env.PAINEL_SENHA) return null;
  const [exp, role, sig] = c.slice(COOKIE.length + 1).split('.');
  if (!exp || !sig || !['d', 'g'].includes(role) || Number(exp) < Date.now()) return null;
  return igual(sig, await hmac(env.PAINEL_SENHA, `painel:${exp}:${role}`)) ? role : null;
}
async function login(req, env) {
  if (!env.PAINEL_SENHA) return json({ erro: 'sem_senha' }, 503);
  const ip = req.headers.get('CF-Connecting-IP') || 'x';
  const t = tentativas.get(ip);
  if (t && t.n >= 6 && t.ate > Date.now()) return json({ erro: 'espere' }, 429);
  let body = {}; try { body = await req.json(); } catch (e) {}
  const s = String(body.senha || '').trim();
  const role = igual(s, env.PAINEL_SENHA) ? 'd' : (env.GARCOM_PIN && igual(s, env.GARCOM_PIN)) ? 'g' : null;
  if (!role) {
    const n = (t && t.ate > Date.now() ? t.n : 0) + 1;
    tentativas.set(ip, { n, ate: Date.now() + 10 * 60 * 1000 });
    await new Promise(r => setTimeout(r, 600));
    return json({ erro: 'senha' }, 401);
  }
  tentativas.delete(ip);
  const exp = Date.now() + DIAS_SESSAO * 864e5;
  const sig = await hmac(env.PAINEL_SENHA, `painel:${exp}:${role}`);
  return json({ ok: true, role }, 200, { 'Set-Cookie': `${COOKIE}=${exp}.${role}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DIAS_SESSAO * 86400}` });
}

// ---------------- configurações ----------------
const AUTO_PADRAO = {
  sms_welcome: { on: true, txt: {
    en: 'Samba Brazil: Welcome, {nome}! Your free appetizer code is {codigo}, valid from tomorrow for 14 days. Show this QR to your server: {link} Reply STOP to opt out.',
    pt: 'Samba Brazil: Bem-vindo(a), {nome}! Seu código de entrada grátis é {codigo}, vale a partir de amanhã por 14 dias. Mostre o QR ao garçom: {link} Responda STOP para sair.',
    es: 'Samba Brazil: ¡Bienvenido(a), {nome}! Tu código de entrada gratis es {codigo}, válido desde mañana por 14 días. Muestra el QR a tu mesero: {link} Responde STOP para salir.' } },
  sms_reminder: { on: true, dias: 3, txt: {
    en: 'Samba Brazil: {nome}, your free appetizer ({codigo}) expires in {dias} days. See you soon at 7438 Collins Ave! {link} Reply STOP to opt out.',
    pt: 'Samba Brazil: {nome}, sua entrada grátis ({codigo}) vence em {dias} dias. Te esperamos na 7438 Collins Ave! {link} Responda STOP para sair.',
    es: 'Samba Brazil: {nome}, tu entrada gratis ({codigo}) vence en {dias} días. ¡Te esperamos en 7438 Collins Ave! {link} Responde STOP para salir.' } },
  sms_birthday: { on: true, txt: {
    en: 'Samba Brazil: Happy birthday, {nome}! Enjoy a free dessert on your next visit this month. Show this text to your server. Reply STOP to opt out.',
    pt: 'Samba Brazil: Feliz aniversário, {nome}! Sua sobremesa grátis te espera na próxima visita este mês. Mostre esta mensagem ao garçom. Responda STOP para sair.',
    es: 'Samba Brazil: ¡Feliz cumpleaños, {nome}! Disfruta un postre gratis en tu próxima visita este mes. Muestra este mensaje a tu mesero. Responde STOP para salir.' } },
  sms_missyou: { on: false, dias: 30, txt: {
    en: 'Samba Brazil: We miss you, {nome}! Come back this week for 10% off your bill, just show this text. Reply STOP to opt out.',
    pt: 'Samba Brazil: Sentimos sua falta, {nome}! Volte esta semana e ganhe 10% off na conta, é só mostrar esta mensagem. Responda STOP para sair.',
    es: 'Samba Brazil: ¡Te extrañamos, {nome}! Vuelve esta semana y obtén 10% de descuento, solo muestra este mensaje. Responde STOP para salir.' } },
};
async function lerAuto(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key='auto'").first();
  let salvo = {}; try { salvo = r ? JSON.parse(r.value) : {}; } catch (e) {}
  const out = {};
  for (const [k, v] of Object.entries(AUTO_PADRAO)) out[k] = { ...v, ...(salvo[k] || {}), txt: { ...v.txt, ...((salvo[k] || {}).txt || {}) } };
  return out;
}
async function salvarAuto(env, novo) {
  const atual = await lerAuto(env);
  for (const k of Object.keys(AUTO_PADRAO)) {
    const n = novo[k]; if (!n) continue;
    if (typeof n.on === 'boolean') atual[k].on = n.on;
    if (n.dias != null) atual[k].dias = Math.max(1, Math.min(90, Math.round(Number(n.dias) || atual[k].dias || 1)));
    if (n.txt) for (const l of ['en', 'pt', 'es']) if (typeof n.txt[l] === 'string') atual[k].txt[l] = n.txt[l].slice(0, 480);
  }
  await env.DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES ('auto', ?1, ?2) ON CONFLICT(key) DO UPDATE SET value=?1, updated_at=?2")
    .bind(JSON.stringify(atual), new Date().toISOString()).run();
  return atual;
}
const canais = env => ({ email: !!env.RESEND_API_KEY, sms: !!(env.TWILIO_SID && env.TWILIO_TOKEN) });

// ---------------- dados do painel ----------------
async function dados(env) {
  const [s, r, m, v, c, o] = await env.DB.batch([
    env.DB.prepare('SELECT id, created_at, name, phone, email, bday, consent, table_no, lang, code, expires_at, redeemed_at, redeemed_by, ref_by, valid_from FROM signups ORDER BY id DESC'),
    env.DB.prepare('SELECT id, phone, type, label, created_at, expires_at, used_at, source FROM rewards ORDER BY id DESC'),
    env.DB.prepare('SELECT id, created_at, to_email, kind, ok, status FROM mail_log ORDER BY id DESC LIMIT 500'),
    env.DB.prepare('SELECT phone, at, kind FROM visits ORDER BY id DESC LIMIT 5000'),
    env.DB.prepare('SELECT * FROM campaigns ORDER BY id DESC LIMIT 50'),
    env.DB.prepare("SELECT channel, auto, status, phone, to_addr, sent_at, created_at FROM outbox WHERE created_at > ?1 ORDER BY id DESC LIMIT 2000").bind(new Date(Date.now() - 62 * 864e5).toISOString()),
  ]);
  return { agora: new Date().toISOString(), clientes: s.results, premios: r.results, emails: m.results, visitas: v.results,
    campanhas: c.results, envios: o.results, auto: await lerAuto(env), canais: canais(env) };
}
function csvCampo(v) { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
async function planilha(env) {
  const { results } = await env.DB.prepare(`SELECT s.created_at, s.name, s.phone, s.email, s.bday, s.consent, s.lang, s.code, s.expires_at, s.redeemed_at, s.ref_by,
    (SELECT COUNT(*) FROM visits v WHERE v.phone = s.phone) AS visitas FROM signups s ORDER BY s.id DESC`).all();
  const cab = ['Cadastro', 'Nome', 'Celular', 'Email', 'Aniversario', 'Aceita SMS', 'Lingua', 'Cupom', 'Validade', 'Cupom usado em', 'Indicado por', 'Visitas'];
  const linhas = results.map(x => [x.created_at, x.name, x.phone, x.email, x.bday, x.consent ? 'sim' : 'nao', x.lang, x.code, x.expires_at, x.redeemed_at, x.ref_by, x.visitas].map(csvCampo).join(','));
  return new Response('﻿' + [cab.join(','), ...linhas].join('\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="clientes-samba-${hojeNY()}.csv"`, 'Cache-Control': 'no-store' } });
}

// ---------------- garçom (usa as regras do samba-cupons) ----------------
async function cupons(env, path, body) {
  if (env.MOCK_CUPONS === '1') return mockCupons(env, path, body);
  if (!env.GARCOM_PIN) return { st: 503, d: { erro: 'sem_pin' } };
  const ir = env.CUPONS ? (u, o) => env.CUPONS.fetch(u, o) : fetch;
  const r = await ir(CUPONS + path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Origin': SITE }, body: JSON.stringify({ pin: env.GARCOM_PIN, ...body }) });
  let d = {}; try { d = await r.json(); } catch (e) {}
  return { st: r.status, d };
}
// Busca direto no banco (mesmas regras de status do sistema de cupons)
async function cupomDoBanco(env, c) {
  const agora = Date.now();
  const status = c.redeemed_at ? 'used' : agora < new Date(c.valid_from || c.created_at) ? 'not_yet' : agora > new Date(c.expires_at) ? 'expired' : 'valid';
  const ref = c.ref_by ? await env.DB.prepare('SELECT name FROM signups WHERE code = ?1').bind(c.ref_by).first() : null;
  const rw = (await env.DB.prepare('SELECT id, label, expires_at FROM rewards WHERE phone = ?1 AND used_at IS NULL AND expires_at > ?2').bind(c.phone, new Date().toISOString()).all()).results;
  return { status, code: c.code, name: c.name, phone_end: String(c.phone || '').slice(-4), valid_from: c.valid_from || c.created_at, expires_at: c.expires_at, redeemed_at: c.redeemed_at, ref_name: ref && ref.name, rewards: rw };
}
async function buscarNoBanco(env, q) {
  const qd = q.replace(/\D/g, ''), ql = '%' + q.toLowerCase() + '%';
  const { results } = qd.length >= 4
    ? await env.DB.prepare("SELECT * FROM signups WHERE replace(replace(replace(phone,'+',''),'-',''),' ','') LIKE ?1 ORDER BY id DESC LIMIT 12").bind('%' + qd).all()
    : await env.DB.prepare('SELECT * FROM signups WHERE lower(name) LIKE ?1 OR lower(email) LIKE ?1 ORDER BY id DESC LIMIT 12').bind(ql).all();
  return Promise.all(results.map(c => cupomDoBanco(env, c)));
}
async function registrarVisita(env, phone, kind, ref, role) {
  if (!phone) return false;
  const r = await env.DB.prepare('INSERT OR IGNORE INTO visits (phone, at, day, kind, ref, by_role) VALUES (?1, ?2, ?3, ?4, ?5, ?6)')
    .bind(phone, new Date().toISOString(), hojeNY(), kind, ref || null, role).run();
  return r.meta.changes > 0;
}
async function anexarVisitas(env, rows) {
  for (const row of rows) {
    if (!row.code) continue;
    const s = await env.DB.prepare('SELECT phone FROM signups WHERE code = ?1').bind(row.code).first();
    if (!s) continue;
    const v = await env.DB.prepare('SELECT COUNT(*) AS n, MAX(day) AS ultima FROM visits WHERE phone = ?1').bind(s.phone).first();
    row.visitas = v.n; row.ultima_visita = v.ultima; row.visitou_hoje = v.ultima === hojeNY();
  }
  return rows;
}
async function garcom(req, env, p, role) {
  let b = {}; try { b = await req.json(); } catch (e) {}
  if (p === '/api/g/buscar') {
    const q = String(b.q || '').trim();
    if (!q) return json({ rows: [] });
    const ehCodigo = /^samba-?/i.test(q) || (/^[A-Za-z0-9]{4}$/.test(q) && /\d/.test(q) && /[A-Za-z]/.test(q));
    if (ehCodigo) {
      const code = 'SAMBA-' + curto(q.replace(/^samba-?/i, '')).toUpperCase();
      const c = await env.DB.prepare('SELECT * FROM signups WHERE code = ?1').bind(code).first();
      return json({ rows: c ? await anexarVisitas(env, [await cupomDoBanco(env, c)]) : [] });
    }
    return json({ rows: await anexarVisitas(env, await buscarNoBanco(env, q)) });
  }
  if (p === '/api/g/baixa') {
    const code = String(b.code || '');
    const { st, d } = await cupons(env, '/redeem', { code });
    if (st >= 400) return json({ erro: 'cupons', st }, 502);
    if (d.status === 'redeemed') {
      const s = await env.DB.prepare('SELECT phone FROM signups WHERE code = ?1').bind(code).first();
      if (s) await registrarVisita(env, s.phone, 'cupom', code, role);
    }
    return json(d);
  }
  if (p === '/api/g/premio') {
    const { st, d } = await cupons(env, '/use_reward', { id: b.id });
    if (st >= 400) return json({ erro: 'cupons', st }, 502);
    if (d.ok) {
      const r = await env.DB.prepare('SELECT phone FROM rewards WHERE id = ?1').bind(b.id).first();
      if (r) await registrarVisita(env, r.phone, 'premio', String(b.id), role);
    }
    return json(d);
  }
  if (p === '/api/g/visita') {
    const s = await env.DB.prepare('SELECT phone, name FROM signups WHERE code = ?1').bind(String(b.code || '')).first();
    if (!s) return json({ ok: false, erro: 'nao_achou' }, 404);
    const nova = await registrarVisita(env, s.phone, 'visita', b.code, role);
    const v = await env.DB.prepare('SELECT COUNT(*) AS n FROM visits WHERE phone = ?1').bind(s.phone).first();
    return json({ ok: true, nova, visitas: v.n, nome: s.name });
  }
  return json({ erro: 'rota' }, 404);
}

// Simulação das rotas do samba-cupons (só no teste local, MOCK_CUPONS=1)
async function mockCupons(env, path, body) {
  const agora = Date.now();
  const st = c => c.redeemed_at ? 'used' : agora < new Date(c.valid_from || c.created_at) ? 'not_yet' : agora > new Date(c.expires_at) ? 'expired' : 'valid';
  const fmt = async c => {
    const ref = c.ref_by ? await env.DB.prepare('SELECT name FROM signups WHERE code=?1').bind(c.ref_by).first() : null;
    const rw = (await env.DB.prepare('SELECT id, label, expires_at FROM rewards WHERE phone=?1 AND used_at IS NULL AND expires_at > ?2').bind(c.phone, new Date().toISOString()).all()).results;
    return { status: st(c), code: c.code, name: c.name, phone_end: c.phone.slice(-4), valid_from: c.valid_from, expires_at: c.expires_at, redeemed_at: c.redeemed_at, ref_name: ref && ref.name, rewards: rw };
  };
  if (path === '/check') { const c = await env.DB.prepare('SELECT * FROM signups WHERE code=?1').bind(body.code).first(); return { st: c ? 200 : 404, d: c ? await fmt(c) : { status: 'not_found' } }; }
  if (path === '/find') {
    const q = String(body.q).toLowerCase(), qd = q.replace(/\D/g, '');
    const all = (await env.DB.prepare('SELECT * FROM signups').all()).results.filter(c => c.name.toLowerCase().includes(q) || (qd.length >= 4 && c.phone.replace(/\D/g, '').endsWith(qd)));
    return { st: 200, d: { rows: await Promise.all(all.slice(0, 12).map(fmt)) } };
  }
  if (path === '/redeem') {
    const c = await env.DB.prepare('SELECT * FROM signups WHERE code=?1').bind(body.code).first();
    if (!c || st(c) !== 'valid') return { st: 200, d: { status: c ? st(c) : 'not_found' } };
    await env.DB.prepare('UPDATE signups SET redeemed_at=?1, redeemed_by=?2 WHERE id=?3').bind(new Date().toISOString(), 'mock', c.id).run();
    return { st: 200, d: { status: 'redeemed', name: c.name } };
  }
  if (path === '/use_reward') { const r = await env.DB.prepare('UPDATE rewards SET used_at=?1 WHERE id=?2 AND used_at IS NULL').bind(new Date().toISOString(), body.id).run(); return { st: 200, d: { ok: r.meta.changes > 0 } }; }
  return { st: 404, d: {} };
}

// ---------------- mensagens ----------------
function preencher(txt, c, extra = {}) {
  return String(txt).replace(/\{nome\}/g, primeiroNome(c.name)).replace(/\{codigo\}/g, c.code || '')
    .replace(/\{link\}/g, linkCupom(c.code)).replace(/\{dias\}/g, extra.dias != null ? extra.dias : '');
}
const lingua = c => ['en', 'pt', 'es'].includes(c.lang) ? c.lang : 'en';
async function enfileirar(env, itens) {
  if (!itens.length) return 0;
  const agora = new Date().toISOString(), mes = mesNY();
  let n = 0;
  for (let i = 0; i < itens.length; i += 50) {
    const res = await env.DB.batch(itens.slice(i, i + 50).map(x => env.DB.prepare(
      'INSERT OR IGNORE INTO outbox (created_at, campaign_id, auto, channel, phone, to_addr, subject, body, status, month, dedupe) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,\'pending\',?9,?10)')
      .bind(agora, x.campaign_id || null, x.auto || null, x.channel, x.phone || null, x.to, x.subject || null, x.body, mes, x.dedupe || null)));
    n += res.reduce((a, r) => a + (r.meta.changes || 0), 0);
  }
  return n;
}
const FOTOS = ['picanha', 'feijoada', 'pudim', 'moqueca', 'hero-mesa', 'parmegiana', 'paodequeijo'];
const EM = {
  en: { menu: 'See the menu', dir: 'Directions', sair: 'Unsubscribe', cup: 'Your free appetizer', ate: 'valid until', abrir: 'Open my coupon (QR)', hor: 'Open daily 12pm–10pm', loc: 'en-US' },
  pt: { menu: 'Ver o cardápio', dir: 'Como chegar', sair: 'Cancelar inscrição', cup: 'Sua entrada grátis', ate: 'vale até', abrir: 'Abrir meu cupom (QR)', hor: 'Todos os dias, 12h às 22h', loc: 'pt-BR' },
  es: { menu: 'Ver el menú', dir: 'Cómo llegar', sair: 'Darse de baja', cup: 'Tu entrada gratis', ate: 'válida hasta', abrir: 'Abrir mi cupón (QR)', hor: 'Todos los días, 12pm a 10pm', loc: 'es-US' },
};
// Texto do e-mail = mesmo texto do SMS, sem o "Samba Brazil:" do começo e sem a linha do STOP
const limparParaEmail = t => String(t || '').replace(/^\s*Samba Brazil:\s*/i, '')
  .replace(/\s*(Reply STOP to opt out|Responda STOP para sair|Responde STOP para salir)[^\n]*$/i, '').trim();
function emailHtml(env, o) {
  const t = EM[o.lang] || EM.en;
  const corpo = limparParaEmail(o.corpo);
  const paragrafos = esc(corpo).split(/\n{2,}/).map(p => `<p style="margin:0 0 16px;font-size:17px;line-height:1.6;color:#2b2620">${p.replace(/\n/g, '<br>')}</p>`).join('');
  const foto = FOTOS.includes(o.foto) ? `<tr><td><img src="${SITE}/img/email/${o.foto}.jpg" width="560" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>` : '';
  let cupom = '';
  if (o.code && o.ate) {
    const d = new Date(o.ate).toLocaleDateString(t.loc, { month: 'long', day: 'numeric', timeZone: TZ });
    cupom = `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 18px"><tr><td style="border:2px dashed #d4a24c;border-radius:14px;padding:16px;text-align:center;background:#fffaf0">
      <div style="font-size:13px;color:#8a6a2a;text-transform:uppercase;letter-spacing:1px">${esc(t.cup)}</div>
      <div style="font:700 26px Helvetica,Arial,sans-serif;color:#1a1307;letter-spacing:2px;margin:6px 0">${esc(o.code)}</div>
      <div style="font-size:14px;color:#6b6257">${esc(t.ate)} ${esc(d)}</div>
      <a href="${linkCupom(o.code)}" style="display:inline-block;margin-top:12px;background:#121212;color:#f0c873;text-decoration:none;padding:11px 18px;border-radius:10px;font-weight:bold;font-size:15px">${esc(t.abrir)}</a></td></tr></table>`;
  }
  const btn = (href, txt, dark) => `<a href="${href}" style="display:inline-block;margin:0 6px 8px 0;background:${dark ? '#ffffff' : '#d4a24c'};color:#1a1307;border:${dark ? '1px solid #d9cfbf' : '0'};text-decoration:none;padding:13px 20px;border-radius:10px;font-weight:bold;font-size:15px">${txt}</a>`;
  const mapa = 'https://www.google.com/maps/search/?api=1&query=Samba+Brazil+Restaurant+7438+Collins+Ave+Miami+Beach';
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#f3ede3;padding:20px 10px;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden" cellspacing="0" cellpadding="0">
<tr><td align="center" style="background:#121212;padding:22px 20px 18px"><a href="${SITE}/menu/"><img src="${SITE}/img/email/logo.png" width="230" alt="Samba Brazil Restaurant" style="display:block;width:230px;height:auto;border:0"></a></td></tr>
${foto}
<tr><td style="padding:26px 26px 10px">
${o.titulo ? `<h1 style="margin:0 0 14px;font:700 26px Georgia,'Times New Roman',serif;color:#1a1307;line-height:1.25">${esc(o.titulo)}</h1>` : ''}
${paragrafos}${cupom}
<div style="margin:6px 0 10px">${btn(SITE + '/menu/', esc(t.menu))}${btn(mapa, esc(t.dir), true)}</div>
</td></tr>
<tr><td style="padding:18px 26px 22px;background:#faf6ef;border-top:1px solid #efe6d8;font-size:13px;line-height:1.6;color:#6b6257">
<b style="color:#2b2620">Samba Brazil Restaurant</b><br>7438 Collins Ave, Miami Beach, FL 33141<br>${esc(t.hor)}<br>
<a href="https://instagram.com/sambabrazilmb" style="color:#8a6a2a">Instagram @sambabrazilmb</a></td></tr>
<tr><td style="padding:12px 26px 18px;font-size:11px;color:#9a9184;text-align:center"><a href="${o.unsub}" style="color:#9a9184">${esc(t.sair)}</a></td></tr>
</table></td></tr></table></body></html>`;
}
// meta do e-mail na fila: "[pt|foto|SAMBA-XXXX|validade] assunto"
const metaEmail = (l, foto, c, mostrarCupom) => {
  const ativo = mostrarCupom && c && c.code && !c.redeemed_at && new Date(c.expires_at) > Date.now();
  return `[${l}|${FOTOS.includes(foto) ? foto : ''}|${ativo ? c.code : ''}|${ativo ? c.expires_at : ''}] `;
};
const lerMeta = sub => {
  const m = String(sub || '').match(/^\[(en|pt|es)\|([^|]*)\|([^|]*)\|([^\]]*)\]\s*/) || String(sub || '').match(/^\[(en|pt|es)\]\s*/);
  return m ? { lang: m[1], foto: m[2] || '', code: m[3] || '', ate: m[4] || '', assunto: String(sub).slice(m[0].length) } : { lang: 'en', foto: '', code: '', ate: '', assunto: sub };
};
async function linkSair(env, addr) {
  const t = (await hmac(env.PAINEL_SENHA || 'x', 'sair:' + addr)).slice(0, 24);
  return `${SELF}/sair?e=${encodeURIComponent(addr)}&t=${t}`;
}
let SELF = 'https://samba-painel.rrenanpedroberg.workers.dev';

async function enviarLote(env) {
  const can = canais(env);
  const hora = horaNY(), smsHorario = hora >= 8 && hora < 21;
  const { results } = await env.DB.prepare("SELECT * FROM outbox WHERE status='pending' ORDER BY id LIMIT ?1").bind(LOTE * 3).all();
  if (!results.length) return { enviados: 0 };
  const optouts = new Set((await env.DB.prepare('SELECT addr FROM optouts').all()).results.map(r => r.addr));
  const mes = mesNY();
  const usados = {};
  for (const r of (await env.DB.prepare("SELECT phone, COUNT(*) AS n FROM outbox WHERE channel='sms' AND status='sent' AND month=?1 GROUP BY phone").bind(mes).all()).results) usados[r.phone] = r.n;
  let chamadas = 0, enviados = 0;
  const marcar = (id, status, err) => env.DB.prepare('UPDATE outbox SET status=?1, sent_at=?2, err=?3 WHERE id=?4').bind(status, new Date().toISOString(), err || null, id).run();
  const emails = [];
  for (const m of results) {
    if (chamadas >= LOTE) break;
    if (optouts.has(m.to_addr)) { await marcar(m.id, 'skipped', 'optout'); continue; }
    if (m.channel === 'sms') {
      if (!can.sms || !smsHorario) continue; // espera Twilio / horário
      if ((usados[m.phone] || 0) >= SMS_MES) { await marcar(m.id, 'skipped', 'limite_mes'); continue; }
      chamadas++;
      const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_SID}/Messages.json`, {
        method: 'POST', headers: { 'Authorization': 'Basic ' + btoa(env.TWILIO_SID + ':' + env.TWILIO_TOKEN), 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ To: m.to_addr, MessagingServiceSid: TWILIO_MSID, Body: m.body }) });
      let j = {}; try { j = await r.json(); } catch (e) {}
      if (r.ok) { usados[m.phone] = (usados[m.phone] || 0) + 1; enviados++; await marcar(m.id, 'sent'); }
      else if (r.status === 401 || j.code === 20003) { break; } // credencial errada: deixa na fila
      else {
        if (j.code === 21610) await env.DB.prepare('INSERT OR IGNORE INTO optouts (addr, channel, at) VALUES (?1, \'sms\', ?2)').bind(m.to_addr, new Date().toISOString()).run();
        await marcar(m.id, 'failed', String(j.code || r.status) + ' ' + String(j.message || '').slice(0, 120));
      }
    } else if (m.channel === 'email') {
      if (!can.email) continue;
      emails.push(m);
    }
  }
  for (let i = 0; i < emails.length && chamadas < LOTE; i += 100) {
    const grupo = emails.slice(i, i + 100);
    chamadas++;
    const payload = await Promise.all(grupo.map(async m => {
      const mt = lerMeta(m.subject);
      const unsub = await linkSair(env, m.to_addr);
      return { from: EMAIL_FROM, to: [m.to_addr], subject: mt.assunto, html: emailHtml(env, { corpo: m.body, titulo: mt.assunto, lang: mt.lang, unsub, foto: mt.foto, code: mt.code, ate: mt.ate }), text: limparParaEmail(m.body) + '\n\n' + unsub,
        headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } };
    }));
    const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (r.status === 401 || r.status === 403) break; // chave errada: deixa na fila
    const ok = r.ok; let err = ''; if (!ok) { try { err = JSON.stringify(await r.json()).slice(0, 150); } catch (e) { err = String(r.status); } }
    for (const m of grupo) { await marcar(m.id, ok ? 'sent' : 'failed', ok ? null : err); if (ok) enviados++; }
  }
  // atualiza contadores das campanhas
  await env.DB.prepare(`UPDATE campaigns SET
    sent=(SELECT COUNT(*) FROM outbox o WHERE o.campaign_id=campaigns.id AND o.status='sent'),
    failed=(SELECT COUNT(*) FROM outbox o WHERE o.campaign_id=campaigns.id AND o.status='failed'),
    skipped=(SELECT COUNT(*) FROM outbox o WHERE o.campaign_id=campaigns.id AND o.status='skipped'),
    status=CASE WHEN (SELECT COUNT(*) FROM outbox o WHERE o.campaign_id=campaigns.id AND o.status='pending')=0 THEN 'enviada' ELSE 'enviando' END
    WHERE status != 'enviada'`).run();
  return { enviados };
}

// Automações: decide quem recebe SMS hoje (só entra na fila; o envio respeita horário e limite)
async function rodarAutomacoes(env) {
  if (!canais(env).sms) return { fila: 0, motivo: 'sem_twilio' };
  const auto = await lerAuto(env);
  const agora = Date.now(), hoje = hojeNY(), ano = hoje.slice(0, 4), mmdd = hoje.slice(5);
  const { results: C } = await env.DB.prepare('SELECT * FROM signups WHERE consent = 1').all();
  const desde = new Date(agora - 3 * 864e5).toISOString(); // não manda boas-vindas para cadastro antigo quando ligar
  const itens = [];
  const sms = (c, key, extra) => ({ channel: 'sms', auto: key, phone: c.phone, to: c.phone.startsWith('+') ? c.phone : '+1' + c.phone.replace(/\D/g, ''),
    body: preencher(auto[key].txt[lingua(c)], c, extra), dedupe: `${key}:${c.phone}:${extra.chave || ''}` });
  for (const c of C) {
    if (auto.sms_welcome.on && c.created_at >= desde) itens.push(sms(c, 'sms_welcome', { chave: c.code }));
    if (auto.sms_reminder.on && !c.redeemed_at) {
      const faltam = Math.ceil((new Date(c.expires_at) - agora) / 864e5);
      if (faltam > 0 && faltam <= auto.sms_reminder.dias && new Date(c.valid_from || c.created_at) < agora) itens.push(sms(c, 'sms_reminder', { chave: c.code, dias: faltam }));
    }
    if (auto.sms_birthday.on && c.bday && c.bday.slice(5) === mmdd) itens.push(sms(c, 'sms_birthday', { chave: ano }));
    if (auto.sms_missyou.on && !c.redeemed_at) {
      const passou = (agora - new Date(c.expires_at)) / 864e5;
      if (passou >= auto.sms_missyou.dias && passou < auto.sms_missyou.dias + 7) itens.push(sms(c, 'sms_missyou', { chave: c.code }));
    }
  }
  return { fila: await enfileirar(env, itens) };
}

// Campanhas
const GRUPOS = {
  todos: () => true,
  novos: c => (Date.now() - new Date(c.created_at)) / 864e5 <= 30,
  ativo: c => !c.redeemed_at && new Date(c.expires_at) > Date.now(),
  usado: c => !!c.redeemed_at,
  vencido: c => !c.redeemed_at && new Date(c.expires_at) <= Date.now(),
  aniv: c => c.bday && c.bday.slice(5, 7) === hojeNY().slice(5, 7),
};
async function publico(env, grupo, canal) {
  const f = GRUPOS[grupo] || GRUPOS.todos;
  const { results } = await env.DB.prepare('SELECT * FROM signups').all();
  const optouts = new Set((await env.DB.prepare('SELECT addr FROM optouts').all()).results.map(r => r.addr));
  return results.filter(f).filter(c => canal === 'email' ? (c.email && !optouts.has(c.email)) : (c.consent && !optouts.has(c.phone)));
}
async function campanha(req, env, p) {
  let b = {}; try { b = await req.json(); } catch (e) {}
  const canal = b.canal === 'sms' ? 'sms' : 'email';
  if (p === '/api/campanha/contar') return json({ total: (await publico(env, b.grupo, canal)).length, canais: canais(env) });
  if (p === '/api/campanha/previa') {
    const l = ['en', 'pt', 'es'].includes(b.lang) ? b.lang : 'pt';
    const pega = o => ((o || {})[l] || '').trim() || ((o || {}).en || '').trim() || ((o || {}).pt || '').trim();
    const c = { name: 'Valentina', code: 'SAMBA-K7QX', expires_at: new Date(Date.now() + 9 * 864e5).toISOString() };
    const html = emailHtml(env, { corpo: preencher(pega(b.txt), c), titulo: preencher(pega(b.assunto) || b.titulo || '', c), lang: l, unsub: '#', foto: b.foto,
      code: b.cupom ? c.code : '', ate: c.expires_at });
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  if (p === '/api/campanha/teste') {
    if (!canais(env)[canal]) return json({ erro: canal === 'sms' ? 'sem_twilio' : 'sem_resend' }, 400);
    const l = ['en', 'pt', 'es'].includes(b.lang) ? b.lang : 'pt';
    const para = String(b.para || '').trim();
    const pega = o => ((o || {})[l] || '').trim() || ((o || {}).en || '').trim() || ((o || {}).pt || '').trim();
    let c = null;
    if (canal === 'email') {
      if (!/^\S+@\S+\.\S+$/.test(para)) return json({ erro: 'email' }, 400);
      c = await env.DB.prepare('SELECT * FROM signups WHERE lower(email) = lower(?1) ORDER BY id DESC LIMIT 1').bind(para).first();
    } else {
      const d = para.replace(/\D/g, ''); if (d.length < 10) return json({ erro: 'telefone' }, 400);
      c = await env.DB.prepare("SELECT * FROM signups WHERE replace(replace(phone,'+',''),'-','') LIKE ?1 ORDER BY id DESC LIMIT 1").bind('%' + d.slice(-10)).first();
    }
    c = c || { name: 'Renan', code: 'SAMBA-TEST' };
    const corpo = preencher(pega(b.txt), c);
    if (!corpo) return json({ erro: 'vazio' }, 400);
    if (canal === 'email') {
      const unsub = await linkSair(env, para);
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: EMAIL_FROM, to: [para], subject: '[TESTE] ' + preencher(pega(b.assunto) || b.titulo || 'Samba Brazil', c), html: emailHtml(env, { corpo, titulo: preencher(pega(b.assunto) || b.titulo || '', c), lang: l, unsub, foto: b.foto,
          code: b.cupom && c.code && c.code !== 'SAMBA-TEST' && !c.redeemed_at && new Date(c.expires_at) > Date.now() ? c.code : '', ate: c.expires_at }), text: limparParaEmail(corpo) }) });
      let j = {}; try { j = await r.json(); } catch (e) {}
      return json(r.ok ? { ok: true } : { erro: 'resend', detalhe: String(j.message || r.status).slice(0, 200) }, r.ok ? 200 : 502);
    }
    const to = '+' + (para.replace(/\D/g, '').length === 10 ? '1' : '') + para.replace(/\D/g, '');
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_SID}/Messages.json`, {
      method: 'POST', headers: { 'Authorization': 'Basic ' + btoa(env.TWILIO_SID + ':' + env.TWILIO_TOKEN), 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ To: to, MessagingServiceSid: TWILIO_MSID, Body: corpo }) });
    let j = {}; try { j = await r.json(); } catch (e) {}
    return json(r.ok ? { ok: true } : { erro: 'twilio', detalhe: String(j.message || r.status).slice(0, 200) }, r.ok ? 200 : 502);
  }
  if (p === '/api/campanha/enviar') {
    if (!canais(env)[canal]) return json({ erro: canal === 'sms' ? 'sem_twilio' : 'sem_resend' }, 400);
    const txt = b.txt || {}, assunto = b.assunto || {};
    if (!['en', 'pt', 'es'].some(l => (txt[l] || '').trim())) return json({ erro: 'vazio' }, 400);
    const lista = await publico(env, b.grupo, canal);
    const titulo = String(b.titulo || 'Campanha').slice(0, 80);
    const cr = await env.DB.prepare('INSERT INTO campaigns (created_at, title, channel, audience, total, status) VALUES (?1,?2,?3,?4,?5,\'enviando\')')
      .bind(new Date().toISOString(), titulo, canal, String(b.grupo || 'todos'), lista.length).run();
    const id = cr.meta.last_row_id;
    const pega = (o, l) => (o[l] || '').trim() || (o.en || '').trim() || (o.pt || '').trim() || (o.es || '').trim();
    const itens = lista.map(c => {
      const l = lingua(c);
      return canal === 'sms'
        ? { campaign_id: id, channel: 'sms', phone: c.phone, to: c.phone.startsWith('+') ? c.phone : '+1' + c.phone.replace(/\D/g, ''), body: preencher(pega(txt, l), c), dedupe: `c${id}:${c.phone}` }
        : { campaign_id: id, channel: 'email', phone: c.phone, to: c.email, subject: metaEmail(l, b.foto, c, !!b.cupom) + preencher(pega(assunto, l) || titulo, c), body: preencher(pega(txt, l), c), dedupe: `c${id}:${c.email}` };
    });
    const n = await enfileirar(env, itens);
    await env.DB.prepare('UPDATE campaigns SET total=?1 WHERE id=?2').bind(n, id).run();
    return json({ ok: true, id, total: n });
  }
  return json({ erro: 'rota' }, 404);
}

// ---------------- páginas públicas ----------------
async function cupomPublico(env, url) {
  const code = 'SAMBA-' + curto(url.searchParams.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const c = await env.DB.prepare('SELECT name, code, valid_from, created_at, expires_at, redeemed_at, lang FROM signups WHERE code = ?1').bind(code).first();
  if (!c) return json({ status: 'not_found' }, 404, corsPub);
  const agora = Date.now();
  const status = c.redeemed_at ? 'used' : agora < new Date(c.valid_from || c.created_at) ? 'not_yet' : agora > new Date(c.expires_at) ? 'expired' : 'valid';
  return json({ code: c.code, nome: primeiroNome(c.name), status, valid_from: c.valid_from || c.created_at, expires_at: c.expires_at, lang: c.lang }, 200, corsPub);
}
async function sair(env, url, req) {
  const e = url.searchParams.get('e') || '', t = url.searchParams.get('t') || '';
  const ok = e && igual(t, (await hmac(env.PAINEL_SENHA || 'x', 'sair:' + e)).slice(0, 24));
  if (ok && (req.method === 'POST' || url.searchParams.get('confirmar') === '1')) {
    await env.DB.prepare('INSERT OR IGNORE INTO optouts (addr, channel, at) VALUES (?1, \'email\', ?2)').bind(e, new Date().toISOString()).run();
  }
  const msg = !ok ? 'Link inválido.' : (req.method === 'POST' || url.searchParams.get('confirmar') === '1')
    ? 'Pronto. Você não vai mais receber e-mails de ofertas do Samba Brazil. / You are unsubscribed.'
    : `<form method="post"><p>Parar de receber e-mails de ofertas do Samba Brazil?<br>Stop receiving Samba Brazil offer emails?</p><button style="padding:12px 18px;border-radius:10px;border:0;background:#d4a24c;font-weight:bold">Confirmar / Confirm</button></form>`;
  return new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Samba Brazil</title><body style="font-family:system-ui;background:#121212;color:#f6efe3;display:grid;place-items:center;min-height:90vh;text-align:center;padding:16px"><div><h2 style="color:#f0c873">Samba Brazil</h2>${msg}</div></body>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

// ---------------- roteador ----------------
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    SELF = url.origin;
    const p = url.pathname;
    await prepararBanco(env);
    if (p === '/' || p === '/index.html') return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });
    if (p === '/pub/cupom') return cupomPublico(env, url);
    if (p === '/sair') return sair(env, url, req);
    if (p === '/api/login' && req.method === 'POST') return login(req, env);
    if (p === '/api/sair' && req.method === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    if (p.startsWith('/api/')) {
      const role = await sessao(req, env);
      if (!role) return json({ erro: 'login' }, 401);
      if (p === '/api/quem') return json({ role, canais: canais(env), pin: !!env.GARCOM_PIN || env.MOCK_CUPONS === '1' });
      if (p.startsWith('/api/g/') && req.method === 'POST') return garcom(req, env, p, role);
      if (role !== 'd') return json({ erro: 'so_dono' }, 403);
      if (p === '/api/dados') return json(await dados(env));
      if (p === '/api/planilha') return planilha(env);
      if (p === '/api/auto' && req.method === 'POST') { let b = {}; try { b = await req.json(); } catch (e) {} return json({ ok: true, auto: await salvarAuto(env, b) }); }
      if (p.startsWith('/api/campanha/') && req.method === 'POST') {
        const r = await campanha(req, env, p);
        if (p === '/api/campanha/enviar') ctx.waitUntil(enviarLote(env));
        return r;
      }
      if (p === '/api/rodar' && req.method === 'POST') { const a = await rodarAutomacoes(env); const e = await enviarLote(env); return json({ ...a, ...e }); }
    }
    return new Response('Not found', { status: 404 });
  },
  async scheduled(evt, env, ctx) {
    await prepararBanco(env);
    const h = horaNY();
    if (h >= 9 && h < 20) await rodarAutomacoes(env);
    await enviarLote(env);
  },
};
