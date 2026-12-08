// samba-painel v2 — painel do dono + modo garçom + automações + campanhas.
// Banco: D1 samba_clientes (o mesmo do samba-cupons).
// Secrets: PAINEL_SENHA (dono), GARCOM_PIN (garçom = mesmo PIN da tela antiga),
//          RESEND_API_KEY (campanhas por e-mail), TWILIO_SID + TWILIO_TOKEN (SMS).
import PAGE from './page.html';
import COMPRAS from './compras.html';
import { CATALOGO } from './compras.js';
import { walletRotas, walletDono, gwSync } from './wallet.js';

const COOKIE = 'sp';
const DIAS_SESSAO = 30;
const TZ = 'America/New_York';
const SITE = 'https://sambabrazilmiami.com';
const CUPONS = 'https://samba-cupons.rrenanpedroberg.workers.dev';
const TWILIO_MSID = 'MG65a33207191446c302901acf7f8736f2';
const EMAIL_FROM = 'Samba Brazil <hello@sambabrazilmiami.com>';
const RENAN_TEL = '+17863188347'; // recebe o aviso das listas de compras
const EMAIL_RESPOSTA = 'sambabrazilmiami@gmail.com'; // respostas dos clientes caem aqui
const EMAIL_POR_RODADA = 60; // envio aos poucos (a cada 15 min) para não cair no spam
const EMAIL_POR_DIA = 95;     // plano grátis da Resend: 100 e-mails por dia (dia UTC); o resto fica na fila para o dia seguinte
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
    env.DB.prepare('CREATE TABLE IF NOT EXISTS inbox (id INTEGER PRIMARY KEY AUTOINCREMENT, sid TEXT UNIQUE, at TEXT NOT NULL, de TEXT NOT NULL, body TEXT, media TEXT, kind TEXT, lido INTEGER DEFAULT 0)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_inbox_de ON inbox(de)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS ofertas (code TEXT PRIMARY KEY, campaign_id INTEGER, phone TEXT, nome TEXT, label TEXT NOT NULL, inicio TEXT NOT NULL, fim TEXT NOT NULL, used_at TEXT, used_by TEXT, created_at TEXT, lang TEXT)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_ofertas_phone ON ofertas(phone)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS contatos (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT, email TEXT UNIQUE, phone TEXT, origem TEXT, pedidos INTEGER, gasto REAL, ultimo_pedido TEXT, lang TEXT, created_at TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS compras (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, quem TEXT, role TEXT, itens TEXT NOT NULL, obs TEXT, n INTEGER, status TEXT DEFAULT \'nova\', done_at TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS imagens (id TEXT PRIMARY KEY, nome TEXT, mime TEXT NOT NULL, data TEXT NOT NULL, bytes INTEGER, created_at TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS acessos (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL, funcao TEXT NOT NULL, pin_h TEXT UNIQUE NOT NULL, tel TEXT, ativo INTEGER DEFAULT 1, created_at TEXT, ultimo TEXT)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS escala (semana TEXT PRIMARY KEY, dados TEXT NOT NULL, updated_at TEXT)'),
  ]);
  // colunas novas (v3): uma por vez, ignora se já existe
  for (const sql of ['ALTER TABLE outbox ADD COLUMN media TEXT', 'ALTER TABLE outbox ADD COLUMN sid TEXT', 'ALTER TABLE outbox ADD COLUMN dlv TEXT',
    'ALTER TABLE outbox ADD COLUMN send_after TEXT', 'ALTER TABLE outbox ADD COLUMN segs INTEGER',
    'ALTER TABLE campaigns ADD COLUMN media TEXT', 'ALTER TABLE campaigns ADD COLUMN send_after TEXT',
    'ALTER TABLE campaigns ADD COLUMN oferta_label TEXT', 'ALTER TABLE campaigns ADD COLUMN oferta_inicio TEXT', 'ALTER TABLE campaigns ADD COLUMN oferta_fim TEXT']) {
    try { await env.DB.prepare(sql).run(); } catch (e) {}
  }
  try { await env.DB.prepare('CREATE INDEX IF NOT EXISTS idx_outbox_sid ON outbox(sid)').run(); } catch (e) {}
  try {
    await env.DB.prepare("UPDATE rewards SET expires_at=?1 WHERE type='brigadeiro' AND used_at IS NULL AND expires_at > ?1 AND phone IN (SELECT phone FROM signups WHERE table_no IS NULL OR table_no = '' OR table_no = '900' OR ref_by IS NOT NULL)").bind(new Date().toISOString()).run();
    const ja = await env.DB.prepare("SELECT value FROM settings WHERE key='migr_c5_reenvio'").first();
    if (!ja) {
      await env.DB.batch([
        env.DB.prepare("UPDATE outbox SET status='pending', err=NULL, sent_at=NULL, send_after='2026-12-07T15:31:00.000Z' WHERE campaign_id=5 AND channel='email' AND ((status='failed' AND err LIKE '%daily email sending quota%') OR (status='sent' AND sent_at >= '2026-12-06T17:45:00' AND sent_at < '2026-12-06T18:00:00'))"),
        env.DB.prepare("UPDATE campaigns SET status='enviando' WHERE id=5"),
        env.DB.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('migr_c5_reenvio', '1', ?1)").bind(new Date().toISOString()),
      ]);
    }
  } catch (e) { console.log('migr_c5', e && e.message); }
  pronto = true;
}

// ---------------- SMS: partes, acentos, imagem ----------------
// Alfabeto GSM-7 (o "normal" do SMS). Qualquer caractere fora dele faz a mensagem inteira virar Unicode (67 letras por parte).
const GSM = new Set('@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà'.split(''));
const GSM_EXT = new Set('^{}\\[~]|€'.split(''));
function partesSms(t) {
  const s = [...String(t || '')];
  const gsm = s.every(c => GSM.has(c) || GSM_EXT.has(c));
  const len = gsm ? s.reduce((a, c) => a + (GSM_EXT.has(c) ? 2 : 1), 0) : s.length;
  const partes = !len ? 0 : gsm ? (len <= 160 ? 1 : Math.ceil(len / 153)) : (len <= 70 ? 1 : Math.ceil(len / 67));
  return { gsm, len, partes };
}
// Tira só o que não é GSM: "ã" vira "a", aspas curvas viram retas. Emoji continua (aí não adianta).
function semAcento(t) {
  return [...String(t || '')].map(c => {
    if (GSM.has(c) || GSM_EXT.has(c)) return c;
    const troca = { '‘': "'", '’': "'", '“': '"', '”': '"', '–': '-', '—': '-', '…': '...', '•': '-', ' ': ' ', 'ç': 'c', 'º': 'o', 'ª': 'a' }[c];
    if (troca) return troca;
    const d = c.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return d && [...d].every(x => GSM.has(x)) ? d : c;
  }).join('');
}
const REGRAS_PADRAO = { sms_mes: 3, sem_acento: true };
async function lerRegras(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key='regras'").first();
  let s = {}; try { s = r ? JSON.parse(r.value) : {}; } catch (e) {}
  return { ...REGRAS_PADRAO, ...s };
}
async function salvarRegras(env, b) {
  const a = await lerRegras(env);
  if (b.sms_mes != null) a.sms_mes = Math.max(1, Math.min(10, Math.round(Number(b.sms_mes) || 3)));
  if (typeof b.sem_acento === 'boolean') a.sem_acento = b.sem_acento;
  await env.DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES ('regras', ?1, ?2) ON CONFLICT(key) DO UPDATE SET value=?1, updated_at=?2")
    .bind(JSON.stringify(a), new Date().toISOString()).run();
  return a;
}
// Texto final do SMS: com imagem (MMS) vai como está; sem imagem, tira acento se a regra mandar
const textoSms = (t, media, regras) => (!media && regras.sem_acento) ? semAcento(t) : String(t || '');
// Foto: nome de uma foto pronta do site, ou id de uma imagem enviada pelo painel
const fotoValida = f => FOTOS.includes(f) || /^i[a-z0-9]{6,20}$/.test(String(f || ''));
const fotoUrl = f => FOTOS.includes(f) ? `${SITE}/img/email/${f}.jpg` : /^i[a-z0-9]{6,20}$/.test(String(f || '')) ? `${SELF}/pub/img/${f}.jpg` : '';
async function twilio(env, { to, body, media }) {
  const p = new URLSearchParams({ To: to, MessagingServiceSid: TWILIO_MSID, Body: body, StatusCallback: `${SELF}/twilio/status` });
  if (media) p.append('MediaUrl', fotoUrl(media));
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_SID}/Messages.json`, {
    method: 'POST', headers: { 'Authorization': 'Basic ' + btoa(env.TWILIO_SID + ':' + env.TWILIO_TOKEN), 'Content-Type': 'application/x-www-form-urlencoded' }, body: p });
  let j = {}; try { j = await r.json(); } catch (e) {}
  return { ok: r.ok, st: r.status, sid: j.sid, code: j.code, message: j.message };
}
// Assinatura da Twilio nos webhooks (HMAC-SHA1 da URL + parâmetros em ordem, chave = Auth Token)
async function twilioValido(req, env, params) {
  const sig = req.headers.get('X-Twilio-Signature') || '';
  if (!env.TWILIO_TOKEN || !sig) return false;
  const base = req.url + Object.keys(params).sort().map(k => k + params[k]).join('');
  const k = await crypto.subtle.importKey('raw', enc.encode(env.TWILIO_TOKEN), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const s = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(base)));
  return igual(sig, btoa(String.fromCharCode(...s)));
}
const telE164 = p => { const d = String(p || '').replace(/\D/g, ''); return String(p || '').trim().startsWith('+') ? '+' + d : (d.length === 10 ? '+1' + d : '+' + d); };
let saldoCache = null;
async function saldoTwilio(env) {
  if (!canais(env).sms) return null;
  if (saldoCache && saldoCache.ate > Date.now()) return saldoCache.v;
  try {
    const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_SID}/Balance.json`, { headers: { 'Authorization': 'Basic ' + btoa(env.TWILIO_SID + ':' + env.TWILIO_TOKEN) } });
    const j = await r.json();
    const v = r.ok ? { saldo: Number(j.balance), moeda: j.currency } : null;
    saldoCache = { v, ate: Date.now() + 5 * 60 * 1000 };
    return v;
  } catch (e) { return null; }
}

