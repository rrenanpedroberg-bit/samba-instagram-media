// Samba Rewards na Apple Wallet: gera o cartão (.pkpass) de cada cliente e atende o "web service" da Apple
// (o iPhone pergunta se o cartão mudou e baixa a versão nova). A chave privada é criada aqui dentro, na
// primeira vez, e fica só no banco (settings.wallet_key); o certificado da Apple (público) fica no código.
import { asn1, util, zipSync, strToU8 } from './vendor-wallet.js';
import { ASSETS } from './wallet-assets.js';
import * as G from './gwallet.js';

export const PASS_TYPE = 'pass.com.sambabrazilmiami.rewards';
const TEAM = 'YTNBHHR89L';
const SITE = 'https://sambabrazilmiami.com';
// Certificado "Pass Type ID" emitido pela Apple para a chave guardada no banco (preenchido depois do CSR).
const PASS_CERT_PEM = `-----BEGIN CERTIFICATE-----
MIIGOzCCBSOgAwIBAgIQaUdROouYTbZjAj1CM6R8zjANBgkqhkiG9w0BAQsFADB1
MUQwQgYDVQQDDDtBcHBsZSBXb3JsZHdpZGUgRGV2ZWxvcGVyIFJlbGF0aW9ucyBD
ZXJ0aWZpY2F0aW9uIEF1dGhvcml0eTELMAkGA1UECwwCRzQxEzARBgNVBAoMCkFw
cGxlIEluYy4xCzAJBgNVBAYTAlVTMB4XDTI2MTIwODAzMzczM1oXDTI4MDEwNzAz
MzczMlowgakxMTAvBgoJkiaJk/IsZAEBDCFwYXNzLmNvbS5zYW1iYWJyYXppbG1p
YW1pLnJld2FyZHMxODA2BgNVBAMML1Bhc3MgVHlwZSBJRDogcGFzcy5jb20uc2Ft
YmFicmF6aWxtaWFtaS5yZXdhcmRzMRMwEQYDVQQLDApZVE5CSEhSODlMMRgwFgYD
VQQKDA9SRU1BTiBQRURST0JFUkcxCzAJBgNVBAYTAlVTMIIBIjANBgkqhkiG9w0B
AQEFAAOCAQ8AMIIBCgKCAQEA1myeAqmnRa1f+W+zkKb5egurkYwawiwli5+PckUe
0zYjef4+41EUMyWep5hCJF/ZjW1DGFJxu2uzz2n8jPqLepUJSHVsDBkDj5dcyONb
0VVsG+ehCsxjVgHFL3/wVSh8nEaD8PdpvJ6FVt1waF3G/+jjyPpSQlpTjoQF5+CM
tmlSXTsfS7VdG5T8qGSJVS7iTP8cpCVFWvWPFWA2vV5Nev4ECqzwwHMn8o31d7EA
EMBrteJzQiEOJ/FvmnPEmlLtPHE8nQm09HqAXOi2OF10vNbr05jYNImh9hqlzObm
pVflYbMHvCEO+ccQGGNLFUE3Zspjh3ON2HlMVcolo7kdcwIDAQABo4ICkDCCAoww
DAYDVR0TAQH/BAIwADAfBgNVHSMEGDAWgBRb2fod55oaC6OZdiJQhj6RyFt3qDBw
BggrBgEFBQcBAQRkMGIwLQYIKwYBBQUHMAKGIWh0dHA6Ly9jZXJ0cy5hcHBsZS5j
b20vd3dkcmc0LmRlcjAxBggrBgEFBQcwAYYlaHR0cDovL29jc3AuYXBwbGUuY29t
L29jc3AwMy13d2RyZzQwNDCCAR4GA1UdIASCARUwggERMIIBDQYJKoZIhvdjZAUB
MIH/MIHDBggrBgEFBQcCAjCBtgyBs1JlbGlhbmNlIG9uIHRoaXMgY2VydGlmaWNh
dGUgYnkgYW55IHBhcnR5IGFzc3VtZXMgYWNjZXB0YW5jZSBvZiB0aGUgdGhlbiBh
cHBsaWNhYmxlIHN0YW5kYXJkIHRlcm1zIGFuZCBjb25kaXRpb25zIG9mIHVzZSwg
Y2VydGlmaWNhdGUgcG9saWN5IGFuZCBjZXJ0aWZpY2F0aW9uIHByYWN0aWNlIHN0
YXRlbWVudHMuMDcGCCsGAQUFBwIBFitodHRwczovL3d3dy5hcHBsZS5jb20vY2Vy
dGlmaWNhdGVhdXRob3JpdHkvMB4GA1UdJQQXMBUGCCsGAQUFBwMCBgkqhkiG92Nk
BA4wMwYDVR0fBCwwKjAooCagJIYiaHR0cDovL2NybC5hcHBsZS5jb20vd3dkcmc0
LTEwLmNybDAdBgNVHQ4EFgQUrvR3CokTbYafUk5QqEmUAD6TXWEwDgYDVR0PAQH/
BAQDAgeAMDEGCiqGSIb3Y2QGARAEIwwhcGFzcy5jb20uc2FtYmFicmF6aWxtaWFt
aS5yZXdhcmRzMBAGCiqGSIb3Y2QGAwIEAgUAMA0GCSqGSIb3DQEBCwUAA4IBAQCJ
PGjXiDOAR031iVZaEqzgR35ebnLKs2brF1kWk3XY5EFI42C4mYu374RtURGkWuQ+
/mI55NB+upwtEQ7lJ2olOLAlDjG8aX1LS2iy5uOIPtuDD8nF2KqCWooqVMQq8TsJ
CDsrOU+kj9PsTEa/4digBT3xTssM33gWt7J9k2RycVu4FqXh/TKKLhGCz99LK0HW
cJSrBgD4isIt396ZjpfsDWHXzanG2tNheEHrITCurr5i300xKrZV8ZIUwY2zWv+P
8QSeLdLI/vaEhAyraxKcp052rv0kQss7+zSkUORT7dGlfpG+Dvd16JkZpQLj1bkm
WhdunFT2OtbmjEAQ0LO2
-----END CERTIFICATE-----`;
// Apple Worldwide Developer Relations CA - G4 (público, vence em 2030)
const WWDR_PEM = `-----BEGIN CERTIFICATE-----
MIIEVTCCAz2gAwIBAgIUE9x3lVJx5T3GMujM/+Uh88zFztIwDQYJKoZIhvcNAQEL
BQAwYjELMAkGA1UEBhMCVVMxEzARBgNVBAoTCkFwcGxlIEluYy4xJjAkBgNVBAsT
HUFwcGxlIENlcnRpZmljYXRpb24gQXV0aG9yaXR5MRYwFAYDVQQDEw1BcHBsZSBS
b290IENBMB4XDTIwMTIxNjE5MzYwNFoXDTMwMTIxMDAwMDAwMFowdTFEMEIGA1UE
Aww7QXBwbGUgV29ybGR3aWRlIERldmVsb3BlciBSZWxhdGlvbnMgQ2VydGlmaWNh
dGlvbiBBdXRob3JpdHkxCzAJBgNVBAsMAkc0MRMwEQYDVQQKDApBcHBsZSBJbmMu
MQswCQYDVQQGEwJVUzCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBANAf
eKp6JzKwRl/nF3bYoJ0OKY6tPTKlxGs3yeRBkWq3eXFdDDQEYHX3rkOPR8SGHgjo
v9Y5Ui8eZ/xx8YJtPH4GUnadLLzVQ+mxtLxAOnhRXVGhJeG+bJGdayFZGEHVD41t
QSo5SiHgkJ9OE0/QjJoyuNdqkh4laqQyziIZhQVg3AJK8lrrd3kCfcCXVGySjnYB
5kaP5eYq+6KwrRitbTOFOCOL6oqW7Z+uZk+jDEAnbZXQYojZQykn/e2kv1MukBVl
PNkuYmQzHWxq3Y4hqqRfFcYw7V/mjDaSlLfcOQIA+2SM1AyB8j/VNJeHdSbCb64D
YyEMe9QbsWLFApy9/a8CAwEAAaOB7zCB7DASBgNVHRMBAf8ECDAGAQH/AgEAMB8G
A1UdIwQYMBaAFCvQaUeUdgn+9GuNLkCm90dNfwheMEQGCCsGAQUFBwEBBDgwNjA0
BggrBgEFBQcwAYYoaHR0cDovL29jc3AuYXBwbGUuY29tL29jc3AwMy1hcHBsZXJv
b3RjYTAuBgNVHR8EJzAlMCOgIaAfhh1odHRwOi8vY3JsLmFwcGxlLmNvbS9yb290
LmNybDAdBgNVHQ4EFgQUW9n6HeeaGgujmXYiUIY+kchbd6gwDgYDVR0PAQH/BAQD
AgEGMBAGCiqGSIb3Y2QGAgEEAgUAMA0GCSqGSIb3DQEBCwUAA4IBAQA/Vj2e5bbD
eeZFIGi9v3OLLBKeAuOugCKMBB7DUshwgKj7zqew1UJEggOCTwb8O0kU+9h0UoWv
p50h5wESA5/NQFjQAde/MoMrU1goPO6cn1R2PWQnxn6NHThNLa6B5rmluJyJlPef
x4elUWY0GzlxOSTjh2fvpbFoe4zuPfeutnvi0v/fYcZqdUmVIkSoBPyUuAsuORFJ
EtHlgepZAE9bPFo22noicwkJac3AfOriJP6YRLj477JxPxpd1F1+M02cHSS+APCQ
A1iZQT0xWmJArzmoUUOSqwSonMJNsUvSq3xKX+udO7xPiEAGE/+QF4oIRynoYpgp
pU8RBWk6z/Kf
-----END CERTIFICATE-----`;

