// Samba Rewards no Google Wallet (Android). A chave privada da conta de serviço do Google é criada aqui
// dentro (settings.gw_key) e só o certificado público foi enviado ao Google Cloud.
import { asn1 } from './vendor-wallet.js';

export const GW = {
  issuer: '3388000000023245611',
  sa: 'samba-wallet@samba-wallet.iam.gserviceaccount.com',
  kid: 'f5cf18faa8f0085db259a2ae41a645a81959e93a',
  classId: '3388000000023245611.samba_rewards',
  site: 'https://sambabrazilmiami.com',
};
const ALG = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
const enc = new TextEncoder();
const u8ToBin = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return s; };
const binToU8 = s => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
const b64 = u => btoa(u8ToBin(u));
const b64url = u => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const A = asn1.Class, T = asn1.Type;
const seq = v => asn1.create(A.UNIVERSAL, T.SEQUENCE, true, v);
const set = v => asn1.create(A.UNIVERSAL, T.SET, true, v);
const oid = o => asn1.create(A.UNIVERSAL, T.OID, false, asn1.oidToDer(o).getBytes());
const der = o => asn1.toDer(o).getBytes();

async function cfg(env, k) { const r = await env.DB.prepare('SELECT value FROM settings WHERE key = ?1').bind(k).first(); return r ? r.value : null; }
async function chave(env, criar) {
  let k = await cfg(env, 'gw_key');
  if (!k && criar) {
    const par = await crypto.subtle.generateKey({ ...ALG, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['sign', 'verify']);
    const pk = new Uint8Array(await crypto.subtle.exportKey('pkcs8', par.privateKey));
    const pub = new Uint8Array(await crypto.subtle.exportKey('spki', par.publicKey));
    await env.DB.prepare("INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ('gw_key', ?1, ?2)").bind(JSON.stringify({ pk: b64(pk), pub: b64(pub) }), new Date().toISOString()).run();
    k = await cfg(env, 'gw_key');
  }
  if (!k) return null;
  const j = JSON.parse(k);
  return { priv: await crypto.subtle.importKey('pkcs8', binToU8(atob(j.pk)), ALG, false, ['sign']), pub: binToU8(atob(j.pub)) };
}
const assinar = async (key, bytes) => new Uint8Array(await crypto.subtle.sign(ALG, key, bytes));

// Certificado autoassinado (só a parte pública) para subir na conta de serviço do Google Cloud
export async function certificado(env) {
  const k = await chave(env, true);
  const nome = seq([set([seq([oid('2.5.4.3'), asn1.create(A.UNIVERSAL, T.UTF8, false, 'Samba Rewards Google Wallet')])])]);
  const alg = seq([oid('1.2.840.113549.1.1.11'), asn1.create(A.UNIVERSAL, T.NULL, false, '')]);
  const ini = new Date(Date.now() - 864e5), fim = new Date(Date.now() + 9 * 365 * 864e5);
  const tbs = seq([
    asn1.create(A.CONTEXT_SPECIFIC, 0, true, [asn1.create(A.UNIVERSAL, T.INTEGER, false, String.fromCharCode(2))]),
    asn1.create(A.UNIVERSAL, T.INTEGER, false, '\x01' + u8ToBin(crypto.getRandomValues(new Uint8Array(15)))),
    alg, nome,
    seq([asn1.create(A.UNIVERSAL, T.UTCTIME, false, asn1.dateToUtcTime(ini)), asn1.create(A.UNIVERSAL, T.UTCTIME, false, asn1.dateToUtcTime(fim))]),
    nome, asn1.fromDer(u8ToBin(k.pub)),
  ]);
  const sig = await assinar(k.priv, binToU8(der(tbs)));
  const cert = binToU8(der(seq([tbs, alg, asn1.create(A.UNIVERSAL, T.BITSTRING, false, '\x00' + u8ToBin(sig))])));
  return `-----BEGIN CERTIFICATE-----\n${b64(cert).match(/.{1,64}/g).join('\n')}\n-----END CERTIFICATE-----\n`;
}

async function jwt(env, claims) {
  const k = await chave(env, false);
  const h = b64url(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: GW.kid })));
  const p = b64url(enc.encode(JSON.stringify(claims)));
  return `${h}.${p}.${b64url(await assinar(k.priv, enc.encode(`${h}.${p}`)))}`;
}
let tok = null;
async function token(env) {
  if (tok && tok.ate > Date.now() + 60000) return tok.t;
  const agora = Math.floor(Date.now() / 1000);
  const a = await jwt(env, { iss: GW.sa, scope: 'https://www.googleapis.com/auth/wallet_object.issuer', aud: 'https://oauth2.googleapis.com/token', iat: agora, exp: agora + 3600 });
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + a });
  const j = await r.json();
  if (!j.access_token) throw new Error('google token: ' + JSON.stringify(j).slice(0, 200));
  tok = { t: j.access_token, ate: Date.now() + (j.expires_in || 3600) * 1000 };
  return tok.t;
}
export async function api(env, method, path, body) {
  const r = await fetch('https://walletobjects.googleapis.com/walletobjects/v1' + path, {
    method, headers: { Authorization: 'Bearer ' + (await token(env)), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined,
  });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch (e) { j = { raw: t }; }
  return { st: r.status, j };
}

const txt = (v) => ({ defaultValue: { language: 'en-US', value: String(v) } });
export function classe() {
  return {
    id: GW.classId,
    issuerName: 'Samba Brazil Restaurant',
    reviewStatus: 'UNDER_REVIEW',
    multipleDevicesAndHoldersAllowedStatus: 'ONE_USER_ALL_DEVICES',
    hexBackgroundColor: '#0a2e1a',
    classTemplateInfo: { cardTemplateOverride: { cardRowTemplateInfos: [
      { twoItems: {
        startItem: { firstValue: { fields: [{ fieldPath: "object.textModulesData['stamps']" }] } },
        endItem: { firstValue: { fields: [{ fieldPath: "object.textModulesData['rewards']" }] } },
      } },
      { oneItem: { item: { firstValue: { fields: [{ fieldPath: "object.textModulesData['next']" }] } } } },
    ] } },
    linksModuleData: { uris: [
      { uri: GW.site + '/menu/', description: 'Menu', id: 'menu' },
      { uri: 'https://maps.google.com/?q=Samba+Brazil+Restaurant+7438+Collins+Ave+Miami+Beach', description: 'Directions', id: 'mapa' },
      { uri: GW.site + '/regras/', description: 'Program rules', id: 'regras' },
    ] },
  };
}
// dados: { code, nome, shown, prox:[a,b], pontos, resumo, premios:[], conta, convite, msg }
export function objeto(d) {
  const o = {
    id: `${GW.issuer}.${d.code.replace(/[^A-Za-z0-9_.-]/g, '_')}`,
    classId: GW.classId,
    state: 'ACTIVE',
    genericType: 'GENERIC_TYPE_UNSPECIFIED',
    hexBackgroundColor: '#0a2e1a',
    logo: { sourceUri: { uri: GW.site + '/img/wallet/gw-logo.png' }, contentDescription: txt('Samba Brazil') },
    wideLogo: { sourceUri: { uri: GW.site + '/img/wallet/gw-wide-logo.png' }, contentDescription: txt('Samba Brazil Restaurant and Pizzas') },
    cardTitle: txt('Samba Rewards'),
    subheader: txt('Member'),
    header: txt(d.nome),
    heroImage: { sourceUri: { uri: GW.site + `/img/wallet/gw-hero-${d.shown}.jpg` }, contentDescription: txt('Picanha, rice, beans and vinaigrette') },
    barcode: { type: 'QR_CODE', value: d.qr, alternateText: d.code },
    textModulesData: [
      { id: 'stamps', header: 'Stamps', body: `${d.shown} / 10` },
      { id: 'next', header: 'Next reward', body: `${d.prox[0]} ${d.prox[1]}` },
      { id: 'rewards', header: 'Rewards ready', body: d.resumo },
      { id: 'how', header: 'How it works', body: '1 stamp per visit. 5th stamp: free soda or juice. 10th stamp: free appetizer up to $16. One reward per table per visit.' },
      { id: 'invite', header: 'Invite a friend', body: `Your friend gets a free appetizer, and you get 10% off: ${d.convite}` },
    ],
    linksModuleData: { uris: [{ uri: d.conta, description: 'My Samba Rewards', id: 'conta' }] },
  };
  if (d.msg) o.messages = [{ id: 'aviso_' + d.msg.at.replace(/\D/g, ''), header: 'Samba Brazil', body: d.msg.texto, messageType: 'TEXT_AND_NOTIFY' }];
  return o;
}
export async function linkSalvar(env, obj) {
  const c = await jwt(env, { iss: GW.sa, aud: 'google', typ: 'savetowallet', origins: [GW.site], payload: { genericObjects: [obj] } });
  return 'https://pay.google.com/gp/v/save/' + c;
}