// ---------------- sessão ----------------
// Cookie: exp.role.uid.sig  (uid 0 = senha do dono ou PIN antigo do garçom; >0 = login criado em Acessos)
const FUNCAO_ROLE = { garcom: 'g', cozinha: 'c' };
const pinHash = (env, pin) => hmac(env.PAINEL_SENHA, 'pin:' + pin);
async function sessao(req, env) {
  const c = (req.headers.get('Cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '='));
  if (!c || !env.PAINEL_SENHA) return null;
  const parts = c.slice(COOKIE.length + 1).split('.');
  const [exp, role] = parts, uid = parts.length === 4 ? parts[2] : '0', sig = parts[parts.length - 1];
  if (!exp || !sig || !['d', 'g', 'c'].includes(role) || !/^\d+$/.test(uid) || Number(exp) < Date.now()) return null;
  const msg = parts.length === 4 ? `painel:${exp}:${role}:${uid}` : `painel:${exp}:${role}`;
  if (!igual(sig, await hmac(env.PAINEL_SENHA, msg))) return null;
  if (uid === '0') return { role, uid: 0, nome: role === 'd' ? 'Dono' : '' };
  const a = await env.DB.prepare('SELECT id, nome, funcao, ativo FROM acessos WHERE id=?1').bind(Number(uid)).first();
  if (!a || !a.ativo || FUNCAO_ROLE[a.funcao] !== role) return null; // desativado = sai na hora
  return { role, uid: a.id, nome: a.nome };
}
async function login(req, env) {
  if (!env.PAINEL_SENHA) return json({ erro: 'sem_senha' }, 503);
  const ip = req.headers.get('CF-Connecting-IP') || 'x';
  const t = tentativas.get(ip);
  if (t && t.n >= 6 && t.ate > Date.now()) return json({ erro: 'espere' }, 429);
  let body = {}; try { body = await req.json(); } catch (e) {}
  const s = String(body.senha || '').trim();
  let role = igual(s, env.PAINEL_SENHA) ? 'd' : (env.GARCOM_PIN && igual(s, env.GARCOM_PIN)) ? 'g' : null, uid = 0, nome = '';
  if (!role && /^\d{4,8}$/.test(s)) {
    const a = await env.DB.prepare('SELECT id, nome, funcao FROM acessos WHERE pin_h=?1 AND ativo=1').bind(await pinHash(env, s)).first();
    if (a && FUNCAO_ROLE[a.funcao]) {
      role = FUNCAO_ROLE[a.funcao]; uid = a.id; nome = a.nome;
      await env.DB.prepare('UPDATE acessos SET ultimo=?1 WHERE id=?2').bind(new Date().toISOString(), a.id).run();
    }
  }
  if (!role) {
    const n = (t && t.ate > Date.now() ? t.n : 0) + 1;
    tentativas.set(ip, { n, ate: Date.now() + 10 * 60 * 1000 });
    await new Promise(r => setTimeout(r, 600));
    return json({ erro: 'senha' }, 401);
  }
  tentativas.delete(ip);
  const exp = Date.now() + DIAS_SESSAO * 864e5;
  const sig = await hmac(env.PAINEL_SENHA, `painel:${exp}:${role}:${uid}`);
  return json({ ok: true, role, nome }, 200, { 'Set-Cookie': `${COOKIE}=${exp}.${role}.${uid}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DIAS_SESSAO * 86400}` });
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
  sms_missyou: { on: true, dias: 20, oferta: 'Entrada grátis (2ª chance)', validade: 7, txt: {
    en: 'Samba Brazil: {nome}, your free appetizer expired, but here is one more chance! Valid for 7 days. Show this QR to your server: {oferta} Reply STOP to opt out.',
    pt: 'Samba Brazil: {nome}, sua entrada grátis venceu, mas aqui vai mais uma chance! Vale por 7 dias. Mostre o QR ao garçom: {oferta} Responda STOP para sair.',
    es: 'Samba Brazil: {nome}, tu entrada gratis venció, ¡pero aquí tienes otra oportunidad! Válida por 7 días. Muestra el QR a tu mesero: {oferta} Responde STOP para salir.' } },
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
    if (typeof n.midia === 'string') atual[k].midia = fotoValida(n.midia) ? n.midia : '';
    if (typeof n.oferta === 'string') atual[k].oferta = n.oferta.trim().slice(0, 80);
    if (n.validade != null) atual[k].validade = Math.max(1, Math.min(60, Math.round(Number(n.validade) || 7)));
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
  const [s, r, m, v, c, o, ib, im, cd, oo, of, ol] = await env.DB.batch([
    env.DB.prepare('SELECT id, created_at, name, phone, email, bday, consent, table_no, lang, code, expires_at, redeemed_at, redeemed_by, ref_by, valid_from FROM signups ORDER BY id DESC'),
    env.DB.prepare('SELECT id, phone, type, label, created_at, expires_at, used_at, source FROM rewards ORDER BY id DESC'),
    env.DB.prepare('SELECT id, created_at, to_email, kind, ok, status FROM mail_log ORDER BY id DESC LIMIT 500'),
    env.DB.prepare('SELECT phone, at, kind FROM visits ORDER BY id DESC LIMIT 5000'),
    env.DB.prepare('SELECT * FROM campaigns ORDER BY id DESC LIMIT 50'),
    env.DB.prepare("SELECT id, campaign_id, channel, auto, status, phone, to_addr, sent_at, created_at, dlv, media, segs, err, send_after, CASE WHEN channel='sms' THEN body END AS body FROM outbox WHERE created_at > ?1 ORDER BY id DESC LIMIT 3000").bind(new Date(Date.now() - 62 * 864e5).toISOString()),
    env.DB.prepare('SELECT id, at, de, body, media, kind, lido FROM inbox ORDER BY id DESC LIMIT 500'),
    env.DB.prepare('SELECT id, nome, bytes, created_at FROM imagens ORDER BY created_at DESC LIMIT 60'),
    env.DB.prepare("SELECT campaign_id, SUM(dlv='delivered') AS entregues, SUM(dlv IN ('undelivered','failed')) AS nao_entregues FROM outbox WHERE campaign_id IS NOT NULL GROUP BY campaign_id"),
    env.DB.prepare("SELECT addr, channel, at FROM optouts ORDER BY at DESC"),
    env.DB.prepare("SELECT campaign_id, COUNT(*) AS total, SUM(used_at IS NOT NULL) AS usadas FROM ofertas WHERE campaign_id IS NOT NULL GROUP BY campaign_id"),
    env.DB.prepare("SELECT code, campaign_id, phone, nome, label, inicio, fim, used_at FROM ofertas WHERE used_at IS NOT NULL OR fim > ?1 ORDER BY created_at DESC LIMIT 1000").bind(new Date(Date.now() - 62 * 864e5).toISOString()),
  ]);
  const ent = {}; cd.results.forEach(x => ent[x.campaign_id] = x);
  const ofc = {}; of.results.forEach(x => ofc[x.campaign_id] = x);
  c.results.forEach(x => { x.entregues = (ent[x.id] || {}).entregues || 0; x.nao_entregues = (ent[x.id] || {}).nao_entregues || 0; x.vieram = (ofc[x.id] || {}).usadas || 0; });
  return { agora: new Date().toISOString(), clientes: s.results, premios: r.results, emails: m.results, visitas: v.results,
    campanhas: c.results, envios: o.results, auto: await lerAuto(env), canais: canais(env), regras: await lerRegras(env),
    inbox: ib.results, imagens: im.results, optouts: oo.results, ofertas: ol.results, saldo: await saldoTwilio(env),
    contatos: (await env.DB.prepare("SELECT id, nome, email, phone, origem, pedidos, gasto, ultimo_pedido FROM contatos ORDER BY ultimo_pedido DESC").all()).results };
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
// ---------------- fidelidade: brigadeiro do cadastro + carimbos ----------------
// Cadastro vale 1 carimbo. 5º carimbo = bebida grátis, 10º = entrada grátis; depois o cartão recomeça.
const CARIMBOS = { bebida: { a: 5, label: '🥤 Bebida grátis (5º carimbo)' }, entrada: { a: 10, label: '🍤 Entrada grátis (10º carimbo)' } };
const DIAS_PREMIO = 60;
const CARIMBOS_DESDE = '2026-12-06'; // programa de carimbos começou aqui; visitas antes disso (testes) não contam
const fimDoDiaNY = () => { const p = nyParts(); return new Date(Date.now() + (24 - (Number(p.hour) % 24)) * 3600e3).toISOString(); };
const paraData = v => { const t = String(v || ''); return new Date(/^\d{4}-\d\d-\d\d \d/.test(t) ? t.replace(' ', 'T') + 'Z' : t); };
const diaNY = iso => { const d = paraData(iso); if (isNaN(d)) return ''; const p = nyParts(d); return `${p.year}-${p.month}-${p.day}`; };
async function carimbos(env, phone) {
  const v = await env.DB.prepare('SELECT COUNT(*) AS n FROM visits WHERE phone = ?1 AND day >= ?2').bind(phone, CARIMBOS_DESDE).first();
  return (v ? v.n : 0) + 1;
}
async function garantirPremios(env, c) {
  if (!c || !c.phone) return;
  try {
    const agora = new Date().toISOString();
    const ja = (await env.DB.prepare("SELECT type, COUNT(*) AS n FROM rewards WHERE phone = ?1 AND type IN ('brigadeiro','carimbo_bebida','carimbo_entrada') GROUP BY type").bind(c.phone).all()).results;
    const tem = t => (ja.find(x => x.type === t) || { n: 0 }).n;
    const novos = [];
    // brigadeiro só para quem se cadastrou pelo QR da mesa (o cardápio manda table_no); não vale pelo site, convite de amigo ou e-mail
    if (!tem('brigadeiro') && !c.ref_by && c.table_no != null && String(c.table_no) !== '' && String(c.table_no) !== '900' && diaNY(c.created_at) === hojeNY())
      novos.push(['brigadeiro', '🍫 Brigadeiro de boas-vindas', fimDoDiaNY(), 'fid:brigadeiro:' + c.phone]);
    const n = await carimbos(env, c.phone);
    const ganhouBebida = Math.floor((n + 5) / 10), ganhouEntrada = Math.floor(n / 10);
    const ate = new Date(Date.now() + DIAS_PREMIO * 864e5).toISOString();
    for (let i = tem('carimbo_bebida'); i < ganhouBebida; i++) novos.push(['carimbo_bebida', CARIMBOS.bebida.label, ate, `fid:carimbo_bebida:${c.phone}:${i + 1}`]);
    for (let i = tem('carimbo_entrada'); i < ganhouEntrada; i++) novos.push(['carimbo_entrada', CARIMBOS.entrada.label, ate, `fid:carimbo_entrada:${c.phone}:${i + 1}`]);
    if (novos.length) await env.DB.batch(novos.map(([t, l, e, src]) => env.DB.prepare('INSERT OR IGNORE INTO rewards (phone, type, label, created_at, expires_at, source) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(c.phone, t, l, agora, e, src)));
  } catch (e) { console.log('garantirPremios', e && e.message); return { erro: String(e && e.message) }; }
}
async function cupomDoBanco(env, c) {
  await garantirPremios(env, c);
  const agora = Date.now();
  const status = c.redeemed_at ? 'used' : agora < new Date(c.valid_from || c.created_at) ? 'not_yet' : agora > new Date(c.expires_at) ? 'expired' : 'valid';
  const ref = c.ref_by ? await env.DB.prepare('SELECT name FROM signups WHERE code = ?1').bind(c.ref_by).first() : null;
  const rw = (await env.DB.prepare('SELECT id, label, expires_at FROM rewards WHERE phone = ?1 AND used_at IS NULL AND expires_at > ?2').bind(c.phone, new Date().toISOString()).all()).results;
  const of = (await env.DB.prepare('SELECT * FROM ofertas WHERE phone = ?1 AND used_at IS NULL AND fim > ?2 ORDER BY inicio').bind(c.phone, new Date().toISOString()).all()).results
    .map(o => ({ code: o.code, label: o.label, inicio: o.inicio, fim: o.fim, status: statusOferta(o) }));
  return { status, code: c.code, name: c.name, phone_end: String(c.phone || '').slice(-4), valid_from: c.valid_from || c.created_at, expires_at: c.expires_at, redeemed_at: c.redeemed_at, ref_name: ref && ref.name, rewards: rw, ofertas: of };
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
    row.visitas = v.n; row.ultima_visita = v.ultima; row.visitou_hoje = v.ultima === hojeNY(); row.carimbos = await carimbos(env, s.phone);
  }
  return rows;
}
async function garcom(req, env, p, role) {
  let b = {}; try { b = await req.json(); } catch (e) {}
  if (p === '/api/g/buscar') {
    const q = String(b.q || '').trim();
    if (!q) return json({ rows: [] });
    const mo = q.match(/\/o\/\?([A-Za-z0-9]{5})/) || q.match(/^([A-Za-z0-9]{5})$/);
    if (mo) {
      const o = await env.DB.prepare('SELECT * FROM ofertas WHERE code = ?1').bind(mo[1].toUpperCase()).first();
      if (o) return json({ rows: [await ofertaDoBanco(env, o)] });
    }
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
  if (p === '/api/g/oferta') {
    const code = String(b.code || '').toUpperCase(), agora = new Date().toISOString();
    const r = await env.DB.prepare('UPDATE ofertas SET used_at=?1, used_by=?2 WHERE code=?3 AND used_at IS NULL AND inicio<=?1 AND fim>=?1').bind(agora, role, code).run();
    const o = await env.DB.prepare('SELECT * FROM ofertas WHERE code = ?1').bind(code).first();
    if (!o) return json({ ok: false, status: 'not_found' }, 404);
    if (r.meta.changes) { await registrarVisita(env, o.phone, 'oferta', code, role); return json({ ok: true, label: o.label, nome: o.nome }); }
    return json({ ok: false, status: statusOferta(o), label: o.label, nome: o.nome });
  }
  if (p === '/api/g/visita') {
    const s = await env.DB.prepare('SELECT phone, name, created_at FROM signups WHERE code = ?1').bind(String(b.code || '')).first();
    if (!s) return json({ ok: false, erro: 'nao_achou' }, 404);
    const nova = await registrarVisita(env, s.phone, 'visita', b.code, role);
    const v = await env.DB.prepare('SELECT COUNT(*) AS n FROM visits WHERE phone = ?1').bind(s.phone).first();
    await garantirPremios(env, s);
    const novos = (await env.DB.prepare("SELECT label FROM rewards WHERE phone = ?1 AND used_at IS NULL AND expires_at > ?2 AND type LIKE 'carimbo_%' AND created_at > ?3").bind(s.phone, new Date().toISOString(), new Date(Date.now() - 60e3).toISOString()).all()).results;
    return json({ ok: true, nova, visitas: v.n, carimbos: await carimbos(env, s.phone), nome: s.name, novos: nova ? novos.map(x => x.label) : [] });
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
    .replace(/\{link\}/g, linkCupom(c.code)).replace(/\{dias\}/g, extra.dias != null ? extra.dias : '')
    .replace(/\s?\{oferta\}/g, extra.oferta ? ' ' + linkOferta(extra.oferta) : '');
}
const lingua = c => ['en', 'pt', 'es'].includes(c.lang) ? c.lang : 'en';
async function enfileirar(env, itens) {
  if (!itens.length) return 0;
  const agora = new Date().toISOString(), mes = mesNY();
  let n = 0;
  for (let i = 0; i < itens.length; i += 50) {
    const res = await env.DB.batch(itens.slice(i, i + 50).map(x => env.DB.prepare(
      'INSERT OR IGNORE INTO outbox (created_at, campaign_id, auto, channel, phone, to_addr, subject, body, status, month, dedupe, media, send_after) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,\'pending\',?9,?10,?11,?12)')
      .bind(agora, x.campaign_id || null, x.auto || null, x.channel, x.phone || null, x.to, x.subject || null, x.body, mes, x.dedupe || null, x.media || null, x.send_after || null)));
    n += res.reduce((a, r) => a + (r.meta.changes || 0), 0);
  }
  return n;
}
const FOTOS = ['picanha', 'feijoada', 'pudim', 'moqueca', 'hero-mesa', 'parmegiana', 'paodequeijo'];
const EM = {
  en: { menu: 'See the menu', dir: 'Directions', sair: 'Unsubscribe', cup: 'Your free appetizer', ate: 'valid until', abrir: 'Open my coupon (QR)', qr: 'Show my QR to the server', hor: 'Open daily 12pm–10pm', loc: 'en-US' },
  pt: { menu: 'Ver o cardápio', dir: 'Como chegar', sair: 'Cancelar inscrição', cup: 'Sua entrada grátis', ate: 'vale até', abrir: 'Abrir meu cupom (QR)', qr: 'Mostrar meu QR ao garçom', hor: 'Todos os dias, 12h às 22h', loc: 'pt-BR' },
  es: { menu: 'Ver el menú', dir: 'Cómo llegar', sair: 'Darse de baja', cup: 'Tu entrada gratis', ate: 'válida hasta', abrir: 'Abrir mi cupón (QR)', qr: 'Mostrar mi QR al mesero', hor: 'Todos los días, 12pm a 10pm', loc: 'es-US' },
};
// Texto do e-mail = mesmo texto do SMS, sem o "Samba Brazil:" do começo e sem a linha do STOP
const limparParaEmail = t => String(t || '').replace(/^\s*Samba Brazil:\s*/i, '')
  .replace(/\s*(Reply STOP to opt out|Responda STOP para sair|Responde STOP para salir)[^\n]*$/i, '').trim();
function emailHtml(env, o) {
  const t = EM[o.lang] || EM.en;
  const corpo = limparParaEmail(o.corpo).replace(o.oferta && o.oferta.code ? linkOferta(o.oferta.code) : '\u0000', '').replace(/[ \t]+\n/g, '\n').trim();
  const linkar = h => h.replace(/(https?:\/\/)?(sambabrazilmiami\.com\/[^\s<]*[^\s<.,;!?)])/g, (m, pr, u) => `<a href="https://${u}" style="color:#8a5a12;font-weight:bold">${u}</a>`);
  const paragrafos = esc(corpo).split(/\n{2,}/).map(p => `<p style="margin:0 0 16px;font-size:17px;line-height:1.6;color:#2b2620">${linkar(p.replace(/\n/g, '<br>'))}</p>`).join('');
  const foto = fotoValida(o.foto) ? `<tr><td><img src="${fotoUrl(o.foto)}" width="560" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>` : '';
  let cupom = '';
  if (o.code && o.ate) {
    const d = new Date(o.ate).toLocaleDateString(t.loc, { month: 'long', day: 'numeric', timeZone: TZ });
    cupom = `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 18px"><tr><td style="border:2px dashed #d4a24c;border-radius:14px;padding:16px;text-align:center;background:#fffaf0">
      <div style="font-size:13px;color:#8a6a2a;text-transform:uppercase;letter-spacing:1px">${esc(t.cup)}</div>
      <div style="font:700 26px Helvetica,Arial,sans-serif;color:#1a1307;letter-spacing:2px;margin:6px 0">${esc(o.code)}</div>
      <div style="font-size:14px;color:#6b6257">${esc(t.ate)} ${esc(d)}</div>
      <a href="${linkCupom(o.code)}" style="display:inline-block;margin-top:12px;background:#121212;color:#f0c873;text-decoration:none;padding:11px 18px;border-radius:10px;font-weight:bold;font-size:15px">${esc(t.abrir)}</a></td></tr></table>`;
  }
  if (o.oferta && o.oferta.code) {
    const f = d => new Date(d).toLocaleString(t.loc, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: TZ });
    cupom += `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:8px 0 18px"><tr><td style="border:2px dashed #d4a24c;border-radius:14px;padding:16px;text-align:center;background:#fffaf0">
      <div style="font:700 22px Georgia,serif;color:#1a1307;margin:2px 0 6px">${esc(o.oferta.label)}</div>
      <div style="font-size:14px;color:#6b6257">${esc(t.ate)} ${esc(f(o.oferta.fim))}</div>
      <a href="${linkOferta(o.oferta.code)}" style="display:inline-block;margin-top:12px;background:#121212;color:#f0c873;text-decoration:none;padding:11px 18px;border-radius:10px;font-weight:bold;font-size:15px">${esc(t.qr)}</a></td></tr></table>`;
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
<div style="margin:6px 0 10px">${btn(SITE + '/menu/?src=email', esc(t.menu))}${btn(mapa, esc(t.dir), true)}</div>
</td></tr>
<tr><td style="padding:18px 26px 22px;background:#faf6ef;border-top:1px solid #efe6d8;font-size:13px;line-height:1.6;color:#6b6257">
<b style="color:#2b2620">Samba Brazil Restaurant</b><br>7438 Collins Ave, Miami Beach, FL 33141<br>${esc(t.hor)}<br>
<a href="https://instagram.com/sambabrazilmb" style="color:#8a6a2a">Instagram @sambabrazilmb</a></td></tr>
<tr><td style="padding:12px 26px 18px;font-size:11px;color:#9a9184;text-align:center"><a href="${o.unsub}" style="color:#9a9184">${esc(t.sair)}</a></td></tr>
</table></td></tr></table></body></html>`;
}
// meta do e-mail na fila: "[pt|foto|SAMBA-XXXX|validade] assunto"
const metaEmail = (l, foto, c, mostrarCupom, oferta) => {
  const ativo = mostrarCupom && c && c.code && !c.redeemed_at && new Date(c.expires_at) > Date.now();
  return `[${l}|${fotoValida(foto) ? foto : ''}|${ativo ? c.code : ''}|${ativo ? c.expires_at : ''}|${oferta || ''}] `;
};
const lerMeta = sub => {
  const m = String(sub || '').match(/^\[(en|pt|es)\|([^|]*)\|([^|]*)\|([^|\]]*)(?:\|([^\]]*))?\]\s*/) || String(sub || '').match(/^\[(en|pt|es)\]\s*/);
  return m ? { lang: m[1], foto: m[2] || '', code: m[3] || '', ate: m[4] || '', oferta: m[5] || '', assunto: String(sub).slice(m[0].length) } : { lang: 'en', foto: '', code: '', ate: '', oferta: '', assunto: sub };
};
async function linkSair(env, addr) {
  const t = (await hmac(env.PAINEL_SENHA || 'x', 'sair:' + addr)).slice(0, 24);
  return `${SELF}/sair?e=${encodeURIComponent(addr)}&t=${t}`;
}
let SELF = 'https://samba-painel.rrenanpedroberg.workers.dev';

async function enviarLote(env) {
  const can = canais(env);
  const hora = horaNY(), smsHorario = hora >= 8 && hora < 21;
  const { results } = await env.DB.prepare("SELECT * FROM outbox WHERE status='pending' AND (send_after IS NULL OR send_after <= ?2) ORDER BY id LIMIT ?1").bind(LOTE * 3, new Date().toISOString()).all();
  if (!results.length) return { enviados: 0 };
  const optouts = new Set((await env.DB.prepare('SELECT addr FROM optouts').all()).results.map(r => r.addr));
  const regras = await lerRegras(env);
  const mes = mesNY();
  const usados = {};
  for (const r of (await env.DB.prepare("SELECT phone, COUNT(*) AS n FROM outbox WHERE channel='sms' AND status='sent' AND month=?1 AND (auto IS NULL OR auto != 'resposta') GROUP BY phone").bind(mes).all()).results) usados[r.phone] = r.n;
  let chamadas = 0, enviados = 0;
  const marcar = (id, status, err) => env.DB.prepare('UPDATE outbox SET status=?1, sent_at=?2, err=?3, month=?5 WHERE id=?4').bind(status, new Date().toISOString(), err || null, id, mes).run();
  const emails = [];
  const diaUTC = new Date().toISOString().slice(0, 10) + 'T00:00:00.000Z';
  const jaHoje = ((await env.DB.prepare("SELECT COUNT(*) AS n FROM outbox WHERE channel='email' AND status='sent' AND sent_at >= ?1").bind(diaUTC).first()) || {}).n || 0;
  const cotaEmail = Math.max(0, EMAIL_POR_DIA - jaHoje);
  for (const m of results) {
    if (chamadas >= LOTE) break;
    if (optouts.has(m.to_addr)) { await marcar(m.id, 'skipped', 'optout'); continue; }
    if (m.channel === 'sms') {
      if (!can.sms || !smsHorario) continue; // espera Twilio / horário
      if ((usados[m.phone] || 0) >= regras.sms_mes) { await marcar(m.id, 'skipped', 'limite_mes'); continue; }
      chamadas++;
      const body = textoSms(m.body, m.media, regras);
      const r = await twilio(env, { to: m.to_addr, body, media: m.media });
      if (r.ok) {
        usados[m.phone] = (usados[m.phone] || 0) + 1; enviados++;
        await env.DB.prepare("UPDATE outbox SET status='sent', sent_at=?1, sid=?2, segs=?3, dlv='queued', body=?4, month=?6 WHERE id=?5")
          .bind(new Date().toISOString(), r.sid || null, m.media ? 0 : partesSms(body).partes, body, m.id, mes).run();
      }
      else if (r.st === 401 || r.code === 20003) { break; } // credencial errada: deixa na fila
      else {
        if (r.code === 21610) await env.DB.prepare('INSERT OR IGNORE INTO optouts (addr, channel, at) VALUES (?1, \'sms\', ?2)').bind(m.to_addr, new Date().toISOString()).run();
        await marcar(m.id, 'failed', String(r.code || r.st) + ' ' + String(r.message || '').slice(0, 120));
      }
    } else if (m.channel === 'email') {
      if (!can.email || emails.length >= Math.min(EMAIL_POR_RODADA, cotaEmail)) continue;
      emails.push(m);
    }
  }
  for (let i = 0; i < emails.length && chamadas < LOTE; i += 100) {
    const grupo = emails.slice(i, i + 100);
    chamadas++;
    const ofs = {};
    const cods = grupo.map(m => lerMeta(m.subject).oferta).filter(Boolean);
    if (cods.length) (await env.DB.prepare(`SELECT code, label, inicio, fim FROM ofertas WHERE code IN (${cods.map((_, i) => '?' + (i + 1)).join(',')})`).bind(...cods).all()).results.forEach(o => ofs[o.code] = o);
    const payload = await Promise.all(grupo.map(async m => {
      const mt = lerMeta(m.subject);
      const unsub = await linkSair(env, m.to_addr);
      return { from: EMAIL_FROM, reply_to: EMAIL_RESPOSTA, to: [m.to_addr], subject: mt.assunto, html: emailHtml(env, { corpo: m.body, titulo: mt.assunto, lang: mt.lang, unsub, foto: mt.foto, code: mt.code, ate: mt.ate, oferta: ofs[mt.oferta] || null }), text: limparParaEmail(m.body) + '\n\n' + unsub,
        headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } };
    }));
    const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (r.status === 401 || r.status === 403 || r.status === 429) break; // chave errada ou limite diário da Resend: deixa na fila
    const ok = r.ok; let err = ''; if (!ok) { try { err = JSON.stringify(await r.json()).slice(0, 150); } catch (e) { err = String(r.status); } }
    for (const m of grupo) { await marcar(m.id, ok ? 'sent' : 'failed', ok ? null : err); if (ok) enviados++; }
  }
  // atualiza contadores das campanhas
  await env.DB.prepare(`UPDATE campaigns SET
    sent=(SELECT COUNT(*) FROM outbox o WHERE o.campaign_id=campaigns.id AND o.status='sent'),
    failed=(SELECT COUNT(*) FROM outbox o WHERE o.campaign_id=campaigns.id AND o.status='failed'),
    skipped=(SELECT COUNT(*) FROM outbox o WHERE o.campaign_id=campaigns.id AND o.status='skipped'),
    status=CASE WHEN (SELECT COUNT(*) FROM outbox o WHERE o.campaign_id=campaigns.id AND o.status='pending')=0 THEN 'enviada'
      WHEN send_after IS NOT NULL AND send_after > ?1 THEN 'agendada' ELSE 'enviando' END
    WHERE status != 'enviada'`).bind(new Date().toISOString()).run();
  return { enviados };
}

// Automações: decide quem recebe SMS hoje (só entra na fila; o envio respeita horário e limite)
async function rodarAutomacoes(env) {
  if (!canais(env).sms) return { fila: 0, motivo: 'sem_twilio' };
  const auto = await lerAuto(env);
  const agora = Date.now(), hoje = hojeNY(), ano = hoje.slice(0, 4), mmdd = hoje.slice(5);
  const { results: C } = await env.DB.prepare('SELECT * FROM signups WHERE consent = 1').all();
  const desde = new Date(agora - 3 * 864e5).toISOString(); // não manda boas-vindas para cadastro antigo quando ligar
  const itens = [], segunda = [];
  const sms = (c, key, extra) => ({ channel: 'sms', auto: key, phone: c.phone, to: c.phone.startsWith('+') ? c.phone : '+1' + c.phone.replace(/\D/g, ''),
    body: preencher(auto[key].txt[lingua(c)], c, extra), media: auto[key].midia || null, dedupe: `${key}:${c.phone}:${extra.chave || ''}` });
  for (const c of C) {
    if (auto.sms_welcome.on && c.created_at >= desde) itens.push(sms(c, 'sms_welcome', { chave: c.code }));
    if (auto.sms_reminder.on && !c.redeemed_at) {
      const faltam = Math.ceil((new Date(c.expires_at) - agora) / 864e5);
      if (faltam > 0 && faltam <= auto.sms_reminder.dias && new Date(c.valid_from || c.created_at) < agora) itens.push(sms(c, 'sms_reminder', { chave: c.code, dias: faltam }));
    }
    if (auto.sms_birthday.on && c.bday && c.bday.slice(5) === mmdd) itens.push(sms(c, 'sms_birthday', { chave: ano }));
    if (auto.sms_missyou.on && !c.redeemed_at) {
      const passou = (agora - new Date(c.expires_at)) / 864e5;
      if (passou >= auto.sms_missyou.dias && passou < auto.sms_missyou.dias + 7) segunda.push(c);
    }
  }
  // 2ª chance: cria um QR novo (uma vez por pessoa) e manda junto
  if (segunda.length) {
    const ja = new Set((await env.DB.prepare("SELECT dedupe FROM outbox WHERE auto='sms_missyou'").all()).results.map(r => r.dedupe));
    const novos = segunda.filter(c => !ja.has(`sms_missyou:${c.phone}:${c.code}`));
    const a = auto.sms_missyou;
    const cods = a.oferta && novos.length ? await criarOfertas(env, novos, { label: a.oferta, inicio: new Date(agora).toISOString(), fim: new Date(agora + (a.validade || 7) * 864e5).toISOString() }, null) : {};
    for (const c of novos) {
      const it = sms(c, 'sms_missyou', { chave: c.code, oferta: cods[c.phone] || '' });
      if (a.oferta) it.body = preencher(comOferta(a.txt[lingua(c)]), c, { oferta: cods[c.phone] || '' });
      itens.push(it);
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
async function publico(env, grupo, canal, ids) {
  if (grupo === 'site') {
    if (canal !== 'email') return [];
    const { results } = await env.DB.prepare(`SELECT c.id, c.nome AS name, c.email, c.phone, c.lang, c.created_at FROM contatos c
      WHERE c.email IS NOT NULL AND lower(c.email) NOT IN (SELECT lower(email) FROM signups WHERE email IS NOT NULL)
      AND c.email NOT IN (SELECT addr FROM optouts)`).all();
    return results.map(c => ({ ...c, code: '', consent: 0 }));
  }
  const sel = new Set((Array.isArray(ids) ? ids : []).map(Number));
  const f = grupo === 'manual' ? c => sel.has(Number(c.id)) : (GRUPOS[grupo] || GRUPOS.todos);
  const { results } = await env.DB.prepare('SELECT * FROM signups').all();
  const optouts = new Set((await env.DB.prepare('SELECT addr FROM optouts').all()).results.map(r => r.addr));
  return results.filter(f).filter(c => canal === 'email' ? (c.email && !optouts.has(c.email)) : (c.consent && !optouts.has(telE164(c.phone))));
}
// ---------- ofertas com QR (cada cliente ganha um código, com início, fim e uso único) ----------
const ALF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const novoCodigo = n => { const b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => ALF[x % ALF.length]).join(''); };
const linkOferta = code => `${SITE}/o/?${code}`;
const statusOferta = (o, agora = Date.now()) => o.used_at ? 'used' : agora < new Date(o.inicio) ? 'not_yet' : agora > new Date(o.fim) ? 'expired' : 'valid';
function lerOferta(b) {
  const o = b && b.oferta; if (!o || !o.on) return null;
  const label = String(o.label || '').trim().slice(0, 80);
  const ini = new Date(o.inicio), fim = new Date(o.fim);
  if (!label || isNaN(ini) || isNaN(fim) || fim <= ini) return { erro: 'oferta' };
  return { label, inicio: ini.toISOString(), fim: fim.toISOString() };
}
// Garante o {oferta} no texto: se a pessoa esqueceu, entra antes do "Responda STOP"
function comOferta(t) {
  t = String(t || ''); if (!t.trim() || t.includes('{oferta}')) return t;
  const m = t.match(/\s*(Reply STOP|Responda STOP|Responde STOP)/i);
  return m ? t.slice(0, m.index) + ' {oferta}' + t.slice(m.index) : t + ' {oferta}';
}
async function criarOfertas(env, lista, oferta, campaign_id) {
  const agora = new Date().toISOString(), cods = {};
  const linhas = lista.map(c => { const code = novoCodigo(5); cods[c.phone] = code; return [code, campaign_id, c.phone, c.name || '', oferta.label, oferta.inicio, oferta.fim, agora, c.lang || 'en']; });
  for (let i = 0; i < linhas.length; i += 50) await env.DB.batch(linhas.slice(i, i + 50).map(l => env.DB.prepare(
    'INSERT INTO ofertas (code, campaign_id, phone, nome, label, inicio, fim, created_at, lang) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)').bind(...l)));
  return cods;
}
async function ofertaDoBanco(env, o) {
  const v = await env.DB.prepare('SELECT COUNT(*) AS n, MAX(day) AS ultima FROM visits WHERE phone = ?1').bind(o.phone).first();
  return { tipo: 'oferta', code: o.code, name: o.nome, phone_end: String(o.phone || '').slice(-4), label: o.label, inicio: o.inicio, fim: o.fim,
    used_at: o.used_at, status: statusOferta(o), visitas: v.n, visitou_hoje: v.ultima === hojeNY() };
}

async function campanha(req, env, p) {
  let b = {}; try { b = await req.json(); } catch (e) {}
  const canal = b.canal === 'sms' ? 'sms' : 'email';
  const midia = fotoValida(b.foto) ? b.foto : '';
  if (p === '/api/campanha/contar') return json({ total: (await publico(env, b.grupo, canal, b.ids)).length, canais: canais(env) });
  const oferta = lerOferta(b);
  if (oferta && oferta.erro) return json({ erro: 'oferta' }, 400);
  if (p === '/api/campanha/previa') {
    const l = ['en', 'pt', 'es'].includes(b.lang) ? b.lang : 'pt';
    const pega = o => ((o || {})[l] || '').trim() || ((o || {}).en || '').trim() || ((o || {}).pt || '').trim();
    const c = { name: 'Valentina', code: 'SAMBA-K7QX', expires_at: new Date(Date.now() + 9 * 864e5).toISOString() };
    const corpo = preencher(oferta ? comOferta(pega(b.txt)) : pega(b.txt), c, { oferta: oferta ? 'K7QX2' : '' });
    const html = emailHtml(env, { corpo, titulo: preencher(pega(b.assunto) || b.titulo || '', c), lang: l, unsub: '#', foto: midia,
      code: b.cupom ? c.code : '', ate: c.expires_at, oferta: oferta ? { code: 'K7QX2', ...oferta } : null });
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
    c = c || { name: 'Renan', code: 'SAMBA-TEST', phone: canal === 'sms' ? telE164(para) : 'teste' };
    let ofCode = '';
    if (oferta) { const ph = canal === 'sms' ? telE164(para) : (c.phone || 'teste'); ofCode = (await criarOfertas(env, [{ phone: ph, name: '[TESTE] ' + (c.name || ''), lang: l }], oferta, null))[ph]; }
    const corpo = preencher(oferta ? comOferta(pega(b.txt)) : pega(b.txt), c, { oferta: ofCode });
    if (!corpo) return json({ erro: 'vazio' }, 400);
    if (canal === 'email') {
      const unsub = await linkSair(env, para);
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: EMAIL_FROM, reply_to: EMAIL_RESPOSTA, to: [para], subject: '[TESTE] ' + preencher(pega(b.assunto) || b.titulo || 'Samba Brazil', c), html: emailHtml(env, { corpo, titulo: preencher(pega(b.assunto) || b.titulo || '', c), lang: l, unsub, foto: midia,
          code: b.cupom && c.code && c.code !== 'SAMBA-TEST' && !c.redeemed_at && new Date(c.expires_at) > Date.now() ? c.code : '', ate: c.expires_at,
          oferta: ofCode ? { code: ofCode, ...oferta } : null }), text: limparParaEmail(corpo) }) });
      let j = {}; try { j = await r.json(); } catch (e) {}
      return json(r.ok ? { ok: true, oferta: ofCode } : { erro: 'resend', detalhe: String(j.message || r.status).slice(0, 200) }, r.ok ? 200 : 502);
    }
    const regras = await lerRegras(env);
    const texto = textoSms(corpo, midia, regras);
    const r = await twilio(env, { to: telE164(para), body: texto, media: midia });
    return json(r.ok ? { ok: true, oferta: ofCode, texto, partes: midia ? 0 : partesSms(texto).partes } : { erro: 'twilio', detalhe: String(r.message || r.st).slice(0, 200) }, r.ok ? 200 : 502);
  }
  if (p === '/api/campanha/enviar') {
    if (!canais(env)[canal]) return json({ erro: canal === 'sms' ? 'sem_twilio' : 'sem_resend' }, 400);
    const txt = { ...(b.txt || {}) }, assunto = b.assunto || {};
    if (!['en', 'pt', 'es'].some(l => (txt[l] || '').trim())) return json({ erro: 'vazio' }, 400);
    if (oferta) for (const l of ['en', 'pt', 'es']) txt[l] = comOferta(txt[l]);
    let quando = null;
    if (b.agendar) { const q = new Date(b.agendar); if (isNaN(q)) return json({ erro: 'data' }, 400); if (q > Date.now() + 60000) quando = q.toISOString(); }
    const lista = await publico(env, b.grupo, canal, b.ids);
    const titulo = String(b.titulo || 'Campanha').slice(0, 80);
    const cr = await env.DB.prepare('INSERT INTO campaigns (created_at, title, channel, audience, total, status, media, send_after, oferta_label, oferta_inicio, oferta_fim) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11)')
      .bind(new Date().toISOString(), titulo, canal, String(b.grupo || 'todos'), lista.length, quando ? 'agendada' : 'enviando', midia || null, quando,
        oferta ? oferta.label : null, oferta ? oferta.inicio : null, oferta ? oferta.fim : null).run();
    const id = cr.meta.last_row_id;
    const cods = oferta ? await criarOfertas(env, lista, oferta, id) : {};
    const pega = (o, l) => (o[l] || '').trim() || (o.en || '').trim() || (o.pt || '').trim() || (o.es || '').trim();
    const itens = lista.map(c => {
      const l = lingua(c), extra = { oferta: cods[c.phone] || '' };
      return canal === 'sms'
        ? { campaign_id: id, channel: 'sms', phone: c.phone, to: telE164(c.phone), body: preencher(pega(txt, l), c, extra), media: midia || null, send_after: quando, dedupe: `c${id}:${c.phone}` }
        : { campaign_id: id, channel: 'email', phone: c.phone, to: c.email, subject: metaEmail(l, midia, c, !!b.cupom, cods[c.phone]) + preencher(pega(assunto, l) || titulo, c, extra), body: preencher(pega(txt, l), c, extra), send_after: quando, dedupe: `c${id}:${c.email}` };
    });
    const n = await enfileirar(env, itens);
    await env.DB.prepare('UPDATE campaigns SET total=?1 WHERE id=?2').bind(n, id).run();
    return json({ ok: true, id, total: n, agendada: quando });
  }
  if (p === '/api/campanha/cancelar') {
    const id = Number(b.id) || 0;
    const r = await env.DB.prepare("UPDATE outbox SET status='skipped', err='cancelada' WHERE campaign_id=?1 AND status='pending'").bind(id).run();
    await env.DB.prepare("UPDATE campaigns SET status='cancelada', skipped=skipped+?2 WHERE id=?1").bind(id, r.meta.changes || 0).run();
    await env.DB.prepare("UPDATE ofertas SET fim=?2 WHERE campaign_id=?1 AND used_at IS NULL").bind(id, new Date().toISOString()).run();
    return json({ ok: true, canceladas: r.meta.changes || 0 });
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
// Cadastro repetido: o cardápio pergunta antes de cadastrar se o celular ou o e-mail já existem
async function existePublico(req, env) {
  const cab = { ...corsPub, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cab });
  let b = {}; try { b = await req.json(); } catch (e) {}
  const cc = String(b.cc || '').replace(/\D/g, ''); let n = String(b.phone || '').replace(/\D/g, '');
  if (cc === '1' && n.length === 11 && n[0] === '1') n = n.slice(1);
  const email = String(b.email || '').trim().toLowerCase();
  const tel = n.length >= 6 ? cc + n : '';
  const limpo = "replace(replace(replace(replace(replace(phone,'+',''),'-',''),' ',''),'(',''),')','')";
  const r = await env.DB.prepare(`SELECT COALESCE(MAX(?1 IS NOT NULL AND ${limpo} = ?1), 0) AS tel, COALESCE(MAX(?2 IS NOT NULL AND lower(trim(email)) = ?2), 0) AS email FROM signups`).bind(tel || null, email || null).first();
  return json({ existe: !!(r && (r.tel || r.email)), por: r && r.tel ? 'tel' : r && r.email ? 'email' : null }, 200, cab);
}
// ---------------- Meu Samba Rewards (página do cliente, sem senha) ----------------
const linkConta = code => `${SITE}/conta/?${curto(code)}`;
const cabPub = { ...corsPub, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type' };
async function contaPublica(env, url) {
  const code = 'SAMBA-' + curto(url.searchParams.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const c = await env.DB.prepare('SELECT * FROM signups WHERE code = ?1').bind(code).first();
  if (!c) return json({ status: 'not_found' }, 404, cabPub);
  const gp = await garantirPremios(env, c);
  if (url.searchParams.get('dbg') === 'samba') return json({ table_no: c.table_no, tipo: typeof c.table_no, ref_by: c.ref_by, created_at: c.created_at, dia: diaNY(c.created_at), hoje: hojeNY(), gp }, 200, cabPub);
  const agora = Date.now(), iso = new Date().toISOString();
  const status = c.redeemed_at ? 'used' : agora < new Date(c.valid_from || c.created_at) ? 'not_yet' : agora > new Date(c.expires_at) ? 'expired' : 'valid';
  const n = await carimbos(env, c.phone);
  const [pr, of, am] = await env.DB.batch([
    env.DB.prepare('SELECT label, expires_at FROM rewards WHERE phone = ?1 AND used_at IS NULL AND expires_at > ?2 ORDER BY expires_at').bind(c.phone, iso),
    env.DB.prepare('SELECT label, inicio, fim FROM ofertas WHERE phone = ?1 AND used_at IS NULL AND fim > ?2 ORDER BY inicio').bind(c.phone, iso),
    env.DB.prepare('SELECT COUNT(*) AS n, SUM(redeemed_at IS NOT NULL) AS vieram FROM signups WHERE ref_by = ?1').bind(c.code),
  ]);
  const a = (am.results[0] || {});
  return json({ nome: primeiroNome(c.name), code: c.code, lang: c.lang, status, valid_from: c.valid_from || c.created_at, expires_at: c.expires_at,
    carimbos: ((n - 1) % 10) + 1, total: n, premios: pr.results, ofertas: of.results, amigos: a.n || 0, amigos_vieram: a.vieram || 0, aniversario: !!c.bday }, 200, cabPub);
}
const CONTA_TXT = {
  en: { sms: 'Samba Brazil: here is your Samba Rewards card: {link} Reply STOP to opt out.', assunto: 'Your Samba Rewards card', corpo: 'Hi {nome}! Here is your Samba Rewards card with your stamps, rewards and your QR for the server:' , btn: 'Open my card' },
  pt: { sms: 'Samba Brazil: aqui esta seu cartao Samba Rewards: {link} Responda STOP para sair.', assunto: 'Seu cartão Samba Rewards', corpo: 'Oi, {nome}! Aqui está seu cartão Samba Rewards, com seus carimbos, prêmios e o QR para mostrar ao garçom:', btn: 'Abrir meu cartão' },
  es: { sms: 'Samba Brazil: aqui esta tu tarjeta Samba Rewards: {link} Responde STOP para salir.', assunto: 'Tu tarjeta Samba Rewards', corpo: '¡Hola, {nome}! Aquí está tu tarjeta Samba Rewards con tus sellos, premios y tu QR para el mesero:', btn: 'Abrir mi tarjeta' },
};
async function contaLink(req, env) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cabPub });
  let b = {}; try { b = await req.json(); } catch (e) {}
  const cc = String(b.cc || '').replace(/\D/g, ''); let n = String(b.phone || '').replace(/\D/g, '');
  if (cc === '1' && n.length === 11 && n[0] === '1') n = n.slice(1);
  if (n.length < 6) return json({ ok: false, erro: 'telefone' }, 400, cabPub);
  const limpo = "replace(replace(replace(replace(replace(phone,'+',''),'-',''),' ',''),'(',''),')','')";
  const s = await env.DB.prepare(`SELECT * FROM signups WHERE ${limpo} = ?1 ORDER BY id DESC LIMIT 1`).bind(cc + n).first();
  if (!s) return json({ ok: false, erro: 'nao_cadastrado' }, 200, cabPub);
  const ontem = new Date(Date.now() - 864e5).toISOString();
  const ja = await env.DB.prepare("SELECT COUNT(*) AS n FROM outbox WHERE auto='conta_link' AND phone=?1 AND created_at > ?2").bind(s.phone, ontem).first();
  if ((ja && ja.n) >= 3) return json({ ok: false, erro: 'limite' }, 200, cabPub);
  const t = CONTA_TXT[lingua(s)], link = linkConta(s.code), agora = new Date().toISOString();
  const optSms = await env.DB.prepare('SELECT 1 FROM optouts WHERE addr = ?1').bind(s.phone).first();
  const can = canais(env);
  let via = null, para = '', corpo = '';
  if (can.sms && s.consent && String(s.phone).startsWith('+1') && !optSms) {
    corpo = t.sms.replace('{link}', link);
    const r = await twilio(env, { to: s.phone, body: corpo });
    if (r.ok) { via = 'sms'; para = s.phone; }
  }
  if (!via && can.email && s.email && /^\S+@\S+\.\S+$/.test(s.email)) {
    corpo = t.corpo.replace('{nome}', primeiroNome(s.name)) + ' ' + link;
    const html = `<div style="font-family:Arial,sans-serif;background:#121212;color:#f6efe3;padding:28px;text-align:center"><img src="${SITE}/img/email/logo.png" width="200" alt="Samba Brazil" style="display:block;margin:0 auto 18px"><p style="font-size:17px;line-height:1.5">${esc(t.corpo.replace('{nome}', primeiroNome(s.name)))}</p><p><a href="${link}" style="display:inline-block;background:#d4a24c;color:#1a1408;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:12px">${esc(t.btn)}</a></p><p style="font-size:13px;color:#b9ae9c">7438 Collins Ave, Miami Beach</p></div>`;
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: EMAIL_FROM, reply_to: EMAIL_RESPOSTA, to: [s.email], subject: t.assunto, html, text: corpo }) });
    if (r.ok) { via = 'email'; para = s.email; }
  }
  if (!via) return json({ ok: false, erro: 'sem_canal' }, 200, cabPub);
  await env.DB.prepare("INSERT INTO outbox (created_at, auto, channel, phone, to_addr, body, status, sent_at, month) VALUES (?1, 'conta_link', ?2, ?3, ?4, ?5, 'sent', ?1, ?6)")
    .bind(agora, via, s.phone, para, corpo, mesNY()).run();
  const mostra = via === 'sms' ? '•••' + String(para).slice(-4) : String(para).replace(/^(.).*(@.*)$/, '$1•••$2');
  return json({ ok: true, via, para: mostra }, 200, cabPub);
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

async function ofertaPublica(env, url) {
  const code = String(url.searchParams.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  const o = code && await env.DB.prepare('SELECT code, nome, label, inicio, fim, used_at, lang FROM ofertas WHERE code = ?1').bind(code).first();
  if (!o) return json({ status: 'not_found' }, 404, corsPub);
  return json({ code: o.code, nome: primeiroNome(String(o.nome || '').replace(/^\[TESTE\]\s*/, '')), label: o.label, inicio: o.inicio, fim: o.fim, status: statusOferta(o), lang: o.lang }, 200, corsPub);
}
async function imagemPublica(env, id) {
  const r = await env.DB.prepare('SELECT mime, data FROM imagens WHERE id = ?1').bind(id).first();
  if (!r) return new Response('Not found', { status: 404 });
  const bin = Uint8Array.from(atob(r.data), ch => ch.charCodeAt(0));
  return new Response(bin, { headers: { 'Content-Type': r.mime, 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
async function lerForm(req) { const f = await req.formData(); const o = {}; for (const [k, v] of f.entries()) o[k] = String(v); return o; }
const SAIR_KW = ['STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT', 'REVOKE', 'OPTOUT', 'PARAR', 'SAIR'];
const VOLTAR_KW = ['START', 'YES', 'UNSTOP'];
// Twilio -> resposta do cliente
async function twilioEntrada(req, env) {
  const f = await lerForm(req);
  if (!(await twilioValido(req, env, f))) return new Response('forbidden', { status: 403 });
  const de = f.From || '', body = String(f.Body || '').slice(0, 1600), kw = body.trim().toUpperCase().replace(/[^A-Z]/g, '');
  const media = Number(f.NumMedia || 0) > 0 ? (f.MediaUrl0 || '') : '';
  let kind = 'msg';
  if (SAIR_KW.includes(kw) || f.OptOutType === 'STOP') {
    kind = 'stop';
    await env.DB.prepare("INSERT OR IGNORE INTO optouts (addr, channel, at) VALUES (?1, 'sms', ?2)").bind(de, new Date().toISOString()).run();
  } else if (VOLTAR_KW.includes(kw) || f.OptOutType === 'START') {
    kind = 'start';
    await env.DB.prepare("DELETE FROM optouts WHERE addr = ?1").bind(de).run();
  } else if (kw === 'HELP' || kw === 'INFO' || f.OptOutType === 'HELP') kind = 'help';
  await env.DB.prepare('INSERT OR IGNORE INTO inbox (sid, at, de, body, media, kind, lido) VALUES (?1,?2,?3,?4,?5,?6,?7)')
    .bind(f.MessageSid || null, new Date().toISOString(), de, body, media, kind, kind === 'msg' ? 0 : 1).run();
  return new Response('<?xml version="1.0" encoding="UTF-8"?><Response></Response>', { headers: { 'Content-Type': 'text/xml' } });
}
// Twilio -> status de entrega
async function twilioStatus(req, env) {
  const f = await lerForm(req);
  if (!(await twilioValido(req, env, f))) return new Response('forbidden', { status: 403 });
  if (f.MessageSid && f.MessageStatus) {
    await env.DB.prepare("UPDATE outbox SET dlv=?1, err=CASE WHEN ?2 != '' THEN ?2 ELSE err END WHERE sid=?3")
      .bind(f.MessageStatus, f.ErrorCode ? 'erro ' + f.ErrorCode : '', f.MessageSid).run();
    if (f.ErrorCode === '21610') await env.DB.prepare("INSERT OR IGNORE INTO optouts (addr, channel, at) VALUES (?1, 'sms', ?2)").bind(f.To || '', new Date().toISOString()).run();
  }
  return new Response('', { status: 204 });
}
async function importarContatos(env, b) {
  const rows = Array.isArray(b.rows) ? b.rows.slice(0, 20000) : [];
  const origem = String(b.origem || 'planilha').slice(0, 30), agora = new Date().toISOString();
  const ok = rows.map(r => ({ nome: String(r.name || r.nome || '').trim().slice(0, 80), email: String(r.email || '').trim().toLowerCase().slice(0, 120),
    phone: r.phone ? telE164(r.phone) : null, pedidos: Number(r.ordersCount || r.pedidos) || null, gasto: Number(r.totalPriceAmount || r.gasto) || null,
    ultimo: r.lastOrderCreationDate || r.ultimo_pedido || null })).filter(r => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(r.email));
  let n = 0;
  for (let i = 0; i < ok.length; i += 50) {
    const res = await env.DB.batch(ok.slice(i, i + 50).map(r => env.DB.prepare(
      `INSERT INTO contatos (nome, email, phone, origem, pedidos, gasto, ultimo_pedido, lang, created_at) VALUES (?1,?2,?3,?4,?5,?6,?7,'en',?8)
       ON CONFLICT(email) DO UPDATE SET nome=CASE WHEN excluded.nome != '' THEN excluded.nome ELSE contatos.nome END, phone=COALESCE(excluded.phone, contatos.phone),
       pedidos=COALESCE(excluded.pedidos, contatos.pedidos), gasto=COALESCE(excluded.gasto, contatos.gasto), ultimo_pedido=COALESCE(excluded.ultimo_pedido, contatos.ultimo_pedido)`)
      .bind(r.nome, r.email, r.phone, origem, r.pedidos, r.gasto, r.ultimo, agora)));
    n += res.reduce((a, x) => a + (x.meta.changes || 0), 0);
  }
  return { ok: true, recebidos: rows.length, validos: ok.length, gravados: n };
}
// importação vinda de outro site (ex.: painel do Sauce), com token de 15 min gerado pelo dono
const CORS_IMP = { 'Access-Control-Allow-Origin': 'https://dashboard.getsauce.com', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
async function importarPublico(req, env) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_IMP });
  let b = {}; try { b = await req.json(); } catch (e) {}
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key='import_token'").first();
  let t = {}; try { t = JSON.parse(r ? r.value : '{}'); } catch (e) {}
  if (!t.t || t.ate < Date.now() || !igual(String(b.token || ''), t.t)) return json({ erro: 'token' }, 403, CORS_IMP);
  await env.DB.prepare("DELETE FROM settings WHERE key='import_token'").run();
  return json(await importarContatos(env, b), 200, CORS_IMP);
}
async function painelExtra(req, env, p) {
  let b = {}; try { b = await req.json(); } catch (e) {}
  if (p === '/api/regras') return json({ ok: true, regras: await salvarRegras(env, b) });
  if (p === '/api/img') {
    const m = String(b.data || '').match(/^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return json({ erro: 'formato' }, 400);
    const bytes = Math.floor(m[2].length * 3 / 4);
    if (bytes > 1200000) return json({ erro: 'grande' }, 400);
    const id = 'i' + novoCodigo(10).toLowerCase();
    await env.DB.prepare('INSERT INTO imagens (id, nome, mime, data, bytes, created_at) VALUES (?1,?2,?3,?4,?5,?6)')
      .bind(id, String(b.nome || 'foto').slice(0, 60), m[1], m[2], bytes, new Date().toISOString()).run();
    return json({ ok: true, id, url: fotoUrl(id) });
  }
  if (p === '/api/img/apagar') {
    await env.DB.prepare('DELETE FROM imagens WHERE id = ?1').bind(String(b.id || '')).run();
    return json({ ok: true });
  }
  if (p === '/api/contatos/importar') return json(await importarContatos(env, b));
  if (p === '/api/import-token') {
    const t = novoCodigo(24);
    await env.DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES ('import_token', ?1, ?2) ON CONFLICT(key) DO UPDATE SET value=?1, updated_at=?2")
      .bind(JSON.stringify({ t, ate: Date.now() + 15 * 60 * 1000 }), new Date().toISOString()).run();
    return json({ ok: true, token: t });
  }
  if (p === '/api/cliente/apagar') {
    const ids = (Array.isArray(b.ids) ? b.ids : [b.id]).map(Number).filter(Boolean).slice(0, 500);
    if (!ids.length) return json({ erro: 'vazio' }, 400);
    const ph = ids.map((_, i) => '?' + (i + 1)).join(',');
    const rows = (await env.DB.prepare(`SELECT id, phone, email FROM signups WHERE id IN (${ph})`).bind(...ids).all()).results;
    for (const c of rows) {
      const tel = telE164(c.phone);
      await env.DB.batch([
        env.DB.prepare("UPDATE outbox SET status='skipped', err='cliente_excluido' WHERE status='pending' AND (phone=?1 OR to_addr=?2 OR to_addr=?3)").bind(c.phone, tel, c.email || '-'),
        env.DB.prepare('DELETE FROM ofertas WHERE phone=?1 AND used_at IS NULL').bind(c.phone),
        env.DB.prepare('DELETE FROM visits WHERE phone=?1').bind(c.phone),
        env.DB.prepare('DELETE FROM signups WHERE id=?1').bind(c.id),
      ]);
    }
    return json({ ok: true, apagados: rows.length });
  }
  if (p === '/api/lidas') {
    await env.DB.prepare('UPDATE inbox SET lido = 1 WHERE de = ?1').bind(String(b.de || '')).run();
    return json({ ok: true });
  }
  if (p === '/api/responder') {
    if (!canais(env).sms) return json({ erro: 'sem_twilio' }, 400);
    const para = telE164(b.para), txt = String(b.txt || '').trim().slice(0, 1000);
    const midia = fotoValida(b.foto) ? b.foto : '';
    if (!txt) return json({ erro: 'vazio' }, 400);
    // só responde quem escreveu para a gente (conversa) e não pediu para sair
    const escreveu = await env.DB.prepare('SELECT 1 FROM inbox WHERE de = ?1 LIMIT 1').bind(para).first();
    if (!escreveu) return json({ erro: 'sem_conversa' }, 400);
    if (await env.DB.prepare('SELECT 1 FROM optouts WHERE addr = ?1').bind(para).first()) return json({ erro: 'saiu' }, 400);
    const texto = textoSms(txt, midia, await lerRegras(env));
    const r = await twilio(env, { to: para, body: texto, media: midia });
    if (!r.ok) return json({ erro: 'twilio', detalhe: String(r.message || r.st).slice(0, 200) }, 502);
    const agora = new Date().toISOString();
    await env.DB.prepare("INSERT INTO outbox (created_at, auto, channel, phone, to_addr, body, status, sent_at, month, sid, dlv, media, segs) VALUES (?1,'resposta','sms',?2,?2,?3,'sent',?1,?4,?5,'queued',?6,?7)")
      .bind(agora, para, texto, mesNY(), r.sid || null, midia || null, midia ? 0 : partesSms(texto).partes).run();
    await env.DB.prepare('UPDATE inbox SET lido = 1 WHERE de = ?1').bind(para).run();
    return json({ ok: true });
  }
  return json({ erro: 'rota' }, 404);
}

// ---------------- lista de compras ----------------
async function compras(req, env, p, role, eu = {}) {
  let b = {}; if (req.method === 'POST') { try { b = await req.json(); } catch (e) {} }
  if (p === '/api/compras/catalogo') {
    const u = await env.DB.prepare('SELECT itens FROM compras ORDER BY id DESC LIMIT 1').first();
    let ultima = null; try { ultima = u ? JSON.parse(u.itens) : null; } catch (e) {}
    return json({ catalogo: CATALOGO, ultima });
  }
  if (p === '/api/compras/enviar') {
    const itens = (Array.isArray(b.itens) ? b.itens : []).slice(0, 400).map(x => ({ secao: String(x.secao || '').slice(0, 10), secaoNome: String(x.secaoNome || '').slice(0, 40),
      nome: String(x.nome || '').slice(0, 60), cod: String(x.cod || '').slice(0, 12), qtd: Math.max(0, Math.min(999, Math.round(Number(x.qtd) || 0))), extra: !!x.extra })).filter(x => x.nome && x.qtd > 0);
    if (!itens.length) return json({ erro: 'vazia' }, 400);
    const quem = String(b.quem || eu.nome || '').trim().slice(0, 40), obs = String(b.obs || '').trim().slice(0, 1000);
    const r = await env.DB.prepare('INSERT INTO compras (created_at, quem, role, itens, obs, n) VALUES (?1,?2,?3,?4,?5,?6)')
      .bind(new Date().toISOString(), quem, role, JSON.stringify(itens), obs, itens.length).run();
    let aviso = false;
    if (canais(env).sms) { try { aviso = (await twilio(env, { to: RENAN_TEL, body: `Samba: nova lista de compras de ${quem || 'equipe'} (${itens.length} itens). Ver no painel: ${SELF}/#compras` })).ok; } catch (e) {} }
    return json({ ok: true, id: r.meta.last_row_id, aviso });
  }
  if (role !== 'd') return json({ erro: 'so_dono' }, 403);
  if (p === '/api/compras/lista') {
    const { results } = await env.DB.prepare('SELECT * FROM compras ORDER BY id DESC LIMIT 30').all();
    return json({ listas: results.map(x => ({ ...x, itens: JSON.parse(x.itens) })) });
  }
  if (p === '/api/compras/status') {
    const st = ['comprada', 'carrinho'].includes(b.status) ? b.status : 'nova';
    await env.DB.prepare('UPDATE compras SET status=?1, done_at=?2 WHERE id=?3').bind(st, st === 'comprada' ? new Date().toISOString() : null, Number(b.id) || 0).run();
    return json({ ok: true });
  }
  return json({ erro: 'rota' }, 404);
}

// ---------------- acessos (logins da equipe) ----------------
async function acessos(req, env, p) {
  let b = {}; if (req.method === 'POST') { try { b = await req.json(); } catch (e) {} }
  if (p === '/api/acessos') {
    const { results } = await env.DB.prepare('SELECT id, nome, funcao, tel, ativo, created_at, ultimo FROM acessos ORDER BY ativo DESC, nome').all();
    return json({ acessos: results });
  }
  if (p === '/api/acessos/salvar' && req.method === 'POST') {
    const id = Number(b.id) || 0, nome = String(b.nome || '').trim().slice(0, 40), funcao = FUNCAO_ROLE[b.funcao] ? b.funcao : '';
    const pin = String(b.pin || '').trim(), tel = String(b.tel || '').trim() ? telE164(b.tel) : '';
    if (!nome) return json({ erro: 'Escreva o nome.' }, 400);
    if (!funcao) return json({ erro: 'Escolha a função.' }, 400);
    if (tel && !/^\+\d{10,15}$/.test(tel)) return json({ erro: 'Celular inválido.' }, 400);
    if (!id && !pin) return json({ erro: 'Crie um PIN.' }, 400);
    let pin_h = null;
    if (pin) {
      if (!/^\d{4,8}$/.test(pin)) return json({ erro: 'O PIN tem que ter de 4 a 8 números.' }, 400);
      if (/^(\d)\1+$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin)) return json({ erro: 'PIN muito fácil (ex.: 1111, 1234). Escolha outro.' }, 400);
      if ((env.GARCOM_PIN && pin === env.GARCOM_PIN) || pin === env.PAINEL_SENHA) return json({ erro: 'Esse PIN já é usado. Escolha outro.' }, 400);
      pin_h = await pinHash(env, pin);
      const dup = await env.DB.prepare('SELECT id FROM acessos WHERE pin_h=?1').bind(pin_h).first();
      if (dup && dup.id !== id) return json({ erro: 'Outra pessoa já usa esse PIN. Escolha outro.' }, 400);
    }
    const ativo = b.ativo === false ? 0 : 1;
    if (id) {
      await env.DB.prepare('UPDATE acessos SET nome=?1, funcao=?2, tel=?3, ativo=?4, pin_h=COALESCE(?5, pin_h) WHERE id=?6').bind(nome, funcao, tel, ativo, pin_h, id).run();
      return json({ ok: true, id });
    }
    const r = await env.DB.prepare('INSERT INTO acessos (nome, funcao, pin_h, tel, ativo, created_at) VALUES (?1,?2,?3,?4,1,?5)').bind(nome, funcao, pin_h, tel, new Date().toISOString()).run();
    return json({ ok: true, id: r.meta.last_row_id });
  }
  if (p === '/api/acessos/apagar' && req.method === 'POST') {
    await env.DB.prepare('DELETE FROM acessos WHERE id=?1').bind(Number(b.id) || 0).run();
    return json({ ok: true });
  }
  return json({ erro: 'rota' }, 404);
}

// ---------------- escala da cozinha ----------------
// Modelo: 2 na cozinha todo dia (abre 11h / outro 17h seg–qui, 12h sex–dom) + pizza 17h–22h sex–dom.
// Colunas X, Y, Z giram toda semana: [a,b,c] -> [c,a,b]. Z é quem tem 2 folgas (qua e qui).
const T = (ini, fim, pizza) => ({ ini, fim, ...(pizza ? { pizza: true } : {}) });
const MODELO = [ // seg..dom × [X, Y, Z]
  [null, T('17:00', '22:00'), T('11:00', '22:00')],
  [T('17:00', '22:00'), null, T('11:00', '22:00')],
  [T('11:00', '22:00'), T('17:00', '22:00'), null],
  [T('17:00', '22:00'), T('11:00', '22:00'), null],
  [T('11:00', '22:00'), T('12:00', '22:00'), T('17:00', '22:00', 1)],
  [T('12:00', '22:00'), T('17:00', '22:00', 1), T('11:00', '22:00')],
  [T('17:00', '22:00', 1), T('11:00', '22:00'), T('12:00', '22:00')],
];
const ESC_PADRAO = { equipe: ['Jean', 'Rafael', 'Arthur'], ancora: '2026-12-07', sms: false };
async function lerEscCfg(env) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key='escala_cfg'").first();
  let v = {}; try { v = r ? JSON.parse(r.value) : {}; } catch (e) {}
  return { ...ESC_PADRAO, ...v };
}
const diaUTC = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const isoUTC = ms => new Date(ms).toISOString().slice(0, 10);
function segunda(s) { const ms = diaUTC(s); const dow = (new Date(ms).getUTCDay() + 6) % 7; return isoUTC(ms - dow * 864e5); }
const horasTurno = t => !t ? 0 : ((+t.fim.slice(0, 2) * 60 + +t.fim.slice(3)) - (+t.ini.slice(0, 2) * 60 + +t.ini.slice(3))) / 60;
function gerarSemana(cfg, sem) {
  const eq = cfg.equipe.slice(0, 3);
  if (eq.length < 3) return {};
  let k = Math.round((diaUTC(sem) - diaUTC(segunda(cfg.ancora))) / (7 * 864e5)) % 3; if (k < 0) k += 3;
  let ord = eq.slice(); for (let i = 0; i < k; i++) ord = [ord[2], ord[0], ord[1]];
  const g = {}; eq.forEach(n => { const col = ord.indexOf(n); g[n] = MODELO.map(dia => dia[col]); });
  return g;
}
async function semanaEscala(env, sem) {
  const cfg = await lerEscCfg(env);
  const r = await env.DB.prepare('SELECT dados FROM escala WHERE semana=?1').bind(sem).first();
  let grade = null; try { grade = r ? JSON.parse(r.dados) : null; } catch (e) {}
  return { cfg, grade: grade || gerarSemana(cfg, sem), editado: !!grade };
}
function limparGrade(g) {
  const out = {};
  for (const [nome, dias] of Object.entries(g || {}).slice(0, 8)) {
    const n = String(nome).trim().slice(0, 40); if (!n || !Array.isArray(dias)) continue;
    out[n] = Array.from({ length: 7 }, (_, i) => { const t = dias[i];
      if (!t || !/^\d\d:\d\d$/.test(t.ini || '') || !/^\d\d:\d\d$/.test(t.fim || '') || horasTurno(t) <= 0) return null;
      return T(t.ini, t.fim, !!t.pizza); });
  }
  return out;
}
async function escala(req, env, p, s) {
  const url = new URL(req.url);
  let b = {}; if (req.method === 'POST') { try { b = await req.json(); } catch (e) {} }
  if (p === '/api/escala') {
    const q = url.searchParams.get('semana'), hj = hojeNY();
    // domingo já mostra a semana que começa amanhã
    const sem = segunda(/^\d{4}-\d\d-\d\d$/.test(q || '') ? q : (new Date(diaUTC(hj)).getUTCDay() === 0 ? isoUTC(diaUTC(hj) + 864e5) : hj));
    const { cfg, grade, editado } = await semanaEscala(env, sem);
    const out = { semana: sem, grade, editado, eu: s.nome || '' };
    if (s.role === 'd') { out.cfg = cfg; const { results } = await env.DB.prepare("SELECT nome, tel FROM acessos WHERE funcao='cozinha' AND ativo=1").all(); out.equipeAcessos = results.map(x => ({ nome: x.nome, sms: !!x.tel })); }
    return json(out);
  }
  if (s.role !== 'd') return json({ erro: 'so_dono' }, 403);
  if (p === '/api/escala/salvar' && req.method === 'POST') {
    const sem = segunda(String(b.semana || hojeNY()));
    await env.DB.prepare('INSERT INTO escala (semana, dados, updated_at) VALUES (?1,?2,?3) ON CONFLICT(semana) DO UPDATE SET dados=?2, updated_at=?3')
      .bind(sem, JSON.stringify(limparGrade(b.grade)), new Date().toISOString()).run();
    return json({ ok: true });
  }
  if (p === '/api/escala/resetar' && req.method === 'POST') {
    await env.DB.prepare('DELETE FROM escala WHERE semana=?1').bind(segunda(String(b.semana || hojeNY()))).run();
    return json({ ok: true });
  }
  if (p === '/api/escala/cfg' && req.method === 'POST') {
    const cfg = await lerEscCfg(env);
    if (Array.isArray(b.equipe)) { const e = b.equipe.map(x => String(x || '').trim().slice(0, 40)).filter(Boolean); if (e.length === 3 && new Set(e).size === 3) cfg.equipe = e; else return json({ erro: 'Coloque 3 nomes diferentes.' }, 400); }
    if (typeof b.sms === 'boolean') cfg.sms = b.sms;
    if (/^\d{4}-\d\d-\d\d$/.test(b.ancora || '')) cfg.ancora = segunda(b.ancora);
    await env.DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES ('escala_cfg', ?1, ?2) ON CONFLICT(key) DO UPDATE SET value=?1, updated_at=?2").bind(JSON.stringify(cfg), new Date().toISOString()).run();
    return json({ ok: true, cfg });
  }
  return json({ erro: 'rota' }, 404);
}
const DIAS_ABREV = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];
const hCurta = h => h.endsWith(':00') ? String(+h.slice(0, 2)) + 'h' : h.replace(':', 'h');
// Domingo 19h: manda a escala da semana seguinte por SMS para quem da cozinha tem celular cadastrado.
async function smsEscala(env) {
  const p = nyParts(); const hoje = hojeNY();
  if (new Date(diaUTC(hoje)).getUTCDay() !== 0 || Number(p.hour) % 24 !== 19 || !canais(env).sms) return;
  const cfg = await lerEscCfg(env); if (!cfg.sms) return;
  const sem = isoUTC(diaUTC(hoje) + 864e5), chave = 'escala_sms_' + sem;
  if (await env.DB.prepare('SELECT 1 FROM settings WHERE key=?1').bind(chave).first()) return;
  await env.DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES (?1, '1', ?2)").bind(chave, new Date().toISOString()).run();
  const { grade } = await semanaEscala(env, sem);
  const { results } = await env.DB.prepare("SELECT nome, tel FROM acessos WHERE funcao='cozinha' AND ativo=1 AND tel != ''").all();
  for (const a of results) {
    const k = Object.keys(grade).find(n => n.toLowerCase() === a.nome.toLowerCase().trim() || n.toLowerCase() === primeiroNome(a.nome).toLowerCase());
    if (!k) continue;
    const dias = grade[k], tot = dias.reduce((x, t) => x + horasTurno(t), 0);
    const linhas = dias.map((t, i) => `${DIAS_ABREV[i]} ${t ? hCurta(t.ini) + '-' + hCurta(t.fim) + (t.pizza ? ' pizza' : '') : 'folga'}`).join('\n');
    const d0 = sem.slice(8, 10) + '/' + sem.slice(5, 7);
    try { await twilio(env, { to: a.tel, body: semAcento(`Samba Brazil - sua escala da semana (${d0}), ${primeiroNome(a.nome)}:\n${linhas}\nTotal: ${tot}h`) }); } catch (e) {}
  }
}

// ---------------- roteador ----------------
export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    SELF = url.origin;
    const p = url.pathname;
    await prepararBanco(env);
    if (p === '/' || p === '/index.html') return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });
    if (p === '/compras' || p === '/compras/') return new Response(COMPRAS, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });
    if (p.startsWith('/pub/wallet/') || p.startsWith('/pub/gwallet/') || p.startsWith('/wallet/v1/')) {
      const r = await walletRotas(req, env, url, { garantirPremios, carimbos, self: SELF });
      if (r) return r;
    }
    if (p === '/pub/cupom') return cupomPublico(env, url);
    if (p === '/pub/oferta') return ofertaPublica(env, url);
    if (p === '/pub/existe') return existePublico(req, env);
    if (p === '/pub/conta') return req.method === 'OPTIONS' ? new Response(null, { status: 204, headers: cabPub }) : contaPublica(env, url);
    if (p === '/pub/conta/link') return contaLink(req, env);
    if (p === '/pub/importar') return importarPublico(req, env);
    const mi = p.match(/^\/pub\/img\/(i[a-z0-9]{6,20})\.jpg$/); if (mi) return imagemPublica(env, mi[1]);
    if (p === '/twilio/sms' && req.method === 'POST') return twilioEntrada(req, env);
    if (p === '/twilio/status' && req.method === 'POST') return twilioStatus(req, env);
    if (p === '/sair') return sair(env, url, req);
    if (p === '/api/login' && req.method === 'POST') return login(req, env);
    if (p === '/api/sair' && req.method === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    if (p.startsWith('/api/')) {
      const s = await sessao(req, env);
      if (!s) return json({ erro: 'login' }, 401);
      const role = s.role;
      if (p === '/api/quem') return json({ role, nome: s.nome, canais: canais(env), pin: !!env.GARCOM_PIN || env.MOCK_CUPONS === '1' });
      if (p === '/api/escala' || p.startsWith('/api/escala/')) return escala(req, env, p, s);
      if (p.startsWith('/api/compras/')) return role === 'g' && p === '/api/compras/lista' ? json({ erro: 'so_dono' }, 403) : compras(req, env, p, role, s);
      if (role === 'c') return json({ erro: 'so_dono' }, 403);
      if (p.startsWith('/api/g/') && req.method === 'POST') {
        const r = await garcom(req, env, p, s.nome && s.uid ? `${role}:${s.nome}`.slice(0, 40) : role);
        if (p !== '/api/g/buscar') ctx.waitUntil(gwSync(env, { garantirPremios, carimbos, self: SELF }).catch(e => console.log('gwSync', e.message)));
        return r;
      }
      if (role !== 'd') return json({ erro: 'so_dono' }, 403);
      if (p === '/api/acessos' || p.startsWith('/api/acessos/')) return acessos(req, env, p);
      if (p === '/api/wallet') { const r = await walletDono(req, env); if (req.method === 'POST') ctx.waitUntil(gwSync(env, { garantirPremios, carimbos, self: SELF }).catch(e => console.log('gwSync', e.message))); return r; }
      if (p === '/api/dados') return json(await dados(env));
      if (p === '/api/planilha') return planilha(env);
      if (p === '/api/auto' && req.method === 'POST') { let b = {}; try { b = await req.json(); } catch (e) {} return json({ ok: true, auto: await salvarAuto(env, b) }); }
      if (p.startsWith('/api/campanha/') && req.method === 'POST') {
        const r = await campanha(req, env, p);
        if (p === '/api/campanha/enviar') ctx.waitUntil(enviarLote(env));
        return r;
      }
      if (['/api/regras', '/api/img', '/api/img/apagar', '/api/lidas', '/api/responder', '/api/cliente/apagar', '/api/contatos/importar', '/api/import-token'].includes(p) && req.method === 'POST') return painelExtra(req, env, p);
      if (p === '/api/rodar' && req.method === 'POST') { const a = await rodarAutomacoes(env); const e = await enviarLote(env); return json({ ...a, ...e }); }
    }
    return new Response('Not found', { status: 404 });
  },
  async scheduled(evt, env, ctx) {
    await prepararBanco(env);
    try { await gwSync(env, { garantirPremios, carimbos, self: 'https://samba-painel.rrenanpedroberg.workers.dev' }); } catch (e) { console.log('gwSync', e.message); }
    const h = horaNY();
    if (h >= 9 && h < 20) await rodarAutomacoes(env);
    await enviarLote(env);
    try { await smsEscala(env); } catch (e) {}
  },
};
