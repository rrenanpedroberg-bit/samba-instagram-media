// samba-painel v1 — painel do dono: resumo, clientes, grupos, e-mails, planilha.
// Lê o mesmo banco do samba-cupons (D1 samba_clientes). Senha do dono: secret PAINEL_SENHA.
import PAGE from './page.html';

const COOKIE = 'sp';
const DIAS_SESSAO = 30;
const tentativas = new Map(); // ip -> {n, ate}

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

async function logado(req, env) {
  const c = (req.headers.get('Cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '='));
  if (!c || !env.PAINEL_SENHA) return false;
  const [exp, sig] = c.slice(COOKIE.length + 1).split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return igual(sig, await hmac(env.PAINEL_SENHA, 'painel:' + exp));
}

async function login(req, env) {
  if (!env.PAINEL_SENHA) return json({ erro: 'sem_senha' }, 503);
  const ip = req.headers.get('CF-Connecting-IP') || 'x';
  const t = tentativas.get(ip);
  if (t && t.n >= 5 && t.ate > Date.now()) return json({ erro: 'espere' }, 429);
  let body = {}; try { body = await req.json(); } catch (e) {}
  const ok = igual(String(body.senha || ''), env.PAINEL_SENHA);
  if (!ok) {
    const n = (t && t.ate > Date.now() ? t.n : 0) + 1;
    tentativas.set(ip, { n, ate: Date.now() + 10 * 60 * 1000 });
    await new Promise(r => setTimeout(r, 600));
    return json({ erro: 'senha' }, 401);
  }
  tentativas.delete(ip);
  const exp = Date.now() + DIAS_SESSAO * 864e5;
  const sig = await hmac(env.PAINEL_SENHA, 'painel:' + exp);
  return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DIAS_SESSAO * 86400}` });
}

async function dados(env) {
  const [s, r, m] = await env.DB.batch([
    env.DB.prepare('SELECT id, created_at, name, phone, email, bday, consent, table_no, lang, code, expires_at, redeemed_at, redeemed_by, ref_by, valid_from FROM signups ORDER BY id DESC'),
    env.DB.prepare('SELECT id, phone, type, label, created_at, expires_at, used_at, source FROM rewards ORDER BY id DESC'),
    env.DB.prepare('SELECT id, created_at, to_email, kind, ok, status FROM mail_log ORDER BY id DESC LIMIT 500'),
  ]);
  return { agora: new Date().toISOString(), clientes: s.results, premios: r.results, emails: m.results };
}

function csvCampo(v) {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
async function planilha(env) {
  const { results } = await env.DB.prepare('SELECT created_at, name, phone, email, bday, consent, lang, code, expires_at, redeemed_at, ref_by FROM signups ORDER BY id DESC').all();
  const cab = ['Cadastro', 'Nome', 'Celular', 'Email', 'Aniversario', 'Aceita SMS', 'Lingua', 'Cupom', 'Validade', 'Cupom usado em', 'Indicado por'];
  const linhas = results.map(x => [x.created_at, x.name, x.phone, x.email, x.bday, x.consent ? 'sim' : 'nao', x.lang, x.code, x.expires_at, x.redeemed_at, x.ref_by].map(csvCampo).join(','));
  const nome = 'clientes-samba-' + new Date().toISOString().slice(0, 10) + '.csv';
  return new Response('﻿' + [cab.join(','), ...linhas].join('\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${nome}"`, 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    if (p === '/' || p === '/index.html') {
      return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
        'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });
    }
    if (p === '/api/login' && req.method === 'POST') return login(req, env);
    if (p === '/api/sair' && req.method === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    if (p.startsWith('/api/')) {
      if (!(await logado(req, env))) return json({ erro: 'login' }, 401);
      if (p === '/api/dados') return json(await dados(env));
      if (p === '/api/planilha') return planilha(env);
    }
    return new Response('Not found', { status: 404 });
  },
};
