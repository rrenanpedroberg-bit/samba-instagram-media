// samba-painel v2 — painel do dono + modo garçom + automações + campanhas.
// Banco: D1 samba_clientes (o mesmo do samba-cupons).
// Secrets: PAINEL_SENHA (dono), GARCOM_PIN (garçom = mesmo PIN da tela antiga),
//          RESEND_API_KEY (campanhas por e-mail), TWILIO_SID + TWILIO_TOKEN (SMS).
const PAGE = "<!doctype html>\n<html lang=\"pt-BR\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"robots\" content=\"noindex,nofollow\">\n<meta name=\"theme-color\" content=\"#121212\">\n<title>Painel Samba Brazil</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap\" rel=\"stylesheet\">\n<style>\n:root{color-scheme:dark;--bg:#121212;--card:#1c1b19;--card2:#24221f;--line:#33302a;--gold:#d4a24c;--gold2:#f0c873;--ink:#f6efe3;--mute:#b9ae9c;--green:#3fb771;--red:#e0705f;--blue:#6fa8dc}\n*{box-sizing:border-box}\nbody{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-font-smoothing:antialiased}\nbutton,input,select,textarea{font:inherit;color:inherit}\na{color:var(--gold2)}\na.tab,a.btn{text-decoration:none}\ntd.tel{white-space:nowrap}\n.hide{display:none!important}\nbody.garcom .tab.dono{display:none}\n/* login */\n#login{min-height:100vh;display:grid;place-items:center;padding:24px 16px}\n.lbox{width:100%;max-width:360px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:28px 22px;text-align:center}\n.brand{font-family:'Playfair Display',serif;font-size:26px;color:var(--gold2);margin:0}\n.sub{color:var(--mute);font-size:13px;margin:4px 0 20px}\n.inp{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:13px 14px;outline:none}\n.inp:focus{border-color:var(--gold)}\n.btn{background:var(--gold);color:#1a1307;border:0;border-radius:12px;padding:12px 16px;font-weight:600;cursor:pointer}\n.btn:disabled{opacity:.5;cursor:default}\n.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}\n.btn.sm{padding:8px 12px;font-size:13px;border-radius:10px}\n.llogo{width:100%;max-width:260px;height:auto;display:block;margin:0 auto 6px}\n.nlogo{width:170px;height:auto;display:block;margin:0 0 4px 6px}\n.err{color:var(--red);font-size:13px;min-height:18px;margin-top:10px}\n/* layout */\n#app{display:flex;min-height:100vh}\nnav{width:220px;flex:none;border-right:1px solid var(--line);padding:22px 14px;position:sticky;top:0;height:100vh;display:flex;flex-direction:column;gap:4px}\nnav .brand{font-size:21px;padding:0 10px 2px}\nnav .sub{padding:0 10px;margin:0 0 18px}\n.tab{display:flex;align-items:center;gap:10px;background:none;border:0;border-radius:10px;padding:10px 12px;text-align:left;color:var(--mute);cursor:pointer;width:100%}\n.tab svg{width:19px;height:19px;flex:none}\n.tab.on{background:var(--card2);color:var(--ink)}\n.tab:hover{color:var(--ink)}\nnav .fim{margin-top:auto}\nmain{flex:1;min-width:0;padding:26px 28px 90px;max-width:1180px}\nh1{font-family:'Playfair Display',serif;font-size:28px;margin:0 0 2px;font-weight:700}\n.h1sub{color:var(--mute);margin:0 0 22px;font-size:14px}\nh2{font-size:15px;margin:0 0 12px;font-weight:600}\n.grid{display:grid;gap:14px}\n.kpis{grid-template-columns:repeat(4,minmax(0,1fr))}\n.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px}\n.kpi .lab{color:var(--mute);font-size:12.5px}\n.kpi .val{font-size:30px;font-weight:700;letter-spacing:-.5px;margin:4px 0 2px;font-variant-numeric:tabular-nums}\n.kpi .det{font-size:12.5px;color:var(--mute)}\n.up{color:var(--green)} .down{color:var(--red)}\n.two{grid-template-columns:1.6fr 1fr;margin-top:14px}\n.three{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:14px}\n.chart svg{width:100%;height:170px;display:block}\n.list{display:flex;flex-direction:column}\n.row{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line);cursor:pointer}\n.row:first-child{border-top:0}\n.row .n{flex:1;min-width:0}\n.row .n b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.row .n span{color:var(--mute);font-size:12.5px}\n.av{width:34px;height:34px;border-radius:50%;background:var(--card2);display:grid;place-items:center;font-weight:600;color:var(--gold2);flex:none;font-size:13px}\n.pill{font-size:11.5px;padding:3px 8px;border-radius:999px;white-space:nowrap;border:1px solid var(--line);color:var(--mute)}\n.pill.ativo{color:var(--green);border-color:#2b5a3d}\n.pill.usado{color:var(--blue);border-color:#2d4a63}\n.pill.vencido{color:var(--red);border-color:#5e332c}\n.pill.aguardando{color:var(--gold2);border-color:#5c4a26}\n.empty{color:var(--mute);font-size:13.5px;padding:8px 0}\n.bars{display:flex;flex-direction:column;gap:9px}\n.bar{display:grid;grid-template-columns:92px 1fr 34px;align-items:center;gap:10px;font-size:13px}\n.bar .t{height:8px;border-radius:4px;background:var(--card2);overflow:hidden}\n.bar .t i{display:block;height:100%;background:var(--gold);border-radius:4px}\n.bar .v{text-align:right;color:var(--mute);font-variant-numeric:tabular-nums}\n/* clientes */\n.tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px}\n.tools .inp{max-width:320px;padding:10px 13px}\n.chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}\n.chip{border:1px solid var(--line);background:none;color:var(--mute);border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer}\n.chip.on{background:var(--gold);border-color:var(--gold);color:#1a1307;font-weight:600}\n.chip em{font-style:normal;opacity:.7;margin-left:4px}\ntable{width:100%;border-collapse:collapse;font-size:13.5px}\nth{color:var(--mute);font-weight:500;text-align:left;padding:10px 10px;border-bottom:1px solid var(--line);font-size:12.5px;white-space:nowrap}\ntd{padding:11px 10px;border-bottom:1px solid var(--line);vertical-align:middle}\ntbody tr{cursor:pointer}\ntbody tr:hover td{background:var(--card2)}\ntd.mute{color:var(--mute)}\n.tablewrap{overflow-x:auto}\n/* grupos */\n.groups{grid-template-columns:repeat(3,minmax(0,1fr))}\n.grp .big{font-size:28px;font-weight:700;margin:6px 0 2px}\n.grp p{color:var(--mute);font-size:13px;margin:0 0 12px;min-height:38px}\n.grp .acts{display:flex;gap:8px;flex-wrap:wrap}\n/* ofertas */\n.offers{grid-template-columns:repeat(3,minmax(0,1fr))}\n.offer h3{margin:0 0 4px;font-size:15px}\n.offer p{margin:0 0 10px;color:var(--mute);font-size:13px}\n.offer .ex{background:var(--bg);border:1px dashed var(--line);border-radius:10px;padding:10px;font-size:12.5px;color:var(--ink)}\n.soon{display:inline-block;font-size:11px;color:var(--gold2);border:1px solid #5c4a26;border-radius:999px;padding:2px 8px;margin-left:6px;vertical-align:middle}\n/* drawer */\n#veil{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:20}\n#drawer{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:var(--card);border-left:1px solid var(--line);z-index:21;padding:22px 20px;overflow:auto}\n#drawer h3{font-family:'Playfair Display',serif;font-size:22px;margin:0}\n.kv{display:grid;grid-template-columns:120px 1fr;gap:8px 12px;font-size:13.5px;margin:16px 0}\n.kv dt{color:var(--mute)} .kv dd{margin:0;word-break:break-word}\n.x{float:right;background:none;border:0;color:var(--mute);font-size:24px;cursor:pointer;line-height:1}\n/* gar\u00e7om */\n.scan{position:relative;background:#000;border-radius:16px;overflow:hidden;aspect-ratio:1/1;max-width:420px}\n.scan video{width:100%;height:100%;object-fit:cover;display:block}\n.scan .mira{position:absolute;inset:18%;border:3px solid var(--gold2);border-radius:18px;box-shadow:0 0 0 999px rgba(0,0,0,.35)}\n.scan .msg{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-size:13px;color:#fff;text-shadow:0 1px 3px #000}\n.gwrap{display:grid;grid-template-columns:minmax(0,420px) 1fr;gap:18px;align-items:start}\n.res{border-radius:16px;padding:18px;border:1px solid var(--line);background:var(--card)}\n.res.ok{border-color:#2b5a3d;background:#15241a}\n.res.bad{border-color:#5e332c;background:#2a1714}\n.res.done{border-color:#2d4a63;background:#142231}\n.res .big{font-size:22px;font-weight:700;margin-bottom:4px}\n.res p{margin:4px 0;color:var(--mute)}\n.res .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}\n.pick{display:block;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:8px;cursor:pointer}\n.pick small{display:block;color:var(--mute);margin-top:2px}\n.btn.green{background:var(--green);color:#06140c}\n.btn.big{padding:14px 18px;font-size:16px}\n/* automa\u00e7\u00f5es / campanhas */\n.auto{display:flex;flex-direction:column;gap:12px}\n.arow{display:flex;gap:14px;align-items:flex-start}\n.arow .txt{flex:1;min-width:0}\n.arow h3{margin:0 0 2px;font-size:15px}\n.arow p{margin:0;color:var(--mute);font-size:13px}\n.sw{position:relative;width:46px;height:28px;flex:none;cursor:pointer}\n.sw input{opacity:0;width:0;height:0}\n.sw span{position:absolute;inset:0;background:#3a3631;border-radius:999px;transition:.2s}\n.sw span:before{content:'';position:absolute;width:22px;height:22px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}\n.sw input:checked+span{background:var(--green)}\n.sw input:checked+span:before{transform:translateX(18px)}\n.langs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}\n.langs label{font-size:12px;color:var(--mute)}\ntextarea.inp{min-height:96px;resize:vertical;font-size:13.5px;line-height:1.45}\n.count{font-size:11.5px;color:var(--mute);text-align:right;margin-top:3px}\n.count.warn{color:var(--gold2)}\n.status{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:12px;border:1px solid var(--line);font-size:13.5px;margin-bottom:14px}\n.status.ok{border-color:#2b5a3d;color:#bfe8cf}\n.status.wait{border-color:#5c4a26;color:#f0dcae}\n.dot{width:9px;height:9px;border-radius:50%;background:currentColor;flex:none}\n.form{display:grid;gap:12px}\n.form .row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n.form label.l{font-size:12.5px;color:var(--mute);display:block;margin-bottom:5px}\nselect.inp{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--mute) 50%),linear-gradient(135deg,var(--mute) 50%,transparent 50%);background-position:calc(100% - 18px) 55%,calc(100% - 13px) 55%;background-size:5px 5px;background-repeat:no-repeat}\n.tpl{display:flex;gap:8px;flex-wrap:wrap}\ndetails.more summary{cursor:pointer;color:var(--gold2);font-size:13px;margin-top:10px}\n.muted{color:var(--mute);font-size:13px}\n.testbox{border:1px dashed var(--line);border-radius:12px;padding:12px}\n/* mobile */\n@media (max-width:860px){\n  #app{display:block}\n  nav{position:fixed;bottom:0;left:0;right:0;top:auto;height:auto;width:auto;flex-direction:row;border-right:0;border-top:1px solid var(--line);background:rgba(18,18,18,.96);backdrop-filter:blur(10px);padding:6px 6px calc(6px + env(safe-area-inset-bottom));z-index:10;gap:0}\n  nav .brand,nav .sub,nav .fim,nav .nlogo{display:none}\n  .tab{flex-direction:column;gap:3px;font-size:11px;padding:7px 2px;justify-content:center;text-align:center}\n  .tab.on{background:none;color:var(--gold2)}\n  main{padding:20px 16px 96px}\n  h1{font-size:24px}\n  .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}\n  .two,.three,.groups,.offers,.gwrap,.langs,.form .row2{grid-template-columns:1fr}\n  .kpi .val{font-size:26px}\n  .hide-m{display:none}\n  .chips{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px 14px;padding:0 16px;scrollbar-width:none}\n  .chip{flex:none}\n  .tools{flex-wrap:nowrap}\n  .tools .inp{flex:1;max-width:none}\n  .tools .btn{flex:none}\n}\n</style>\n</head>\n<body>\n\n<section id=\"login\" class=\"hide\">\n  <div class=\"lbox\">\n    <img class=\"llogo\" src=\"https://sambabrazilmiami.com/img/logo.png\" alt=\"Samba Brazil Restaurant and Pizzas\" width=\"900\" height=\"472\">\n    <p class=\"sub\">Painel do restaurante</p>\n    <form id=\"lform\">\n      <input class=\"inp\" id=\"senha\" type=\"password\" placeholder=\"Senha do dono ou PIN do gar\u00e7om\" autocomplete=\"current-password\" required>\n      <button class=\"btn\" style=\"width:100%;margin-top:12px\" id=\"lbtn\">Entrar</button>\n      <div class=\"err\" id=\"lerr\"></div>\n    </form>\n  </div>\n</section>\n\n<div id=\"app\" class=\"hide\">\n  <nav>\n    <img class=\"nlogo\" src=\"https://sambabrazilmiami.com/img/logo.png\" alt=\"Samba Brazil\" width=\"900\" height=\"472\">\n    <p class=\"sub\">Painel do restaurante</p>\n    <button class=\"tab dono on\" data-v=\"inicio\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z\"/></svg>In\u00edcio</button>\n    <button class=\"tab dono\" data-v=\"clientes\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5\"/><circle cx=\"17.5\" cy=\"9\" r=\"2.6\"/><path d=\"M16.5 14.6c2.6.2 4.4 1.9 5 5.4\"/></svg>Clientes</button>\n    <button class=\"tab dono\" data-v=\"grupos\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><rect x=\"3\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"2\"/><rect x=\"13.5\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"2\"/><rect x=\"3\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"2\"/><rect x=\"13.5\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"2\"/></svg>Grupos</button>\n    <button class=\"tab dono\" data-v=\"campanhas\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1z\"/><path d=\"M17 8.5a5 5 0 0 1 0 7\"/></svg>Campanhas</button>\n    <button class=\"tab dono\" data-v=\"auto\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1\"/></svg>Automa\u00e7\u00f5es</button>\n    <button class=\"tab\" data-v=\"garcom\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3\"/><path d=\"M7 12h10\"/></svg>Dar baixa</button>\n    <div class=\"fim\"><button class=\"tab\" id=\"sair\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4\"/></svg>Sair</button></div>\n  </nav>\n\n  <main>\n    <!-- INICIO -->\n    <section id=\"v-inicio\">\n      <h1>Bom dia</h1>\n      <p class=\"h1sub\" id=\"hoje\"></p>\n      <div class=\"grid kpis\" id=\"kpis\"></div>\n      <div class=\"grid two\">\n        <div class=\"card chart\"><h2>Cadastros nos \u00faltimos 30 dias</h2><div id=\"graf\"></div></div>\n        <div class=\"card\"><h2>Cupons de entrada gr\u00e1tis</h2><div class=\"bars\" id=\"funil\"></div></div>\n      </div>\n      <div class=\"grid three\">\n        <div class=\"card\"><h2>Pr\u00f3ximos anivers\u00e1rios</h2><div class=\"list\" id=\"aniv\"></div></div>\n        <div class=\"card\"><h2>Cupons vencendo em 3 dias</h2><div class=\"list\" id=\"vence\"></div></div>\n        <div class=\"card\"><h2>\u00daltimos cadastros</h2><div class=\"list\" id=\"ultimos\"></div></div>\n      </div>\n      <div class=\"grid three\">\n        <div class=\"card\"><h2>L\u00edngua do cadastro</h2><div class=\"bars\" id=\"linguas\"></div></div>\n        <div class=\"card\"><h2>Como falar com eles</h2><div class=\"bars\" id=\"canais\"></div></div>\n        <div class=\"card\"><h2>E-mails autom\u00e1ticos</h2><div class=\"bars\" id=\"mails\"></div></div>\n      </div>\n    </section>\n\n    <!-- CLIENTES -->\n    <section id=\"v-clientes\" class=\"hide\">\n      <h1>Clientes</h1>\n      <p class=\"h1sub\" id=\"cli-sub\"></p>\n      <div class=\"tools\">\n        <input class=\"inp\" id=\"busca\" type=\"search\" placeholder=\"Buscar nome, celular, e-mail ou cupom\">\n        <a class=\"btn ghost sm\" href=\"/api/planilha\" id=\"csv\">Planilha</a>\n      </div>\n      <div class=\"chips\" id=\"filtros\"></div>\n      <div class=\"card\" style=\"padding:4px 8px\">\n        <div class=\"tablewrap\"><table>\n          <thead><tr><th>Nome</th><th>Celular</th><th class=\"hide-m\">E-mail</th><th class=\"hide-m\">Cadastro</th><th>Cupom</th><th class=\"hide-m\">Anivers\u00e1rio</th></tr></thead>\n          <tbody id=\"tbody\"></tbody>\n        </table></div>\n        <div class=\"empty\" id=\"semres\" style=\"padding:14px 10px\" hidden>Nenhum cliente nesse filtro.</div>\n      </div>\n    </section>\n\n    <!-- GRUPOS -->\n    <section id=\"v-grupos\" class=\"hide\">\n      <h1>Grupos</h1>\n      <p class=\"h1sub\">Quem \u00e9 quem na sua lista. Cada grupo vira o p\u00fablico de uma campanha.</p>\n      <div class=\"grid groups\" id=\"gcards\"></div>\n    </section>\n\n    <!-- CAMPANHAS -->\n    <section id=\"v-campanhas\" class=\"hide\">\n      <h1>Campanhas</h1>\n      <p class=\"h1sub\">Escolha uma oferta pronta, o grupo e o canal. Cada cliente recebe na l\u00edngua dele.</p>\n      <div id=\"camp-status\"></div>\n      <div class=\"card\" style=\"margin-bottom:14px\">\n        <h2>Ofertas prontas</h2>\n        <div class=\"tpl\" id=\"tpls\"></div>\n      </div>\n      <div class=\"card\">\n        <div class=\"form\">\n          <div class=\"row2\">\n            <div><label class=\"l\" for=\"c-titulo\">Nome da campanha</label><input class=\"inp\" id=\"c-titulo\" placeholder=\"Ex.: Feijoada de s\u00e1bado\"></div>\n            <div class=\"row2\">\n              <div><label class=\"l\" for=\"c-canal\">Canal</label><select class=\"inp\" id=\"c-canal\"><option value=\"email\">E-mail</option><option value=\"sms\">SMS</option></select></div>\n              <div><label class=\"l\" for=\"c-grupo\">Para quem</label><select class=\"inp\" id=\"c-grupo\"></select></div>\n            </div>\n          </div>\n          <div id=\"c-foto-box\"><label class=\"l\" for=\"c-foto\">Foto do e-mail</label>\n            <select class=\"inp\" id=\"c-foto\" style=\"max-width:320px\"><option value=\"\">Sem foto</option><option value=\"picanha\">Picanha</option><option value=\"feijoada\">Feijoada</option><option value=\"moqueca\">Moqueca</option><option value=\"parmegiana\">Parmegiana</option><option value=\"paodequeijo\">P\u00e3o de queijo</option><option value=\"pudim\">Pudim</option><option value=\"hero-mesa\">Mesa do restaurante</option></select>\n            <label style=\"display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13.5px;color:var(--mute)\"><input type=\"checkbox\" id=\"c-cupom\"> Mostrar a entrada gr\u00e1tis do cliente no e-mail (s\u00f3 para quem ainda tem o cupom valendo)</label></div>\n          <div id=\"c-assunto-box\">\n            <label class=\"l\">Assunto do e-mail</label>\n            <div class=\"langs\" id=\"c-assunto\"></div>\n          </div>\n          <div>\n            <label class=\"l\">Mensagem \u2014 use {nome}, {codigo} e {link} para personalizar</label>\n            <div class=\"langs\" id=\"c-txt\"></div>\n          </div>\n          <div class=\"testbox\">\n            <label class=\"l\" for=\"t-para\" id=\"t-lab\">Enviar teste para mim (s\u00f3 voc\u00ea recebe)</label>\n            <div style=\"display:flex;gap:8px;flex-wrap:wrap\">\n              <input class=\"inp\" id=\"t-para\" placeholder=\"seu@email.com\" style=\"flex:1;min-width:200px\">\n              <select class=\"inp\" id=\"t-lang\" style=\"width:auto\"><option value=\"pt\">Portugu\u00eas</option><option value=\"en\">Ingl\u00eas</option><option value=\"es\">Espanhol</option></select>\n              <button class=\"btn ghost\" id=\"t-ver\" type=\"button\">Ver como fica</button>\n              <button class=\"btn ghost\" id=\"t-btn\">Enviar teste</button>\n            </div>\n            <div class=\"muted\" id=\"t-res\" style=\"margin-top:6px\"></div>\n          </div>\n          <div style=\"display:flex;gap:12px;align-items:center;flex-wrap:wrap\">\n            <button class=\"btn\" id=\"c-enviar\" disabled>Enviar para os clientes</button>\n            <span class=\"muted\" id=\"c-conta\"></span>\n          </div>\n          <div class=\"muted\" id=\"c-res\"></div>\n        </div>\n      </div>\n      <div class=\"card\" style=\"margin-top:14px\">\n        <h2>Campanhas enviadas</h2>\n        <div class=\"tablewrap\"><table><thead><tr><th>Data</th><th>Campanha</th><th>Canal</th><th>Enviados</th><th class=\"hide-m\">Falhas</th><th class=\"hide-m\">Pulados</th><th>Status</th></tr></thead><tbody id=\"c-hist\"></tbody></table></div>\n        <div class=\"empty\" id=\"c-hist-vazio\">Nenhuma campanha ainda.</div>\n      </div>\n    </section>\n\n    <!-- AUTOMA\u00c7\u00d5ES -->\n    <section id=\"v-auto\" class=\"hide\">\n      <h1>Automa\u00e7\u00f5es</h1>\n      <p class=\"h1sub\">Mensagens que saem sozinhas. Ligue, desligue e mude o texto quando quiser.</p>\n      <div id=\"auto-status\"></div>\n      <div class=\"auto\" id=\"autos\"></div>\n      <div class=\"card\" style=\"margin-top:14px\">\n        <h2>E-mails autom\u00e1ticos (sistema de cupons)</h2>\n        <p class=\"muted\" style=\"margin:0\">J\u00e1 est\u00e3o ligados e funcionando: boas-vindas com o c\u00f3digo, lembrete na metade do prazo, aviso no \u00faltimo dia, anivers\u00e1rio e aviso de pr\u00eamio por indica\u00e7\u00e3o. Para mudar esses textos, fale com o Claude.</p>\n      </div>\n      <div class=\"card\" style=\"margin-top:14px\">\n        <h2>Regras que o sistema garante</h2>\n        <p class=\"muted\" style=\"margin:0\">SMS s\u00f3 para quem marcou a caixinha \u00b7 no m\u00e1ximo 3 por pessoa por m\u00eas (contando todos) \u00b7 s\u00f3 entre 8h e 21h \u00b7 quem responde STOP sai na hora \u00b7 e-mail sempre com link para cancelar.</p>\n      </div>\n    </section>\n\n    <!-- GAR\u00c7OM -->\n    <section id=\"v-garcom\" class=\"hide\">\n      <h1>Dar baixa</h1>\n      <p class=\"h1sub\">Aponte a c\u00e2mera para o QR do cliente ou busque pelo nome, telefone ou c\u00f3digo.</p>\n      <div class=\"gwrap\">\n        <div>\n          <div class=\"scan hide\" id=\"scan\"><video id=\"video\" playsinline muted></video><div class=\"mira\"></div><div class=\"msg\" id=\"scanmsg\">Procurando QR\u2026</div></div>\n          <div style=\"display:flex;gap:8px;margin-top:10px;flex-wrap:wrap\">\n            <button class=\"btn big\" id=\"abrircam\">Abrir c\u00e2mera</button>\n            <button class=\"btn ghost big hide\" id=\"fecharcam\">Fechar c\u00e2mera</button>\n          </div>\n          <form id=\"gform\" style=\"display:flex;gap:8px;margin-top:12px\">\n            <input class=\"inp\" id=\"gq\" placeholder=\"Nome, telefone ou c\u00f3digo\" autocomplete=\"off\" autocapitalize=\"characters\">\n            <button class=\"btn\" id=\"gbtn\">Buscar</button>\n          </form>\n        </div>\n        <div><div id=\"gres\"></div></div>\n      </div>\n    </section>\n  </main>\n</div>\n\n<div id=\"veil\" class=\"hide\"></div>\n<aside id=\"drawer\" class=\"hide\"></aside>\n\n<script>\nconst $ = id => document.getElementById(id);\nconst esc = s => String(s == null ? '' : s).replace(/[&<>\"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));\nconst TZ = 'America/New_York';\nlet D = null, filtro = 'todos', busca = '';\n\n// ---------- datas ----------\nconst diaNY = d => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }); // YYYY-MM-DD\nconst fmtData = d => d ? new Date(d).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short' }).replace('.', '') : '';\nconst fmtDataAno = d => d ? new Date(d).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '') : '';\nconst MESES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];\nconst fmtAniv = b => { if (!b) return ''; const [, m, d] = b.split('-'); return `${+d} ${MESES[+m - 1]}`; };\nfunction fmtTel(p) {\n  if (!p) return '';\n  const d = p.replace(/\\D/g, '');\n  if (d.length === 11 && d[0] === '1') return `(${d.slice(1,4)}) ${d.slice(4,7)}-${d.slice(7)}`;\n  if (d.length === 10 && !p.startsWith('+')) return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`;\n  return p.startsWith('+') ? p : '+' + d;\n}\nconst iniciais = n => (n || '?').trim().split(/\\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();\n\n// ---------- regras ----------\nfunction statusCupom(c, agora) {\n  if (c.redeemed_at) return 'usado';\n  const ini = new Date(c.valid_from || c.created_at).getTime(), fim = new Date(c.expires_at).getTime();\n  if (agora < ini) return 'aguardando';\n  if (agora <= fim) return 'ativo';\n  return 'vencido';\n}\nconst NOME_ST = { usado: 'Usado', ativo: 'Ativo', vencido: 'Venceu', aguardando: 'Vale amanh\u00e3' };\nfunction proxAniv(b, hojeStr) {\n  if (!b) return null;\n  const [, m, d] = b.split('-').map(Number);\n  const [y] = hojeStr.split('-').map(Number);\n  const h = new Date(hojeStr + 'T12:00:00Z');\n  let a = new Date(Date.UTC(y, m - 1, d, 12));\n  if (a < h) a = new Date(Date.UTC(y + 1, m - 1, d, 12));\n  return Math.round((a - h) / 864e5);\n}\nfunction enriquecer(data) {\n  const agora = Date.now(), hoje = diaNY(agora), mes = hoje.slice(5, 7);\n  const porCodigo = {}; data.clientes.forEach(c => porCodigo[c.code] = c);\n  const vis = {}; (data.visitas || []).forEach(v => { (vis[v.phone] = vis[v.phone] || []).push(v.at); });\n  const indicados = {}; data.clientes.forEach(c => { if (c.ref_by) indicados[c.ref_by] = (indicados[c.ref_by] || 0) + 1; });\n  data.clientes.forEach(c => {\n    c.st = statusCupom(c, agora);\n    c.diasCad = (agora - new Date(c.created_at)) / 864e5;\n    c.anivDias = proxAniv(c.bday, hoje);\n    c.anivMes = c.bday && c.bday.slice(5, 7) === mes;\n    c.indicou = indicados[c.code] || 0;\n    c.indicador = c.ref_by ? porCodigo[c.ref_by] : null;\n    c.venceDias = (new Date(c.expires_at) - agora) / 864e5;\n    c.visitas = (vis[c.phone] || []).length;\n    c.ultimaVisita = (vis[c.phone] || [])[0] || null;\n  });\n  data.hoje = hoje;\n  return data;\n}\n\n// ---------- grupos ----------\nconst GRUPOS = [\n  { id: 'todos', nome: 'Todos', f: () => true },\n  { id: 'novos', nome: 'Novos (30 dias)', f: c => c.diasCad <= 30, desc: 'Cadastraram nos \u00faltimos 30 dias. Bom p\u00fablico para \"volte e conhe\u00e7a o resto do card\u00e1pio\".' },\n  { id: 'ativo', nome: 'Cupom ativo', f: c => c.st === 'ativo' || c.st === 'aguardando', desc: 'T\u00eam a entrada gr\u00e1tis valendo e ainda n\u00e3o usaram. Um lembrete traz eles de volta.' },\n  { id: 'usado', nome: 'Usaram o cupom', f: c => c.st === 'usado', desc: 'Voltaram ao restaurante para usar a entrada gr\u00e1tis.' },\n  { id: 'vencido', nome: 'Cupom venceu', f: c => c.st === 'vencido', desc: 'Cadastraram e n\u00e3o voltaram. P\u00fablico do \"sentimos sua falta\".' },\n  { id: 'aniv', nome: 'Anivers\u00e1rio no m\u00eas', f: c => c.anivMes, desc: 'Fazem anivers\u00e1rio este m\u00eas e ganham sobremesa.' },\n  { id: 'indicaram', nome: 'Trouxeram amigos', f: c => c.indicou > 0, desc: 'Seus divulgadores: indicaram pelo menos um amigo.' },\n  { id: 'sms', nome: 'Aceitam SMS', f: c => !!c.consent, desc: 'Marcaram a caixinha. Podem receber at\u00e9 3 SMS por m\u00eas.' },\n  { id: 'voltaram', nome: 'Voltaram', f: c => c.visitas > 0, desc: 'Visitas registradas pelo gar\u00e7om (cupom, pr\u00eamio ou visita).' },\n  { id: 'frequentes', nome: 'Frequentes (3+)', f: c => c.visitas >= 3, desc: 'Vieram 3 vezes ou mais. Seus melhores clientes.' },\n  { id: 'email', nome: 'T\u00eam e-mail', f: c => !!c.email, desc: 'Podem receber campanhas por e-mail.' },\n];\n\n// ---------- render ----------\nfunction kpi(lab, val, det, cls) {\n  return `<div class=\"card kpi\"><div class=\"lab\">${esc(lab)}</div><div class=\"val\">${esc(val)}</div><div class=\"det ${cls || ''}\">${det}</div></div>`;\n}\nfunction barras(el, itens) {\n  const max = Math.max(1, ...itens.map(i => i[1]));\n  $(el).innerHTML = itens.map(([n, v, cor]) => `<div class=\"bar\"><span>${esc(n)}</span><div class=\"t\"><i style=\"width:${(v / max * 100).toFixed(1)}%;${cor ? 'background:' + cor : ''}\"></i></div><span class=\"v\">${v}</span></div>`).join('');\n}\nfunction linhaCli(c, extra) {\n  return `<div class=\"row\" data-id=\"${c.id}\"><div class=\"av\">${esc(iniciais(c.name))}</div><div class=\"n\"><b>${esc(c.name)}</b><span>${extra}</span></div></div>`;\n}\nfunction lista(el, itens, vazio, fn) {\n  $(el).innerHTML = itens.length ? itens.map(fn).join('') : `<div class=\"empty\">${vazio}</div>`;\n}\n\nfunction renderInicio() {\n  const C = D.clientes, agora = Date.now();\n  const h = new Date().toLocaleString('pt-BR', { timeZone: TZ, hour: 'numeric', hour12: false });\n  document.querySelector('#v-inicio h1').textContent = +h < 12 ? 'Bom dia' : +h < 18 ? 'Boa tarde' : 'Boa noite';\n  $('hoje').textContent = new Date().toLocaleDateString('pt-BR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });\n\n  const semana = C.filter(c => c.diasCad <= 7).length, antes = C.filter(c => c.diasCad > 7 && c.diasCad <= 14).length;\n  const usados = C.filter(c => c.st === 'usado').length;\n  const elegiveis = C.filter(c => c.st === 'usado' || c.st === 'vencido').length;\n  const taxa = elegiveis ? Math.round(usados / elegiveis * 100) : 0;\n  const ativos = C.filter(c => c.st === 'ativo' || c.st === 'aguardando').length;\n  const anivMes = C.filter(c => c.anivMes).length;\n  const indic = C.filter(c => c.ref_by).length;\n  const dif = semana - antes;\n  $('kpis').innerHTML =\n    kpi('Clientes cadastrados', C.length, `<span class=\"up\">+${semana} esta semana</span> \u00b7 ${antes} na anterior`) +\n    kpi('Voltaram ao restaurante', C.filter(c => c.visitas > 0).length, `${(D.visitas || []).filter(v => Date.now() - new Date(v.at) < 30 * 864e5).length} visitas em 30 dias \u00b7 ${usados} usaram o cupom`) +\n    kpi('Cupons valendo agora', ativos, 'Ainda podem voltar para usar') +\n    kpi('Aniversariantes do m\u00eas', anivMes, `${indic} ${indic === 1 ? 'cliente veio' : 'clientes vieram'} por indica\u00e7\u00e3o`);\n\n  // gr\u00e1fico 30 dias\n  const dias = [];\n  for (let i = 29; i >= 0; i--) dias.push(diaNY(agora - i * 864e5));\n  const cont = Object.fromEntries(dias.map(d => [d, 0]));\n  C.forEach(c => { const d = diaNY(c.created_at); if (d in cont) cont[d]++; });\n  const vals = dias.map(d => cont[d]), max = Math.max(2, ...vals);\n  const W = 600, H = 170, pb = 22, pt = 8, bw = W / 30;\n  let svg = `<svg viewBox=\"0 0 ${W} ${H}\" preserveAspectRatio=\"none\" role=\"img\" aria-label=\"Cadastros por dia\">`;\n  [0, .5, 1].forEach(f => { const y = pt + (H - pb - pt) * (1 - f); svg += `<line x1=\"0\" x2=\"${W}\" y1=\"${y}\" y2=\"${y}\" stroke=\"#33302a\" stroke-width=\"1\"/>`; });\n  vals.forEach((v, i) => {\n    const bh = (H - pb - pt) * v / max, x = i * bw + 2, y = H - pb - bh;\n    svg += `<rect x=\"${x}\" y=\"${y}\" width=\"${bw - 4}\" height=\"${Math.max(bh, v ? 2 : 0)}\" rx=\"2\" fill=\"${i === 29 ? '#f0c873' : '#d4a24c'}\"><title>${fmtData(dias[i] + 'T12:00:00Z')}: ${v}</title></rect>`;\n  });\n  [0, 14, 29].forEach(i => svg += `<text x=\"${i * bw + bw / 2}\" y=\"${H - 6}\" fill=\"#b9ae9c\" font-size=\"11\" text-anchor=\"${i === 0 ? 'start' : i === 29 ? 'end' : 'middle'}\">${i === 29 ? 'hoje' : fmtData(dias[i] + 'T12:00:00Z')}</text>`);\n  svg += `<text x=\"${W - 2}\" y=\"${pt + 10}\" fill=\"#b9ae9c\" font-size=\"11\" text-anchor=\"end\">${max}</text></svg>`;\n  $('graf').innerHTML = svg;\n\n  const st = s => C.filter(c => c.st === s).length;\n  barras('funil', [['Valendo', st('ativo') + st('aguardando'), '#3fb771'], ['Usados', st('usado'), '#6fa8dc'], ['Venceram', st('vencido'), '#e0705f']]);\n\n  lista('aniv', C.filter(c => c.anivDias != null && c.anivDias <= 14).sort((a, b) => a.anivDias - b.anivDias).slice(0, 6),\n    'Ningu\u00e9m faz anivers\u00e1rio nos pr\u00f3ximos 14 dias.', c => linhaCli(c, `${fmtAniv(c.bday)} \u00b7 ${c.anivDias === 0 ? 'hoje' : c.anivDias === 1 ? 'amanh\u00e3' : 'em ' + c.anivDias + ' dias'}`));\n  lista('vence', C.filter(c => c.st === 'ativo' && c.venceDias <= 3).sort((a, b) => a.venceDias - b.venceDias).slice(0, 6),\n    'Nenhum cupom vence nos pr\u00f3ximos 3 dias.', c => linhaCli(c, `${esc(c.code)} \u00b7 vence ${fmtData(c.expires_at)}`));\n  lista('ultimos', C.slice(0, 6), 'Ainda n\u00e3o h\u00e1 cadastros.', c => linhaCli(c, `${fmtData(c.created_at)} \u00b7 ${fmtTel(c.phone)}`));\n\n  const L = { pt: 'Portugu\u00eas', en: 'Ingl\u00eas', es: 'Espanhol' };\n  const lc = {}; C.forEach(c => { const k = L[c.lang] || 'Outra'; lc[k] = (lc[k] || 0) + 1; });\n  barras('linguas', Object.entries(lc).sort((a, b) => b[1] - a[1]));\n  barras('canais', [['Aceitam SMS', C.filter(c => c.consent).length], ['T\u00eam e-mail', C.filter(c => c.email).length], ['Anivers\u00e1rio', C.filter(c => c.bday).length]]);\n  const M = D.emails, ok = M.filter(m => m.ok).length;\n  const K = { welcome: 'Boas-vindas', reminder: 'Lembrete', final: '\u00daltimo dia', birthday: 'Anivers\u00e1rio', referral: 'Indica\u00e7\u00e3o' };\n  const kc = {}; M.filter(m => m.ok).forEach(m => { const k = K[m.kind] || m.kind; kc[k] = (kc[k] || 0) + 1; });\n  const itens = Object.entries(kc).sort((a, b) => b[1] - a[1]);\n  if (M.length - ok) itens.push(['Falharam', M.length - ok, '#e0705f']);\n  if (itens.length) barras('mails', itens); else $('mails').innerHTML = '<div class=\"empty\">Nenhum e-mail enviado ainda.</div>';\n}\n\nfunction renderFiltros() {\n  $('filtros').innerHTML = GRUPOS.map(g => `<button class=\"chip ${g.id === filtro ? 'on' : ''}\" data-f=\"${g.id}\">${esc(g.nome)}<em>${D.clientes.filter(g.f).length}</em></button>`).join('');\n}\nfunction renderClientes() {\n  renderFiltros();\n  const g = GRUPOS.find(x => x.id === filtro) || GRUPOS[0];\n  const q = busca.trim().toLowerCase(), qd = q.replace(/\\D/g, '');\n  const rows = D.clientes.filter(g.f).filter(c => !q ||\n    (c.name || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) ||\n    (c.code || '').toLowerCase().includes(q) || (qd.length >= 3 && (c.phone || '').replace(/\\D/g, '').includes(qd)));\n  $('cli-sub').textContent = `${rows.length} de ${D.clientes.length} clientes`;\n  $('tbody').innerHTML = rows.map(c => `<tr data-id=\"${c.id}\">\n    <td><b>${esc(c.name)}</b></td><td class=\"mute tel\">${esc(fmtTel(c.phone))}</td>\n    <td class=\"mute hide-m\">${esc(c.email || '\u2014')}</td><td class=\"mute hide-m\">${esc(fmtDataAno(c.created_at))}</td>\n    <td><span class=\"pill ${c.st}\">${NOME_ST[c.st]}</span></td><td class=\"mute hide-m\">${esc(fmtAniv(c.bday) || '\u2014')}</td></tr>`).join('');\n  $('semres').hidden = rows.length > 0;\n}\nfunction renderGrupos() {\n  $('gcards').innerHTML = GRUPOS.slice(1).map(g => `<div class=\"card grp\"><div class=\"lab\" style=\"color:var(--mute);font-size:13px\">${esc(g.nome)}</div>\n    <div class=\"big\">${D.clientes.filter(g.f).length}</div><p>${esc(g.desc)}</p>\n    <div class=\"acts\"><button class=\"btn ghost sm\" data-ver=\"${g.id}\">Ver clientes</button><button class=\"btn sm\" data-camp=\"${g.id}\">Criar campanha</button></div></div>`).join('');\n}\n// ---------- campanhas ----------\nconst LINGS = [['pt', 'Portugu\u00eas'], ['en', 'Ingl\u00eas'], ['es', 'Espanhol']];\nconst OFERTAS = [\n  { t: 'Sentimos sua falta', g: 'vencido', f: 'picanha', a: { pt: 'Sentimos sua falta, {nome}!', en: 'We miss you, {nome}!', es: '\u00a1Te extra\u00f1amos, {nome}!' },\n    m: { pt: 'Samba Brazil: Sentimos sua falta, {nome}! Volte esta semana e ganhe 10% off na conta, \u00e9 s\u00f3 mostrar esta mensagem. Responda STOP para sair.',\n         en: 'Samba Brazil: We miss you, {nome}! Come back this week for 10% off your bill, just show this message. Reply STOP to opt out.',\n         es: 'Samba Brazil: \u00a1Te extra\u00f1amos, {nome}! Vuelve esta semana y obt\u00e9n 10% de descuento, solo muestra este mensaje. Responde STOP para salir.' } },\n  { t: 'Dia fraco', g: 'todos', f: 'pudim', a: { pt: 'S\u00f3 hoje: sobremesa gr\u00e1tis', en: 'Tonight only: free dessert', es: 'Solo hoy: postre gratis' },\n    m: { pt: 'Samba Brazil: S\u00f3 hoje, sobremesa gr\u00e1tis com qualquer prato principal. Te esperamos na 7438 Collins Ave! Responda STOP para sair.',\n         en: 'Samba Brazil: Tonight only, free dessert with any main dish. See you at 7438 Collins Ave! Reply STOP to opt out.',\n         es: 'Samba Brazil: Solo hoy, postre gratis con cualquier plato principal. \u00a1Te esperamos en 7438 Collins Ave! Responde STOP para salir.' } },\n  { t: 'Feijoada', g: 'todos', f: 'feijoada', a: { pt: 'Tem feijoada neste fim de semana', en: 'Feijoada this weekend', es: 'Feijoada este fin de semana' },\n    m: { pt: 'Samba Brazil: Tem feijoada neste s\u00e1bado e domingo! Veja o card\u00e1pio: sambabrazilmiami.com/menu Responda STOP para sair.',\n         en: 'Samba Brazil: Feijoada is ready this Saturday and Sunday! See the menu: sambabrazilmiami.com/menu Reply STOP to opt out.',\n         es: 'Samba Brazil: \u00a1Hay feijoada este s\u00e1bado y domingo! Mira el men\u00fa: sambabrazilmiami.com/menu Responde STOP para salir.' } },\n  { t: 'Aniversariantes', g: 'aniv', f: 'pudim', a: { pt: 'Sua sobremesa de anivers\u00e1rio', en: 'Your birthday dessert', es: 'Tu postre de cumplea\u00f1os' },\n    m: { pt: 'Samba Brazil: Feliz m\u00eas do seu anivers\u00e1rio, {nome}! Sua sobremesa gr\u00e1tis te espera. Mostre esta mensagem ao gar\u00e7om. Responda STOP para sair.',\n         en: 'Samba Brazil: Happy birthday month, {nome}! Your free dessert is waiting. Show this message to your server. Reply STOP to opt out.',\n         es: 'Samba Brazil: \u00a1Feliz mes de cumplea\u00f1os, {nome}! Tu postre gratis te espera. Muestra este mensaje a tu mesero. Responde STOP para salir.' } },\n  { t: 'Lembrete do cupom', g: 'ativo', cupom: true, f: 'hero-mesa', a: { pt: 'Sua entrada gr\u00e1tis est\u00e1 esperando', en: 'Your free appetizer is waiting', es: 'Tu entrada gratis te espera' },\n    m: { pt: 'Samba Brazil: {nome}, sua entrada gr\u00e1tis ({codigo}) ainda est\u00e1 valendo! Mostre o QR ao gar\u00e7om: {link} Responda STOP para sair.',\n         en: 'Samba Brazil: {nome}, your free appetizer ({codigo}) is still valid! Show this QR to your server: {link} Reply STOP to opt out.',\n         es: 'Samba Brazil: {nome}, \u00a1tu entrada gratis ({codigo}) sigue v\u00e1lida! Muestra el QR a tu mesero: {link} Responde STOP para salir.' } },\n  { t: 'Prato novo em 3D', g: 'todos', f: 'moqueca', a: { pt: 'Novidade no card\u00e1pio', en: 'New on the menu', es: 'Nuevo en el men\u00fa' },\n    m: { pt: 'Samba Brazil: Novidade no card\u00e1pio! Veja o prato na sua mesa em 3D: sambabrazilmiami.com/menu Responda STOP para sair.',\n         en: 'Samba Brazil: New on the menu! See the dish on your table in 3D: sambabrazilmiami.com/menu Reply STOP to opt out.',\n         es: 'Samba Brazil: \u00a1Nuevo en el men\u00fa! Mira el plato en tu mesa en 3D: sambabrazilmiami.com/menu Responde STOP para salir.' } },\n];\nconst GRUPOS_CAMP = [['todos', 'Todos'], ['novos', 'Novos (30 dias)'], ['ativo', 'Cupom ativo'], ['usado', 'Usaram o cupom'], ['vencido', 'Cupom venceu'], ['aniv', 'Anivers\u00e1rio no m\u00eas']];\nfunction campos(el, pref, rows) {\n  $(el).innerHTML = LINGS.map(([l, n]) => `<div><label for=\"${pref}-${l}\">${n}</label>${rows ? `<textarea class=\"inp\" id=\"${pref}-${l}\"></textarea><div class=\"count\" id=\"${pref}-${l}-n\"></div>` : `<input class=\"inp\" id=\"${pref}-${l}\">`}</div>`).join('');\n}\nfunction contarSms() {\n  const sms = $('c-canal').value === 'sms';\n  LINGS.forEach(([l]) => {\n    const v = $('c-txt-' + l).value.replace(/\\{nome\\}/g, 'Valentina').replace(/\\{codigo\\}/g, 'SAMBA-K7QX').replace(/\\{link\\}/g, 'sambabrazilmiami.com/c/?K7QX');\n    const gsm = /^[\\x0A\\x0D\\x20-\\x7E\u00a3\u00a5\u00e8\u00e9\u00f9\u00ec\u00f2\u00c7\u00d8\u00f8\u00c5\u00e5\u0394_\u03a6\u0393\u039b\u03a9\u03a0\u03a8\u03a3\u0398\u039e\u00c6\u00e6\u00df\u00c9\u00c4\u00d6\u00d1\u00dc\u00a7\u00bf\u00e4\u00f6\u00f1\u00fc\u00e0\u00a1]*$/.test(v);\n    const lim = gsm ? 160 : 70, partes = v.length <= lim ? 1 : Math.ceil(v.length / (gsm ? 153 : 67));\n    const n = $('c-txt-' + l + '-n');\n    n.textContent = sms ? `${v.length} caracteres \u00b7 ${partes} SMS${partes > 1 ? ' (custa ' + partes + 'x)' : ''}${gsm ? '' : ' \u00b7 acento ou emoji reduz o limite'}` : `${v.length} caracteres`;\n    n.classList.toggle('warn', sms && partes > 1);\n  });\n}\nlet contaT = null;\nasync function contarPublico() {\n  clearTimeout(contaT);\n  contaT = setTimeout(async () => {\n    const canal = $('c-canal').value;\n    $('c-assunto-box').classList.toggle('hide', canal === 'sms'); $('c-foto-box').classList.toggle('hide', canal === 'sms'); $('t-ver').classList.toggle('hide', canal === 'sms');\n    const tk = 'painel_teste_' + canal; let tv = ''; try { tv = localStorage.getItem(tk) || ''; } catch (e) {}\n    $('t-para').placeholder = canal === 'sms' ? '(305) 555-0123' : 'seu@email.com'; $('t-para').value = tv;\n    $('t-para').inputMode = canal === 'sms' ? 'tel' : 'email';\n    contarSms();\n    try {\n      const r = await fetch('/api/campanha/contar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ canal, grupo: $('c-grupo').value }) });\n      const j = await r.json();\n      const ok = j.canais && j.canais[canal];\n      $('c-conta').textContent = `${j.total} ${j.total === 1 ? 'pessoa vai' : 'pessoas v\u00e3o'} receber` + (canal === 'sms' ? ' (s\u00f3 quem aceitou SMS; limite de 3 por m\u00eas)' : ' (s\u00f3 quem tem e-mail)');\n      $('c-enviar').disabled = !ok || !j.total;\n      $('c-enviar').textContent = ok ? 'Enviar para os clientes' : canal === 'sms' ? 'SMS liga quando o Twilio aprovar' : 'Falta a chave do Resend';\n    } catch (e) {}\n  }, 250);\n}\nfunction usarOferta(o) {\n  $('c-titulo').value = o.t; $('c-grupo').value = o.g; $('c-foto').value = o.f || ''; $('c-cupom').checked = !!o.cupom;\n  LINGS.forEach(([l]) => { $('c-assunto-' + l).value = o.a[l]; $('c-txt-' + l).value = o.m[l]; });\n  contarPublico();\n}\nfunction renderCampanhas() {\n  const cn = D.canais || {};\n  $('camp-status').innerHTML = `<div class=\"status ${cn.email ? 'ok' : 'wait'}\"><span class=\"dot\"></span>E-mail: ${cn.email ? 'pronto para enviar' : 'falta adicionar a chave RESEND_API_KEY no Cloudflare'}</div>\n    <div class=\"status ${cn.sms ? 'ok' : 'wait'}\"><span class=\"dot\"></span>SMS: ${cn.sms ? 'pronto para enviar' : 'aguardando aprova\u00e7\u00e3o do Twilio (tudo j\u00e1 preparado)'}</div>`;\n  if (!$('c-txt-pt')) {\n    campos('c-assunto', 'c-assunto', false); campos('c-txt', 'c-txt', true);\n    $('c-grupo').innerHTML = GRUPOS_CAMP.map(([v, n]) => `<option value=\"${v}\">${n}</option>`).join('');\n    $('tpls').innerHTML = OFERTAS.map((o, i) => `<button class=\"chip\" data-o=\"${i}\">${esc(o.t)}</button>`).join('');\n    usarOferta(OFERTAS[0]);\n  }\n  const H = D.campanhas || [];\n  $('c-hist-vazio').hidden = H.length > 0;\n  $('c-hist').innerHTML = H.map(c => `<tr style=\"cursor:default\"><td class=\"mute\">${esc(fmtData(c.created_at))}</td><td>${esc(c.title)}</td><td>${c.channel === 'sms' ? 'SMS' : 'E-mail'}</td>\n    <td>${c.sent}/${c.total}</td><td class=\"mute hide-m\">${c.failed}</td><td class=\"mute hide-m\">${c.skipped}</td><td><span class=\"pill ${c.status === 'enviada' ? 'usado' : 'aguardando'}\">${esc(c.status)}</span></td></tr>`).join('');\n}\n\n// ---------- automa\u00e7\u00f5es ----------\nconst AUTOS = [\n  ['sms_welcome', 'SMS de boas-vindas', 'Logo depois do cadastro, com o c\u00f3digo e o link do QR.'],\n  ['sms_reminder', 'Lembrete antes do cupom vencer', 'Para quem ainda n\u00e3o usou a entrada gr\u00e1tis.', 'dias antes de vencer'],\n  ['sms_birthday', 'Feliz anivers\u00e1rio', 'No dia do anivers\u00e1rio, com a sobremesa gr\u00e1tis.'],\n  ['sms_missyou', 'Sentimos sua falta', 'Para quem deixou o cupom vencer sem voltar.', 'dias depois de vencer'],\n];\nlet autoT = null;\nfunction salvarAutoDepois() {\n  clearTimeout(autoT);\n  autoT = setTimeout(async () => {\n    const body = {};\n    AUTOS.forEach(([k, , , dl]) => {\n      body[k] = { on: $('a-on-' + k).checked, txt: {} };\n      if (dl) body[k].dias = Number($('a-dias-' + k).value);\n      LINGS.forEach(([l]) => body[k].txt[l] = $('a-' + k + '-' + l).value);\n    });\n    const r = await fetch('/api/auto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n    $('auto-salvo').textContent = r.ok ? 'Salvo \u2713' : 'N\u00e3o salvou, tente de novo';\n    setTimeout(() => { $('auto-salvo').textContent = ''; }, 2500);\n  }, 600);\n}\nfunction renderAuto() {\n  const A = D.auto || {}, cn = D.canais || {};\n  $('auto-status').innerHTML = `<div class=\"status ${cn.sms ? 'ok' : 'wait'}\"><span class=\"dot\"></span>${cn.sms ? 'SMS ligado: as automa\u00e7\u00f5es abaixo est\u00e3o enviando.' : 'SMS aguardando o Twilio aprovar. Deixe tudo configurado: quando liberar, come\u00e7a sozinho.'} <span id=\"auto-salvo\" style=\"margin-left:auto;color:var(--green)\"></span></div>`;\n  const enviados = k => (D.envios || []).filter(e => e.auto === k && e.status === 'sent').length;\n  $('autos').innerHTML = AUTOS.map(([k, t, d, dl]) => `<div class=\"card\"><div class=\"arow\">\n      <div class=\"txt\"><h3>${t}</h3><p>${d}${dl ? ` <input class=\"inp\" type=\"number\" min=\"1\" max=\"90\" id=\"a-dias-${k}\" style=\"width:64px;padding:4px 8px;display:inline-block\"> ${dl}` : ''}</p>\n      <p style=\"margin-top:4px\">${enviados(k)} enviados nos \u00faltimos 60 dias</p></div>\n      <label class=\"sw\" title=\"Ligar/desligar\"><input type=\"checkbox\" id=\"a-on-${k}\"><span></span></label></div>\n      <details class=\"more\"><summary>Editar mensagem</summary><div class=\"langs\">${LINGS.map(([l, n]) => `<div><label for=\"a-${k}-${l}\">${n}</label><textarea class=\"inp\" id=\"a-${k}-${l}\"></textarea></div>`).join('')}</div>\n      <p class=\"muted\" style=\"margin-top:8px\">Use {nome}, {codigo}, {link}${dl === 'dias antes de vencer' ? ' e {dias}' : ''}.</p></details></div>`).join('');\n  AUTOS.forEach(([k, , , dl]) => {\n    const a = A[k] || {};\n    $('a-on-' + k).checked = !!a.on;\n    if (dl) $('a-dias-' + k).value = a.dias;\n    LINGS.forEach(([l]) => $('a-' + k + '-' + l).value = (a.txt || {})[l] || '');\n  });\n  $('autos').oninput = salvarAutoDepois; $('autos').onchange = salvarAutoDepois;\n}\n\n// ---------- gar\u00e7om ----------\nconst STG = { valid: ['ok', '\u2705 Cupom v\u00e1lido'], not_yet: ['bad', 'Ainda n\u00e3o vale'], used: ['bad', 'Cupom j\u00e1 usado'], expired: ['bad', 'Cupom vencido'] };\nlet stream = null, lendo = false, ultimoLido = '', jsqrPronto = null;\nconst extrairCodigo = t => { const m = String(t).toUpperCase().match(/SAMBA-([A-Z0-9]{4})/) || String(t).match(/\\/c\\/\\?([A-Za-z0-9]{4})/); return m ? 'SAMBA-' + m[1].toUpperCase() : null; };\nfunction carregarJsQR() {\n  if (!jsqrPronto) jsqrPronto = new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });\n  return jsqrPronto;\n}\nasync function abrirCamera() {\n  try {\n    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });\n  } catch (e) { gres('bad', '<div class=\"big\">C\u00e2mera bloqueada</div><p>Libere a c\u00e2mera para este site nas configura\u00e7\u00f5es do navegador, ou busque pelo nome.</p>'); return; }\n  const v = $('video'); v.srcObject = stream; await v.play();\n  $('scan').classList.remove('hide'); $('abrircam').classList.add('hide'); $('fecharcam').classList.remove('hide');\n  lendo = true; ultimoLido = '';\n  const det = ('BarcodeDetector' in window) ? new BarcodeDetector({ formats: ['qr_code'] }) : null;\n  if (!det) await carregarJsQR();\n  const cv = document.createElement('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true });\n  const passo = async () => {\n    if (!lendo) return;\n    try {\n      let txt = null;\n      if (det) { const r = await det.detect(v); if (r[0]) txt = r[0].rawValue; }\n      else if (v.videoWidth) {\n        const w = 480, h = Math.round(v.videoHeight / v.videoWidth * w); cv.width = w; cv.height = h; ctx.drawImage(v, 0, 0, w, h);\n        const r = window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' }); if (r) txt = r.data;\n      }\n      const code = txt && extrairCodigo(txt);\n      if (code && code !== ultimoLido) { ultimoLido = code; if (navigator.vibrate) navigator.vibrate(60); fecharCamera(); $('gq').value = code; buscar(code); return; }\n      if (txt && !code) $('scanmsg').textContent = 'Esse QR n\u00e3o \u00e9 de um cupom do Samba';\n    } catch (e) {}\n    setTimeout(passo, 180);\n  };\n  passo();\n}\nfunction fecharCamera() {\n  lendo = false; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null;\n  $('scan').classList.add('hide'); $('abrircam').classList.remove('hide'); $('fecharcam').classList.add('hide'); $('scanmsg').textContent = 'Procurando QR\u2026';\n}\nfunction gres(cls, html) { $('gres').innerHTML = `<div class=\"res ${cls}\">${html}</div>`; }\nasync function gpost(path, body) {\n  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n  if (r.status === 401) { location.reload(); throw new Error('login'); }\n  return [r.status, await r.json().catch(() => ({}))];\n}\nconst fmtCurta = s => s ? new Date(s).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit' }) : '';\nfunction mostrarCliente(d) {\n  const [cls, tit] = STG[d.status] || ['bad', 'C\u00f3digo n\u00e3o existe'];\n  let info = `<p><b style=\"color:var(--ink)\">${esc(d.name)}</b> \u00b7 final ${esc(d.phone_end || '')}</p><p>${esc(d.code)}</p>`;\n  if (d.status === 'valid') info += `<p>Vale at\u00e9 ${esc(fmtCurta(d.expires_at))}${d.ref_name ? ' \u00b7 indicado por ' + esc(d.ref_name) : ''}</p>`;\n  if (d.status === 'not_yet') info += `<p>Cadastrou hoje: o cupom vale a partir de ${esc(fmtCurta(d.valid_from))}. \u00c9 para a pr\u00f3xima visita.</p>`;\n  if (d.status === 'used') info += `<p>Usado em ${esc(fmtCurta(d.redeemed_at))}</p>`;\n  if (d.status === 'expired') info += `<p>Venceu em ${esc(fmtCurta(d.expires_at))}</p>`;\n  info += `<p>${d.visitas ? d.visitas + (d.visitas === 1 ? ' visita registrada' : ' visitas registradas') + (d.visitou_hoje ? ' \u00b7 j\u00e1 contou hoje' : '') : 'Nenhuma visita registrada ainda'}</p>`;\n  const acts = [];\n  if (d.status === 'valid') acts.push(`<button class=\"btn green big\" data-baixa=\"${esc(d.code)}\">Dar baixa na entrada gr\u00e1tis</button>`);\n  (d.rewards || []).forEach(x => acts.push(`<button class=\"btn big\" data-premio=\"${x.id}\">\ud83c\udf81 Usar: ${esc(x.label)}</button>`));\n  if (!d.visitou_hoje) acts.push(`<button class=\"btn ghost big\" data-visita=\"${esc(d.code)}\">S\u00f3 registrar visita</button>`);\n  gres(cls, `<div class=\"big\">${tit}</div>${info}<div class=\"acts\">${acts.join('')}</div>`);\n}\nasync function buscar(q) {\n  q = (q || $('gq').value).trim(); if (!q) return;\n  gres('', '<p>Buscando\u2026</p>');\n  try {\n    const [st, d] = await gpost('/api/g/buscar', { q });\n    if (st === 502 || st === 503) { gres('bad', '<div class=\"big\">Sem conex\u00e3o com o sistema de cupons</div><p>Tente de novo em instantes.</p>'); return; }\n    const rows = d.rows || [];\n    if (!rows.length) gres('bad', '<div class=\"big\">Ningu\u00e9m encontrado</div><p>Tente o telefone completo, o sobrenome ou o c\u00f3digo.</p>');\n    else if (rows.length === 1) mostrarCliente(rows[0]);\n    else { window.__rows = rows; $('gres').innerHTML = rows.map((r, i) => `<button class=\"pick\" data-pick=\"${i}\">${esc(r.name)} \u00b7 final ${esc(r.phone_end)}<small>${esc(r.code)} \u00b7 ${esc((STG[r.status] || [, r.status])[1])}</small></button>`).join(''); }\n  } catch (e) { if (e.message !== 'login') gres('bad', '<div class=\"big\">Sem conex\u00e3o</div><p>Tente de novo.</p>'); }\n}\n$('gres').addEventListener('click', async e => {\n  const pick = e.target.closest('[data-pick]'); if (pick) { mostrarCliente(window.__rows[pick.dataset.pick]); return; }\n  const b = e.target.closest('[data-baixa],[data-premio],[data-visita]'); if (!b) return;\n  b.disabled = true;\n  try {\n    if (b.dataset.baixa) {\n      if (!confirm('Dar baixa na entrada gr\u00e1tis agora?')) { b.disabled = false; return; }\n      const [, d] = await gpost('/api/g/baixa', { code: b.dataset.baixa });\n      if (d.status === 'redeemed') gres('done', `<div class=\"big\">\ud83c\udf89 Baixa feita</div><p>${esc(d.name || '')}</p><p>Agora lance a entrada gr\u00e1tis no Clover.</p>${d.referrer ? `<p>${esc(d.referrer)} ganhou 10% off na pr\u00f3xima visita por ter indicado.</p>` : ''}<p>Visita registrada.</p>`);\n      else gres('bad', `<div class=\"big\">N\u00e3o deu para dar baixa</div><p>${esc(d.status || 'erro')}</p>`);\n    } else if (b.dataset.premio) {\n      if (!confirm('Usar este pr\u00eamio agora?')) { b.disabled = false; return; }\n      const [, d] = await gpost('/api/g/premio', { id: Number(b.dataset.premio) });\n      b.textContent = d.ok ? '\u2714 Pr\u00eamio usado. Lance no Clover.' : 'J\u00e1 usado ou vencido';\n    } else {\n      const [, d] = await gpost('/api/g/visita', { code: b.dataset.visita });\n      b.textContent = d.nova ? `\u2714 Visita registrada (${d.visitas} no total)` : 'J\u00e1 contou visita hoje';\n    }\n  } catch (err) { b.disabled = false; }\n});\n$('abrircam').onclick = abrirCamera;\n$('fecharcam').onclick = fecharCamera;\n$('gform').onsubmit = e => { e.preventDefault(); buscar(); };\n\nfunction abrirCliente(id) {\n  const c = D.clientes.find(x => x.id == id); if (!c) return;\n  const prem = D.premios.filter(p => p.phone === c.phone);\n  const mails = D.emails.filter(m => c.email && m.to_email === c.email);\n  const amigos = D.clientes.filter(x => x.ref_by === c.code);\n  $('drawer').innerHTML = `<button class=\"x\" id=\"fechar\" aria-label=\"Fechar\">\u00d7</button>\n    <h3>${esc(c.name)}</h3><div style=\"margin-top:8px\"><span class=\"pill ${c.st}\">Cupom: ${NOME_ST[c.st]}</span></div>\n    <dl class=\"kv\">\n      <dt>Celular</dt><dd><a href=\"tel:${esc(c.phone)}\">${esc(fmtTel(c.phone))}</a></dd>\n      <dt>E-mail</dt><dd>${c.email ? `<a href=\"mailto:${esc(c.email)}\">${esc(c.email)}</a>` : '\u2014'}</dd>\n      <dt>Anivers\u00e1rio</dt><dd>${esc(fmtAniv(c.bday) || '\u2014')}</dd>\n      <dt>Cadastro</dt><dd>${esc(fmtDataAno(c.created_at))}${c.table_no ? ' \u00b7 mesa ' + esc(c.table_no) : ''}</dd>\n      <dt>L\u00edngua</dt><dd>${esc({ pt: 'Portugu\u00eas', en: 'Ingl\u00eas', es: 'Espanhol' }[c.lang] || c.lang || '\u2014')}</dd>\n      <dt>Aceita SMS</dt><dd>${c.consent ? 'Sim' : 'N\u00e3o'}</dd>\n      <dt>Cupom</dt><dd>${esc(c.code)}<br><span style=\"color:var(--mute)\">${c.redeemed_at ? 'Usado em ' + esc(fmtDataAno(c.redeemed_at)) : 'Vale de ' + esc(fmtData(c.valid_from || c.created_at)) + ' at\u00e9 ' + esc(fmtData(c.expires_at))}</span></dd>\n      <dt>Veio por</dt><dd>${c.indicador ? esc(c.indicador.name) + ' (indica\u00e7\u00e3o)' : 'QR da mesa'}</dd>\n      <dt>Indicou</dt><dd>${amigos.length ? amigos.map(a => esc(a.name)).join(', ') : 'Ningu\u00e9m ainda'}</dd>\n      <dt>Pr\u00eamios</dt><dd>${prem.length ? prem.map(p => esc(p.label) + (p.used_at ? ' (usado)' : '')).join('<br>') : '\u2014'}</dd>\n      <dt>Visitas</dt><dd>${c.visitas ? c.visitas + (c.visitas === 1 ? ' visita' : ' visitas') + ' \u00b7 \u00faltima ' + esc(fmtDataAno(c.ultimaVisita)) : 'Nenhuma registrada'}</dd>\n      <dt>Cupom (link)</dt><dd><a href=\"https://sambabrazilmiami.com/c/?${esc(c.code.replace(/^SAMBA-/, ''))}\" target=\"_blank\" rel=\"noopener\">Ver QR do cliente</a></dd>\n      <dt>E-mails</dt><dd>${mails.length ? mails.map(m => esc(fmtData(m.created_at)) + ' \u00b7 ' + esc(m.kind) + (m.ok ? '' : ' (falhou)')).join('<br>') : '\u2014'}</dd>\n    </dl>`;\n  $('veil').classList.remove('hide'); $('drawer').classList.remove('hide');\n  $('fechar').onclick = fecharCliente;\n}\nfunction fecharCliente() { $('veil').classList.add('hide'); $('drawer').classList.add('hide'); }\n\nfunction mostrar(v) {\n  if (ROLE === 'g') v = 'garcom';\n  if (v !== 'garcom' && lendo) fecharCamera();\n  document.querySelectorAll('main > section').forEach(s => s.classList.toggle('hide', s.id !== 'v-' + v));\n  document.querySelectorAll('.tab[data-v]').forEach(t => t.classList.toggle('on', t.dataset.v === v));\n  window.scrollTo(0, 0);\n  try { sessionStorage.setItem('painel_v', v); } catch (e) {}\n}\n\n// ---------- dados ----------\nlet ROLE = null;\nasync function carregar() {\n  const q = await fetch('/api/quem', { credentials: 'same-origin' });\n  if (q.status === 401) { $('app').classList.add('hide'); $('login').classList.remove('hide'); $('senha').focus(); return; }\n  ROLE = (await q.json()).role;\n  document.body.classList.toggle('garcom', ROLE === 'g');\n  $('login').classList.add('hide'); $('app').classList.remove('hide');\n  if (ROLE === 'g') { mostrar('garcom'); return; }\n  const r = await fetch('/api/dados', { credentials: 'same-origin' });\n  const j = await r.json();\n  j.clientes.sort((a, b) => b.created_at.localeCompare(a.created_at));\n  D = enriquecer(j);\n  renderInicio(); renderClientes(); renderGrupos(); renderCampanhas(); renderAuto();\n}\n\n// ---------- eventos ----------\n$('lform').onsubmit = async e => {\n  e.preventDefault(); $('lerr').textContent = ''; $('lbtn').disabled = true;\n  try {\n    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ senha: $('senha').value }) });\n    const j = await r.json().catch(() => ({}));\n    if (r.ok) { $('senha').value = ''; await carregar(); }\n    else $('lerr').textContent = j.erro === 'espere' ? 'Muitas tentativas. Espere 10 minutos.' : j.erro === 'sem_senha' ? 'Senha do painel ainda n\u00e3o configurada.' : 'Senha errada.';\n  } catch (err) { $('lerr').textContent = 'Sem conex\u00e3o. Tente de novo.'; }\n  $('lbtn').disabled = false;\n};\ndocument.querySelectorAll('.tab[data-v]').forEach(t => t.onclick = () => mostrar(t.dataset.v));\n$('sair').onclick = async () => { await fetch('/api/sair', { method: 'POST' }); location.reload(); };\n$('busca').oninput = e => { busca = e.target.value; renderClientes(); };\n$('filtros').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; renderClientes(); } };\n$('tpls').onclick = e => { const b = e.target.closest('[data-o]'); if (b) usarOferta(OFERTAS[b.dataset.o]); };\n['c-canal', 'c-grupo'].forEach(id => $(id).addEventListener('change', contarPublico));\n$('c-txt').addEventListener('input', contarSms);\n$('t-ver').onclick = async () => {\n  const w = window.open('', '_blank');\n  const body = { lang: $('t-lang').value, cupom: $('c-cupom').checked, foto: $('c-foto').value, grupo: $('c-grupo').value, titulo: $('c-titulo').value, txt: {}, assunto: {} };\n  LINGS.forEach(([l]) => { body.txt[l] = $('c-txt-' + l).value; body.assunto[l] = $('c-assunto-' + l).value; });\n  const r = await fetch('/api/campanha/previa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n  const html = await r.text();\n  if (w) { w.document.open(); w.document.write(html); w.document.close(); }\n};\n$('t-btn').onclick = async () => {\n  const canal = $('c-canal').value, para = $('t-para').value.trim();\n  if (!para) { $('t-res').textContent = canal === 'sms' ? 'Digite seu celular.' : 'Digite seu e-mail.'; return; }\n  try { localStorage.setItem('painel_teste_' + canal, para); } catch (e) {}\n  const body = { canal, para, cupom: $('c-cupom').checked, foto: $('c-foto').value, lang: $('t-lang').value, titulo: $('c-titulo').value, txt: {}, assunto: {} };\n  LINGS.forEach(([l]) => { body.txt[l] = $('c-txt-' + l).value; body.assunto[l] = $('c-assunto-' + l).value; });\n  $('t-btn').disabled = true; $('t-res').textContent = 'Enviando teste\u2026';\n  const r = await fetch('/api/campanha/teste', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n  const j = await r.json().catch(() => ({}));\n  const E = { sem_resend: 'Falta a chave do Resend.', sem_twilio: 'SMS liga quando o Twilio aprovar.', email: 'E-mail inv\u00e1lido.', telefone: 'Celular inv\u00e1lido.', vazio: 'A mensagem est\u00e1 vazia.' };\n  $('t-res').textContent = r.ok ? `Teste enviado para ${para}. Confira ${canal === 'sms' ? 'o celular' : 'a caixa de entrada (e o spam)'}.` : (E[j.erro] || 'N\u00e3o enviou: ' + (j.detalhe || j.erro || r.status));\n  $('t-btn').disabled = false;\n};\n$('c-enviar').onclick = async () => {\n  const canal = $('c-canal').value, body = { canal, cupom: $('c-cupom').checked, foto: $('c-foto').value, grupo: $('c-grupo').value, titulo: $('c-titulo').value || 'Campanha', txt: {}, assunto: {} };\n  LINGS.forEach(([l]) => { body.txt[l] = $('c-txt-' + l).value; body.assunto[l] = $('c-assunto-' + l).value; });\n  if (!confirm(`Enviar \"${body.titulo}\" por ${canal === 'sms' ? 'SMS' : 'e-mail'} agora? ${$('c-conta').textContent}.`)) return;\n  $('c-enviar').disabled = true; $('c-res').textContent = 'Enviando\u2026';\n  const r = await fetch('/api/campanha/enviar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n  const j = await r.json().catch(() => ({}));\n  $('c-res').textContent = r.ok ? `Pronto: ${j.total} mensagens na fila. Os envios saem em poucos minutos${canal === 'sms' ? ' (SMS s\u00f3 entre 8h e 21h)' : ''}.` : 'N\u00e3o enviou: ' + (j.erro || r.status);\n  if (r.ok) setTimeout(carregar, 3000);\n  contarPublico();\n};\n$('gcards').onclick = e => {\n  const c = e.target.closest('[data-camp]');\n  if (c) { const g = GRUPOS_CAMP.find(x => x[0] === c.dataset.camp); if (g) $('c-grupo').value = g[0]; mostrar('campanhas'); contarPublico(); return; }\n  const b = e.target.closest('[data-ver]'); if (b) { filtro = b.dataset.ver; busca = ''; $('busca').value = ''; renderClientes(); mostrar('clientes'); } };\ndocument.addEventListener('click', e => { if (e.target.closest('#gres')) return; const r = e.target.closest('[data-id]'); if (r && D) abrirCliente(r.dataset.id); });\n$('veil').onclick = fecharCliente;\ndocument.addEventListener('keydown', e => { if (e.key === 'Escape') fecharCliente(); });\ntry { const v = sessionStorage.getItem('painel_v'); if (v && $('v-' + v)) mostrar(v); } catch (e) {}\ncarregar().catch(() => { $('login').classList.remove('hide'); });\n</script>\n</body>\n</html>\n";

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