// ---------- utilidades binárias ----------
const u8ToBin = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return s; };
const binToU8 = s => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
const b64ToU8 = b => binToU8(atob(b));
const u8ToB64 = u => btoa(u8ToBin(u));
const pemToU8 = pem => b64ToU8(pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, ''));
const toPem = (u, tipo) => `-----BEGIN ${tipo}-----\n${u8ToB64(u).match(/.{1,64}/g).join('\n')}\n-----END ${tipo}-----\n`;
const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
const A = asn1.Class, T = asn1.Type;
const seq = v => asn1.create(A.UNIVERSAL, T.SEQUENCE, true, v);
const set = v => asn1.create(A.UNIVERSAL, T.SET, true, v);
const oid = o => asn1.create(A.UNIVERSAL, T.OID, false, asn1.oidToDer(o).getBytes());
const nul = () => asn1.create(A.UNIVERSAL, T.NULL, false, '');
const int = n => asn1.create(A.UNIVERSAL, T.INTEGER, false, String.fromCharCode(n));
const der = o => asn1.toDer(o).getBytes();
const OID = { sha256: '2.16.840.1.101.3.4.2.1', rsa: '1.2.840.113549.1.1.1', sha256rsa: '1.2.840.113549.1.1.11', data: '1.2.840.113549.1.7.1',
  signed: '1.2.840.113549.1.7.2', ctype: '1.2.840.113549.1.9.3', digest: '1.2.840.113549.1.9.4', stime: '1.2.840.113549.1.9.5', cn: '2.5.4.3', c: '2.5.4.6' };

// ---------- chave (criada no próprio servidor) ----------
const ALG = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
async function cfg(env, k) { const r = await env.DB.prepare('SELECT value FROM settings WHERE key = ?1').bind(k).first(); return r ? r.value : null; }
async function setCfg(env, k, v) {
  await env.DB.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(key) DO UPDATE SET value=?2, updated_at=?3').bind(k, v, new Date().toISOString()).run();
}
async function chave(env, criar) {
  let k = await cfg(env, 'wallet_key');
  if (!k && criar) {
    const par = await crypto.subtle.generateKey({ ...ALG, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify']);
    const pk = new Uint8Array(await crypto.subtle.exportKey('pkcs8', par.privateKey));
    const pub = new Uint8Array(await crypto.subtle.exportKey('spki', par.publicKey));
    k = JSON.stringify({ pk: u8ToB64(pk), pub: u8ToB64(pub) });
    await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ('wallet_key', ?1, ?2)").bind(k, new Date().toISOString()).run();
    k = await cfg(env, 'wallet_key');
  }
  if (!k) return null;
  const j = JSON.parse(k);
  return { priv: await crypto.subtle.importKey('pkcs8', b64ToU8(j.pk), ALG, false, ['sign']), pub: b64ToU8(j.pub) };
}
const assinar = async (key, binStr) => u8ToBin(new Uint8Array(await crypto.subtle.sign(ALG, key, binToU8(binStr))));

// Pedido de certificado (CSR) para subir no portal da Apple
async function csr(env) {
  const k = await chave(env, true);
  const nome = seq([
    set([seq([oid(OID.cn), asn1.create(A.UNIVERSAL, T.UTF8, false, 'Samba Rewards Pass')])]),
    set([seq([oid(OID.c), asn1.create(A.UNIVERSAL, T.PRINTABLESTRING, false, 'US')])]),
  ]);
  const info = seq([int(0), nome, asn1.fromDer(u8ToBin(k.pub)), asn1.create(A.CONTEXT_SPECIFIC, 0, true, [])]);
  const sig = await assinar(k.priv, der(info));
  const req = seq([info, seq([oid(OID.sha256rsa), nul()]), asn1.create(A.UNIVERSAL, T.BITSTRING, false, '\x00' + sig)]);
  return toPem(binToU8(der(req)), 'CERTIFICATE REQUEST');
}

// Assinatura PKCS#7 destacada do manifest.json (o que a Apple exige no arquivo "signature")
async function assinatura(env, manifest) {
  const k = await chave(env, false);
  const cert = asn1.fromDer(u8ToBin(pemToU8(PASS_CERT_PEM))), wwdr = asn1.fromDer(u8ToBin(pemToU8(WWDR_PEM)));
  const tbs = cert.value[0].value, temVersao = tbs[0].tagClass === A.CONTEXT_SPECIFIC;
  const serial = tbs[temVersao ? 1 : 0], emissor = tbs[temVersao ? 3 : 2];
  const dig = u8ToBin(new Uint8Array(await crypto.subtle.digest('SHA-256', manifest)));
  const attrs = [
    seq([oid(OID.ctype), set([oid(OID.data)])]),
    seq([oid(OID.stime), set([asn1.create(A.UNIVERSAL, T.UTCTIME, false, asn1.dateToUtcTime(new Date()))])]),
    seq([oid(OID.digest), set([asn1.create(A.UNIVERSAL, T.OCTETSTRING, false, dig)])]),
  ].sort((a, b) => (der(a) < der(b) ? -1 : 1));
  const sig = await assinar(k.priv, der(set(attrs)));
  const signer = seq([int(1), seq([emissor, serial]), seq([oid(OID.sha256), nul()]),
    asn1.create(A.CONTEXT_SPECIFIC, 0, true, attrs), seq([oid(OID.rsa), nul()]), asn1.create(A.UNIVERSAL, T.OCTETSTRING, false, sig)]);
  const sd = seq([int(1), set([seq([oid(OID.sha256), nul()])]), seq([oid(OID.data)]),
    asn1.create(A.CONTEXT_SPECIFIC, 0, true, [cert, wwdr]), set([signer])]);
  return binToU8(der(seq([oid(OID.signed), asn1.create(A.CONTEXT_SPECIFIC, 0, true, [sd])])));
}

// ---------- dados do cliente ----------
const NOMES = { brigadeiro: 'Free brigadeiro', carimbo_bebida: 'Free soda or juice', carimbo_entrada: 'Free appetizer' };
const dataCurta = iso => { const d = new Date(String(iso).replace(' ', 'T') + (/[zZ+]/.test(String(iso).slice(10)) ? '' : 'Z')); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' }); };
const dataNY = iso => { const d = new Date(String(iso).replace(' ', 'T') + (/[zZ+]/.test(String(iso).slice(10)) ? '' : 'Z')); return isNaN(d) ? '' : d.toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); };
const primeiro = n => String(n || '').trim().split(/\s+/).slice(0, 2).join(' ').slice(0, 24) || 'Member';
const sqlData = col => `CASE WHEN ${col} LIKE '____-__-__ %' THEN replace(${col},' ','T')||'Z' ELSE ${col} END`;

// Mudou o visual do cartão? Atualize esta data para os iPhones baixarem o cartão novo.
const DESIGN_DESDE = '2026-12-08T12:58:00Z';
async function ultimaMudanca(env, c, apple) {
  const qs = [
    `SELECT MAX(${sqlData('created_at')}) AS t FROM signups WHERE phone = ?1`,
    `SELECT MAX(${sqlData('redeemed_at')}) AS t FROM signups WHERE phone = ?1`,
    'SELECT MAX(at) AS t FROM visits WHERE phone = ?1',
    'SELECT MAX(MAX(created_at), COALESCE(MAX(used_at), \'\')) AS t FROM rewards WHERE phone = ?1',
    'SELECT MAX(COALESCE(MAX(used_at), \'\'), COALESCE(MAX(CASE WHEN inicio <= ?2 THEN inicio END), \'\')) AS t FROM ofertas WHERE phone = ?1',
  ];
  const iso = new Date().toISOString();
  qs.push("SELECT updated_at AS t FROM settings WHERE key = 'wallet_msg' AND ?1 = ?1");
  const rs = await env.DB.batch(qs.map(q => q.includes('?2') ? env.DB.prepare(q).bind(c.phone, iso) : env.DB.prepare(q).bind(c.phone)));
  const extra = [];
  if (apple) {
    extra.push(inicioFaixa().toISOString());
    const [fr, rg] = await env.DB.batch([
      env.DB.prepare("SELECT updated_at AS t FROM settings WHERE key = 'wallet_frase'"),
      env.DB.prepare('SELECT MIN(created_at) AS t FROM wallet_reg WHERE serial = ?1').bind(c.code),
    ]);
    const f = (fr.results[0] || {}).t; if (f) extra.push(f);
    const r = (rg.results[0] || {}).t; if (r) extra.push(new Date(new Date(r).getTime() + 3000).toISOString());
  }
  const t = [...rs.map(r => (r.results[0] || {}).t).filter(Boolean), ...extra, DESIGN_DESDE].sort().pop();
  const d = new Date(t || c.created_at);
  return isNaN(d) ? new Date(0) : new Date(Math.floor(d.getTime() / 1000) * 1000);
}

async function dadosCartao(env, c, h) {
  await h.garantirPremios(env, c);
  const iso = new Date().toISOString(), agora = Date.now();
  const n = await h.carimbos(env, c.phone), shown = ((n - 1) % 10) + 1;
  const [rw, of] = await env.DB.batch([
    env.DB.prepare('SELECT type, label, expires_at FROM rewards WHERE phone = ?1 AND used_at IS NULL AND expires_at > ?2 ORDER BY expires_at').bind(c.phone, iso),
    env.DB.prepare('SELECT label, inicio, fim FROM ofertas WHERE phone = ?1 AND used_at IS NULL AND fim > ?2 AND inicio <= ?2 ORDER BY fim').bind(c.phone, iso),
  ]);
  const premios = [];
  const st = c.redeemed_at ? 'used' : agora < new Date(c.valid_from || c.created_at) ? 'not_yet' : agora > new Date(c.expires_at) ? 'expired' : 'valid';
  if (st === 'valid') premios.push({ nome: 'Free appetizer (welcome)', ate: c.expires_at });
  else if (st === 'not_yet') premios.push({ nome: `Free appetizer (welcome) from ${dataCurta(c.valid_from)}`, ate: c.expires_at, depois: true });
  for (const r of rw.results) premios.push({ nome: NOMES[r.type] || String(r.label || '').replace(/^\W+\s*/u, ''), ate: r.expires_at, hoje: r.type === 'brigadeiro' });
  for (const o of of.results) premios.push({ nome: o.label, ate: o.fim });
  const prontos = premios.filter(p => !p.depois);
  const resumo = !prontos.length ? 'None yet' : prontos.length === 1 ? prontos[0].nome.replace(/ \(welcome\)/, '') : `${prontos.length} rewards`;
  const prox = shown < 5 ? [`${5 - shown} more visit${5 - shown > 1 ? 's' : ''}`, 'to your free drink']
    : shown < 10 ? [`${10 - shown} more visit${10 - shown > 1 ? 's' : ''}`, 'to your free appetizer'] : ['Card complete!', 'free appetizer earned'];
  const pontos = Array.from({ length: 10 }, (_, i) => i + 1 <= shown ? '●' : i === 4 ? '🥤' : i === 9 ? '🎁' : '○').join(' ');
  const listaPremios = premios.length ? premios.map(p => `• ${p.nome}${p.hoje ? ' — today only' : p.ate && !p.depois ? ` — valid until ${dataCurta(p.ate)}` : ''}`).join('\n') : 'No rewards right now. Keep collecting stamps!';
  return { iso, shown, prox, pontos, resumo, listaPremios, premios, prontos };
}
// ---------- frase da tela bloqueada (perto do restaurante) ----------
const nyAgora = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false, weekday: 'short' })
    .formatToParts(d).filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour) % 24, sem: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
};
// faixas do dia em que a frase geral muda: 0h, 12h, 17h, 22h (horário de Miami)
const FAIXAS = [0, 12, 17, 22];
function inicioFaixa(d = new Date()) {
  const n = nyAgora(d), h = FAIXAS.filter(x => x <= n.hora).pop();
  // volta no tempo até a hora da faixa (no máx. 12h, em passos de 1 min não precisa: acha pelo relógio)
  const t = new Date(d.getTime() - ((n.hora - h) * 3600e3) - (d.getUTCMinutes() * 60e3) - (d.getUTCSeconds() * 1e3) - d.getUTCMilliseconds());
  return t;
}
function fraseGeral(d = new Date()) {
  const { hora, sem } = nyAgora(d), feijoada = sem === 3 || sem === 6 || sem === 0, util = sem >= 1 && sem <= 5;
  if (hora >= 17 && hora < 22) return 'Pizza night at Samba 🍕 Stop by!';
  if (feijoada && hora < 17) return 'Today is Feijoada Day 🇧🇷 Stop by Samba Brazil';
  if (util && hora >= 12 && hora < 17) return 'Lunch special is on 🍽 Stop by Samba Brazil';
  return "It's picanha o'clock 🔥 Samba Brazil is right around the corner";
}
async function fraseCampanha(env) {
  const v = await cfg(env, 'wallet_frase'); if (!v) return null;
  try { const f = JSON.parse(v), ag = new Date().toISOString(); return f.texto && (!f.inicio || f.inicio <= ag) && (!f.fim || f.fim > ag) ? f : null; } catch (e) { return null; }
}
async function fraseLocal(env, c, d) {
  const brig = d.prontos.find(p => p.hoje);
  if (brig) return '🍫 Your free brigadeiro is waiting! Show this card to your server';
  if (d.prontos.length) return `🎁 Your ${d.resumo === `${d.prontos.length} rewards` ? 'rewards are' : d.resumo.toLowerCase() + ' is'} waiting at Samba Brazil`;
  const hoje = nyAgora().dia;
  if (c.bday && String(c.bday).slice(5, 10) === hoje.slice(5)) return '🎂 Happy birthday! Celebrate with us at Samba Brazil';
  const camp = await fraseCampanha(env); if (camp) return camp.texto;
  const falta = d.shown < 5 ? 5 - d.shown : d.shown < 10 ? 10 - d.shown : 0;
  if (falta && falta <= 2) return `You're ${falta} stamp${falta > 1 ? 's' : ''} away from a free ${d.shown < 5 ? 'drink 🥤' : 'appetizer 🍤'} Stop by Samba!`;
  return fraseGeral();
}
async function montarPass(env, c, h) {
  const dd = await dadosCartao(env, c, h);
  const { shown, prox, pontos, resumo, listaPremios, prontos } = dd;
  const pass = {
    formatVersion: 1, passTypeIdentifier: PASS_TYPE, teamIdentifier: TEAM, serialNumber: c.code,
    organizationName: 'Samba Brazil Restaurant', description: 'Samba Rewards card',
    foregroundColor: 'rgb(246,236,212)', backgroundColor: 'rgb(10,46,26)', labelColor: 'rgb(226,189,102)', footerBackgroundColor: 'rgb(10,46,26)',
    locations: [{ latitude: 25.8602, longitude: -80.1208, relevantText: await fraseLocal(env, c, dd) }], maxDistance: 300,
    webServiceURL: h.self + '/wallet', authenticationToken: await token(env, c.code),
    barcodes: [{ format: 'PKBarcodeFormatQR', message: `${SITE}/c/?${String(c.code).replace(/^SAMBA-/i, '')}`, messageEncoding: 'iso-8859-1', altText: c.code }],
    posterGeneric: {
      headerFields: [{ key: 'stamps', label: 'STAMPS', value: `${shown} / 10`, changeMessage: 'Stamp added: %@' }],
      primaryFields: [{ key: 'member', label: 'MEMBER', value: primeiro(c.name) },
        { key: 'progress', label: `${prox[0]} ${prox[1]}`.toUpperCase(), value: pontos, textAlignment: 'PKTextAlignmentRight' }],
      footerFields: [{ key: 'rewards', value: prontos.length ? `🎁 Reward ready: ${resumo}` : '🇧🇷 Samba Rewards', changeMessage: '🎉 Samba Rewards: %@' }],
      backFields: [],
    },
    storeCard: {
      headerFields: [{ key: 'stamps', label: 'STAMPS', value: `${shown} / 10`, changeMessage: 'Stamp added: %@' }],
      primaryFields: [{ key: 'next', label: prox[1].toUpperCase(), value: prox[0] }],
      secondaryFields: [{ key: 'member', label: 'MEMBER', value: primeiro(c.name) },
        { key: 'rewards', label: 'REWARDS READY', value: resumo, textAlignment: 'PKTextAlignmentRight', changeMessage: '🎉 Samba Rewards: %@' }],
      auxiliaryFields: [{ key: 'invite', label: 'INVITE FRIENDS', value: '10% off each' },
        { key: 'bday', label: 'BIRTHDAY', value: 'Free dessert 🎂', textAlignment: 'PKTextAlignmentRight' }],
      backFields: [
        { key: 'premios', label: 'Your rewards', value: listaPremios },
        { key: 'como', label: 'How it works', value: '1 stamp per visit (joining counts as your first). 5th stamp: free soda or juice. 10th stamp: free appetizer up to $16. Stamp rewards are valid for 60 days. One coupon or reward per table per visit.' },
        { key: 'convite', label: 'Invite a friend', value: `Your friend gets a free appetizer, and you get 10% off when they come in: ${SITE}/convite/?ref=${c.code}&de=${encodeURIComponent(primeiro(c.name).split(' ')[0])}` },
        { key: 'conta', label: 'My Samba Rewards', value: `${SITE}/conta/?${String(c.code).replace(/^SAMBA-/i, '')}` },
        { key: 'menu', label: 'Menu', value: `${SITE}/menu/` },
        { key: 'onde', label: 'Samba Brazil Restaurant & Pizzas', value: '7438 Collins Ave, Miami Beach, FL\nEvery day, 12pm – 10pm' },
        { key: 'regras', label: 'Program rules', value: `${SITE}/regras/` },
      ],
    },
  };
  // boas-vindas: no dia do cadastro; quando o cartão entra na Wallet, o texto muda e o iPhone mostra a notificação
  if (dataNY(c.created_at) === nyAgora().dia) {
    await garantirTabela(env);
    const reg = await env.DB.prepare('SELECT 1 FROM wallet_reg WHERE serial = ?1 LIMIT 1').bind(c.code).first();
    const brig = await env.DB.prepare("SELECT 1 FROM rewards WHERE phone = ?1 AND type = 'brigadeiro' LIMIT 1").bind(c.phone).first();
    const val = !reg ? 'Thanks for joining Samba Rewards 🇧🇷'
      : brig ? '🍫 Welcome to Samba Rewards! Your free brigadeiro is waiting today. Show this card to your server.'
      : `🇧🇷 Welcome to Samba Rewards! Your free appetizer is ready from ${dataCurta(c.valid_from || c.created_at)}.`;
    pass.storeCard.backFields.unshift({ key: 'welcome', label: 'Welcome', value: val, changeMessage: '%@' });
  }
  const msg = await mensagem(env);
  if (msg) pass.storeCard.backFields.unshift({ key: 'aviso', label: 'News from Samba', value: msg.texto, changeMessage: '%@' });
  pass.posterGeneric.backFields = pass.storeCard.backFields;
  pass.posterGeneric.additionalInfoFields = pass.storeCard.backFields.slice(0, 2).map(f => ({ ...f, key: 'info_' + f.key }));
  const arq = { 'pass.json': strToU8(JSON.stringify(pass)) };
  for (const f of ['icon.png', 'icon@2x.png', 'icon@3x.png', 'logo.png', 'logo@2x.png', 'logo@3x.png',
    'primaryLogo.png', 'primaryLogo@2x.png', 'primaryLogo@3x.png', 'artwork@2x.png', 'artwork@3x.png']) arq[f] = b64ToU8(ASSETS[f]);
  arq['strip@2x.png'] = b64ToU8(ASSETS[`strip${shown}@2x.png`]);
  const man = {};
  for (const [nome, dados] of Object.entries(arq)) man[nome] = hex(await crypto.subtle.digest('SHA-1', dados));
  arq['manifest.json'] = strToU8(JSON.stringify(man));
  arq['signature'] = await assinatura(env, arq['manifest.json']);
  return zipSync(arq, { level: 0 });
}

async function token(env, code) {
  let seg = await cfg(env, 'wallet_secret');
  if (!seg) { seg = u8ToB64(crypto.getRandomValues(new Uint8Array(32))); await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ('wallet_secret', ?1, ?2)").bind(seg, new Date().toISOString()).run(); seg = await cfg(env, 'wallet_secret'); }
  const k = await crypto.subtle.importKey('raw', strToU8(seg), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, strToU8(PASS_TYPE + '|' + code))).slice(0, 40);
}
async function autorizado(req, env, code) {
  const a = req.headers.get('Authorization') || '';
  return a === 'ApplePass ' + (await token(env, code));
}
const pkpass = (zip, ultima) => new Response(zip, { headers: { 'Content-Type': 'application/vnd.apple.pkpass', 'Last-Modified': ultima.toUTCString(), 'Cache-Control': 'no-store' } });
const vazio = (st) => new Response(null, { status: st });
let tabela = false;
async function garantirTabela(env) {
  if (tabela) return;
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS wallet_reg (device TEXT NOT NULL, push_token TEXT, serial TEXT NOT NULL, created_at TEXT, PRIMARY KEY (device, serial))').run();
  tabela = true;
}

async function mensagem(env) {
  const v = await cfg(env, 'wallet_msg');
  if (!v) return null;
  try { const m = JSON.parse(v); return Date.now() - new Date(m.at).getTime() < 14 * 864e5 ? m : null; } catch (e) { return null; }
}
async function garantirColunas(env) {
  try { await env.DB.prepare('ALTER TABLE wallet_reg ADD COLUMN pushed_at TEXT').run(); } catch (e) {}
}
// Fila de avisos para o mensageiro (roda fora do Cloudflare e fala com a Apple). Senha: só o hash fica aqui.
const FILA_HASH = '3df83478a623435c02b65303046c07b578e1c980e8d6ba3e80437640b5719db9';
async function filaOk(req) {
  const t = req.headers.get('X-Fila') || '';
  return t && hex(await crypto.subtle.digest('SHA-256', strToU8(t))) === FILA_HASH;
}
async function fila(req, env, p) {
  if (!(await filaOk(req))) return vazio(401);
  await garantirTabela(env); await garantirColunas(env);
  if (p === '/pub/wallet/fila' && req.method === 'GET') {
    const regs = (await env.DB.prepare("SELECT device, push_token, serial, pushed_at, created_at FROM wallet_reg WHERE push_token <> ''").all()).results;
    const cache = {}, out = [];
    for (const r of regs) {
      if (!(r.serial in cache)) {
        const c = await env.DB.prepare('SELECT * FROM signups WHERE code = ?1').bind(r.serial).first();
        cache[r.serial] = c ? (await ultimaMudanca(env, c, true)).getTime() : 0;
      }
      const ref = new Date(r.pushed_at || r.created_at || 0).getTime();
      if (cache[r.serial] > ref) out.push({ device: r.device, token: r.push_token, serial: r.serial });
    }
    return Response.json({ itens: out, topic: PASS_TYPE });
  }
  if (p === '/pub/wallet/fila/ok' && req.method === 'POST') {
    let b = {}; try { b = await req.json(); } catch (e) {}
    const agora = new Date().toISOString();
    for (const it of (b.itens || []).slice(0, 500)) {
      if (it.invalido) await env.DB.prepare('DELETE FROM wallet_reg WHERE device=?1 AND serial=?2').bind(String(it.device), String(it.serial)).run();
      else await env.DB.prepare('UPDATE wallet_reg SET pushed_at=?3 WHERE device=?1 AND serial=?2').bind(String(it.device), String(it.serial), agora).run();
    }
    await setCfg(env, 'wallet_fila_visto', agora);
    return Response.json({ ok: true });
  }
  return vazio(404);
}
// Painel (só dono): status e mensagem para todos os cartões
export async function walletDono(req, env) {
  await garantirTabela(env);
  if (req.method === 'POST') {
    let b = {}; try { b = await req.json(); } catch (e) {}
    if ('frase' in b) {
      const texto = String(b.frase || '').trim().slice(0, 90);
      await setCfg(env, 'wallet_frase', texto ? JSON.stringify({ texto, inicio: b.inicio || null, fim: b.fim || null }) : '');
    } else {
      const texto = String(b.texto || '').trim().slice(0, 180);
      if (!texto) return Response.json({ erro: 'texto' }, { status: 400 });
      await setCfg(env, 'wallet_msg', JSON.stringify({ texto, at: new Date().toISOString() }));
    }
  }
  const n = await env.DB.prepare("SELECT COUNT(DISTINCT serial) AS n FROM wallet_reg WHERE push_token <> ''").first();
  return Response.json({ ok: true, cartoes: n ? n.n : 0, mensagem: await mensagem(env), fraseCfg: await cfg(env, 'wallet_frase'), fraseAgora: fraseGeral(), mensageiro: await cfg(env, 'wallet_fila_visto') });
}

// ---------- Google Wallet ----------
async function gwTabela(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS gw_obj (code TEXT PRIMARY KEY, synced_at TEXT)').run();
}
async function gwObjeto(env, c, h) {
  const d = await dadosCartao(env, c, h);
  const curto = String(c.code).replace(/^SAMBA-/i, '');
  return G.objeto({
    code: c.code, nome: primeiro(c.name), shown: d.shown, prox: d.prox, pontos: d.pontos, resumo: d.resumo,
    qr: `${SITE}/c/?${curto}`, conta: `${SITE}/conta/?${curto}`, msg: await mensagem(env),
    convite: `${SITE}/convite/?ref=${c.code}&de=${encodeURIComponent(primeiro(c.name).split(' ')[0])}`,
  });
}
let gwClasseOk = false;
async function gwClasse(env) {
  if (gwClasseOk) return;
  const r = await G.api(env, 'GET', '/genericClass/' + G.GW.classId);
  if (r.st === 404) { const i = await G.api(env, 'POST', '/genericClass', G.classe()); if (i.st >= 300) throw new Error('classe ' + JSON.stringify(i.j).slice(0, 300)); }
  else if (r.st >= 300) throw new Error('classe ' + r.st + ' ' + JSON.stringify(r.j).slice(0, 300));
  else if (!r.j.classTemplateInfo || r.j.hexBackgroundColor !== '#0a2e1a') {
    const u = await G.api(env, 'PUT', '/genericClass/' + G.GW.classId, { ...G.classe(), reviewStatus: r.j.reviewStatus === 'APPROVED' ? 'UNDER_REVIEW' : (r.j.reviewStatus || 'UNDER_REVIEW') });
    if (u.st >= 300) throw new Error('classe put ' + JSON.stringify(u.j).slice(0, 300));
  }
  gwClasseOk = true;
}
// Atualiza no Google os cartões Android que mudaram desde a última sincronização
export async function gwSync(env, h) {
  await gwTabela(env);
  const regs = (await env.DB.prepare('SELECT code, synced_at FROM gw_obj').all()).results;
  let n = 0;
  for (const r of regs) {
    const c = await env.DB.prepare('SELECT * FROM signups WHERE code = ?1').bind(r.code).first();
    if (!c) continue;
    if ((await ultimaMudanca(env, c)).getTime() <= new Date(r.synced_at || 0).getTime()) continue;
    const o = await gwObjeto(env, c, h);
    const u = await G.api(env, 'PUT', '/genericObject/' + encodeURIComponent(o.id), o);
    if (u.st === 404) { await env.DB.prepare('DELETE FROM gw_obj WHERE code=?1').bind(r.code).run(); continue; }
    if (u.st < 300) { await env.DB.prepare('UPDATE gw_obj SET synced_at=?2 WHERE code=?1').bind(r.code, new Date().toISOString()).run(); n++; }
    else console.log('gw sync', r.code, u.st, JSON.stringify(u.j).slice(0, 300));
  }
  return n;
}

// h = { garantirPremios, carimbos, self }
export async function walletRotas(req, env, url, h) {
  const p = url.pathname;
  if (p === '/pub/wallet/csr') return new Response(await csr(env), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  const mg = p.match(/^\/pub\/gwallet\/([A-Za-z0-9-]{4,20})$/);
  if (mg && mg[1] !== 'cert') {
    const code = 'SAMBA-' + mg[1].replace(/^samba-?/i, '').toUpperCase();
    const c = await env.DB.prepare('SELECT * FROM signups WHERE code = ?1').bind(code).first();
    if (!c) return new Response('Cartão não encontrado', { status: 404 });
    try {
      await gwClasse(env);
      const o = await gwObjeto(env, c, h);
      await gwTabela(env);
      await env.DB.prepare('INSERT INTO gw_obj (code, synced_at) VALUES (?1, ?2) ON CONFLICT(code) DO UPDATE SET synced_at=?2').bind(code, new Date().toISOString()).run();
      // se o cartão já existe no Google, atualiza; o link de salvar cria se ainda não existir
      await G.api(env, 'PUT', '/genericObject/' + encodeURIComponent(o.id), o);
      return Response.redirect(await G.linkSalvar(env, o), 302);
    } catch (e) { return new Response('Google Wallet: ' + e.message, { status: 502 }); }
  }
  if (p === '/pub/gwallet/cert') return new Response(await G.certificado(env), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  if (p === '/pub/wallet/fila' || p === '/pub/wallet/fila/ok') return fila(req, env, p);
  if (p === '/pub/wallet/status') return Response.json({ certificado: !!PASS_CERT_PEM, chave: !!(await cfg(env, 'wallet_key')) });
  const mp = p.match(/^\/pub\/wallet\/([A-Za-z0-9-]{4,20})(?:\.pkpass)?$/);
  if (mp) {
    if (!PASS_CERT_PEM) return new Response('Apple Wallet em breve', { status: 503 });
    const code = 'SAMBA-' + mp[1].replace(/^samba-?/i, '').toUpperCase();
    const c = await env.DB.prepare('SELECT * FROM signups WHERE code = ?1').bind(code).first();
    if (!c) return new Response('Cartão não encontrado', { status: 404 });
    const zip = await montarPass(env, c, h);
    const r = pkpass(zip, await ultimaMudanca(env, c, true));
    r.headers.set('Content-Disposition', `attachment; filename="SambaRewards.pkpass"`);
    return r;
  }
  if (!p.startsWith('/wallet/v1/')) return null;
  await garantirTabela(env);
  const partes = p.slice('/wallet/v1/'.length).split('/').map(decodeURIComponent);
  if (partes[0] === 'log' && req.method === 'POST') { try { console.log('wallet log', JSON.stringify(await req.json()).slice(0, 500)); } catch (e) {} return vazio(200); }
  if (partes[0] === 'devices' && partes[2] === 'registrations' && partes[3] === PASS_TYPE) {
    const dev = partes[1], serial = partes[4];
    if (serial) {
      if (!(await autorizado(req, env, serial))) return vazio(401);
      if (req.method === 'POST') {
        let b = {}; try { b = await req.json(); } catch (e) {}
        const ja = await env.DB.prepare('SELECT 1 FROM wallet_reg WHERE device=?1 AND serial=?2').bind(dev, serial).first();
        await env.DB.prepare('INSERT INTO wallet_reg (device, push_token, serial, created_at) VALUES (?1,?2,?3,?4) ON CONFLICT(device, serial) DO UPDATE SET push_token=?2')
          .bind(dev, String(b.pushToken || ''), serial, new Date().toISOString()).run();
        return vazio(ja ? 200 : 201);
      }
      if (req.method === 'DELETE') { await env.DB.prepare('DELETE FROM wallet_reg WHERE device=?1 AND serial=?2').bind(dev, serial).run(); return vazio(200); }
      return vazio(405);
    }
    if (req.method !== 'GET') return vazio(405);
    const regs = (await env.DB.prepare('SELECT serial FROM wallet_reg WHERE device=?1').bind(dev).all()).results;
    if (!regs.length) return vazio(404);
    const desde = Number(url.searchParams.get('passesUpdatedSince') || 0);
    let maior = desde; const mudaram = [];
    for (const r of regs) {
      const c = await env.DB.prepare('SELECT * FROM signups WHERE code = ?1').bind(r.serial).first();
      if (!c) continue;
      const t = Math.floor((await ultimaMudanca(env, c, true)).getTime() / 1000);
      if (!desde || t > desde) mudaram.push(r.serial);
      if (t > maior) maior = t;
    }
    if (!mudaram.length) return vazio(204);
    return Response.json({ serialNumbers: mudaram, lastUpdated: String(maior) });
  }
  if (partes[0] === 'passes' && partes[1] === PASS_TYPE && partes[2] && req.method === 'GET') {
    const serial = partes[2];
    if (!(await autorizado(req, env, serial))) return vazio(401);
    const c = await env.DB.prepare('SELECT * FROM signups WHERE code = ?1').bind(serial).first();
    if (!c) return vazio(404);
    const ultima = await ultimaMudanca(env, c, true), ims = Date.parse(req.headers.get('If-Modified-Since') || '');
    if (ims && ultima.getTime() <= ims) return vazio(304);
    return pkpass(await montarPass(env, c, h), ultima);
  }
  return vazio(404);
}
