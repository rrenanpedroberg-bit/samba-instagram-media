// samba-painel v2 — painel do dono + modo garçom + automações + campanhas.
// Banco: D1 samba_clientes (o mesmo do samba-cupons).
// Secrets: PAINEL_SENHA (dono), GARCOM_PIN (garçom = mesmo PIN da tela antiga),
//          RESEND_API_KEY (campanhas por e-mail), TWILIO_SID + TWILIO_TOKEN (SMS).
const PAGE = "<!doctype html>\n<html lang=\"pt-BR\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"robots\" content=\"noindex,nofollow\">\n<meta name=\"theme-color\" content=\"#121212\">\n<title>Painel Samba Brazil</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap\" rel=\"stylesheet\">\n<style>\n:root{color-scheme:dark;--bg:#121212;--card:#1c1b19;--card2:#24221f;--line:#33302a;--gold:#d4a24c;--gold2:#f0c873;--ink:#f6efe3;--mute:#b9ae9c;--green:#3fb771;--red:#e0705f;--blue:#6fa8dc}\n*{box-sizing:border-box}\nbody{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-font-smoothing:antialiased}\nbutton,input,select,textarea{font:inherit;color:inherit}\na{color:var(--gold2)}\na.tab,a.btn{text-decoration:none}\ntd.tel{white-space:nowrap}\n.hide{display:none!important}\nbody.garcom .tab.dono,body.cozinha .tab:not(.coz){display:none}\nbody.cozinha .tab.coz{display:flex}\n/* atalhos */\n.atalhos{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:0 0 18px}\n.atalho{display:flex;flex-direction:column;gap:6px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;cursor:pointer;text-align:left;color:var(--ink);text-decoration:none;min-width:0}\n.atalho:hover{border-color:var(--gold)}\n.atalho svg{width:22px;height:22px;color:var(--gold2)}\n.atalho b{font-size:14px}.atalho span{font-size:12px;color:var(--mute)}\n.atgrupo{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin:6px 0 8px}\n/* escala */\n.esc-nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 14px}\n.esc-nav b{min-width:0}\ntable.esc{width:100%;border-collapse:collapse;font-size:13px}\ntable.esc th,table.esc td{border-bottom:1px solid var(--line);padding:8px 6px;text-align:center;white-space:nowrap}\ntable.esc th:first-child,table.esc td:first-child{text-align:left}\ntable.esc tr.eu td{background:rgba(212,162,76,.1)}\ntable.esc .folga{color:var(--mute)}\ntable.esc .pz{color:var(--gold2)}\ntable.esc select{background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:5px 4px;font-size:12px;max-width:112px}\ntable.esc tfoot td{color:var(--mute);font-size:12px}\n.minha{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:6px 0 4px}\n.minha div{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px 4px;text-align:center;font-size:12px;min-width:0}\n.minha div b{display:block;font-size:13px;margin-bottom:4px}\n.minha div.f{opacity:.55}\n.minha div.hoje{border-color:var(--gold)}\n@media (max-width:560px){.minha{grid-template-columns:repeat(4,minmax(0,1fr))}}\n.ac-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;align-items:end}\n.ac-form label{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--mute);min-width:0}\n/* login */\n#login{min-height:100vh;display:grid;place-items:center;padding:24px 16px}\n.lbox{width:100%;max-width:360px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:28px 22px;text-align:center}\n.brand{font-family:'Playfair Display',serif;font-size:26px;color:var(--gold2);margin:0}\n.sub{color:var(--mute);font-size:13px;margin:4px 0 20px}\n.inp{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:13px 14px;outline:none}\n.inp:focus{border-color:var(--gold)}\n.btn{background:var(--gold);color:#1a1307;border:0;border-radius:12px;padding:12px 16px;font-weight:600;cursor:pointer}\n.btn:disabled{opacity:.5;cursor:default}\n.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}\n.btn.sm{padding:8px 12px;font-size:13px;border-radius:10px}\n.llogo{width:100%;max-width:260px;height:auto;display:block;margin:0 auto 6px}\n.nlogo{width:170px;height:auto;display:block;margin:0 0 4px 6px}\n.err{color:var(--red);font-size:13px;min-height:18px;margin-top:10px}\n/* layout */\n#app{display:flex;min-height:100vh}\nnav{width:220px;flex:none;border-right:1px solid var(--line);padding:22px 14px;position:sticky;top:0;height:100vh;display:flex;flex-direction:column;gap:4px}\nnav .brand{font-size:21px;padding:0 10px 2px}\nnav .sub{padding:0 10px;margin:0 0 18px}\n.tab{display:flex;align-items:center;gap:10px;background:none;border:0;border-radius:10px;padding:10px 12px;text-align:left;color:var(--mute);cursor:pointer;width:100%}\n.tab svg{width:19px;height:19px;flex:none}\n.tab.on{background:var(--card2);color:var(--ink)}\n.tab:hover{color:var(--ink)}\nnav .fim{margin-top:auto}\nmain{flex:1;min-width:0;padding:26px 28px 90px;max-width:1180px}\nh1{font-family:'Playfair Display',serif;font-size:28px;margin:0 0 2px;font-weight:700}\n.h1sub{color:var(--mute);margin:0 0 22px;font-size:14px}\nh2{font-size:15px;margin:0 0 12px;font-weight:600}\n.grid{display:grid;gap:14px}\n.kpis{grid-template-columns:repeat(4,minmax(0,1fr))}\n.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px}\n.kpi .lab{color:var(--mute);font-size:12.5px}\n.kpi .val{font-size:30px;font-weight:700;letter-spacing:-.5px;margin:4px 0 2px;font-variant-numeric:tabular-nums}\n.kpi .det{font-size:12.5px;color:var(--mute)}\n.up{color:var(--green)} .down{color:var(--red)}\n.two{grid-template-columns:1.6fr 1fr;margin-top:14px}\n.three{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:14px}\n.chart svg{width:100%;height:170px;display:block}\n.list{display:flex;flex-direction:column}\n.row{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line);cursor:pointer}\n.row:first-child{border-top:0}\n.row .n{flex:1;min-width:0}\n.row .n b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.row .n span{color:var(--mute);font-size:12.5px}\n.av{width:34px;height:34px;border-radius:50%;background:var(--card2);display:grid;place-items:center;font-weight:600;color:var(--gold2);flex:none;font-size:13px}\n.pill{font-size:11.5px;padding:3px 8px;border-radius:999px;white-space:nowrap;border:1px solid var(--line);color:var(--mute)}\n.pill.ativo{color:var(--green);border-color:#2b5a3d}\n.pill.usado{color:var(--blue);border-color:#2d4a63}\n.pill.vencido{color:var(--red);border-color:#5e332c}\n.pill.aguardando{color:var(--gold2);border-color:#5c4a26}\n.empty{color:var(--mute);font-size:13.5px;padding:8px 0}\n.bars{display:flex;flex-direction:column;gap:9px}\n.bar{display:grid;grid-template-columns:92px 1fr 34px;align-items:center;gap:10px;font-size:13px}\n.bar .t{height:8px;border-radius:4px;background:var(--card2);overflow:hidden}\n.bar .t i{display:block;height:100%;background:var(--gold);border-radius:4px}\n.bar .v{text-align:right;color:var(--mute);font-variant-numeric:tabular-nums}\n/* clientes */\n.tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px}\n.tools .inp{max-width:320px;padding:10px 13px}\n.chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}\n.chip{border:1px solid var(--line);background:none;color:var(--mute);border-radius:999px;padding:6px 12px;font-size:13px;cursor:pointer}\n.chip.on{background:var(--gold);border-color:var(--gold);color:#1a1307;font-weight:600}\n.chip em{font-style:normal;opacity:.7;margin-left:4px}\ntable{width:100%;border-collapse:collapse;font-size:13.5px}\nth{color:var(--mute);font-weight:500;text-align:left;padding:10px 10px;border-bottom:1px solid var(--line);font-size:12.5px;white-space:nowrap}\ntd{padding:11px 10px;border-bottom:1px solid var(--line);vertical-align:middle}\ntbody tr{cursor:pointer}\ntbody tr:hover td{background:var(--card2)}\ntd.mute{color:var(--mute)}\n.tablewrap{overflow-x:auto}\n/* grupos */\n.groups{grid-template-columns:repeat(3,minmax(0,1fr))}\n.grp .big{font-size:28px;font-weight:700;margin:6px 0 2px}\n.grp p{color:var(--mute);font-size:13px;margin:0 0 12px;min-height:38px}\n.grp .acts{display:flex;gap:8px;flex-wrap:wrap}\n/* ofertas */\n.offers{grid-template-columns:repeat(3,minmax(0,1fr))}\n.offer h3{margin:0 0 4px;font-size:15px}\n.offer p{margin:0 0 10px;color:var(--mute);font-size:13px}\n.offer .ex{background:var(--bg);border:1px dashed var(--line);border-radius:10px;padding:10px;font-size:12.5px;color:var(--ink)}\n.soon{display:inline-block;font-size:11px;color:var(--gold2);border:1px solid #5c4a26;border-radius:999px;padding:2px 8px;margin-left:6px;vertical-align:middle}\n/* drawer */\n#veil{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:20}\n#drawer{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:var(--card);border-left:1px solid var(--line);z-index:21;padding:22px 20px;overflow:auto}\n#drawer h3{font-family:'Playfair Display',serif;font-size:22px;margin:0}\n.kv{display:grid;grid-template-columns:120px 1fr;gap:8px 12px;font-size:13.5px;margin:16px 0}\n.kv dt{color:var(--mute)} .kv dd{margin:0;word-break:break-word}\n.x{float:right;background:none;border:0;color:var(--mute);font-size:24px;cursor:pointer;line-height:1}\n/* garçom */\n.scan{position:relative;background:#000;border-radius:16px;overflow:hidden;aspect-ratio:1/1;max-width:420px}\n.scan video{width:100%;height:100%;object-fit:cover;display:block}\n.scan .mira{position:absolute;inset:18%;border:3px solid var(--gold2);border-radius:18px;box-shadow:0 0 0 999px rgba(0,0,0,.35)}\n.scan .msg{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-size:13px;color:#fff;text-shadow:0 1px 3px #000}\n.gwrap{display:grid;grid-template-columns:minmax(0,420px) 1fr;gap:18px;align-items:start}\n.res{border-radius:16px;padding:18px;border:1px solid var(--line);background:var(--card)}\n.res.ok{border-color:#2b5a3d;background:#15241a}\n.res.bad{border-color:#5e332c;background:#2a1714}\n.res.done{border-color:#2d4a63;background:#142231}\n.res .big{font-size:22px;font-weight:700;margin-bottom:4px}\n.res p{margin:4px 0;color:var(--mute)}\n.res .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}\n.pick{display:block;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:8px;cursor:pointer}\n.pick small{display:block;color:var(--mute);margin-top:2px}\n.btn.green{background:var(--green);color:#06140c}\n.btn.big{padding:14px 18px;font-size:16px}\n/* automações / campanhas */\n.auto{display:flex;flex-direction:column;gap:12px}\n.arow{display:flex;gap:14px;align-items:flex-start}\n.arow .txt{flex:1;min-width:0}\n.arow h3{margin:0 0 2px;font-size:15px}\n.arow p{margin:0;color:var(--mute);font-size:13px}\n.sw{position:relative;width:46px;height:28px;flex:none;cursor:pointer}\n.sw input{opacity:0;width:0;height:0}\n.sw span{position:absolute;inset:0;background:#3a3631;border-radius:999px;transition:.2s}\n.sw span:before{content:'';position:absolute;width:22px;height:22px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}\n.sw input:checked+span{background:var(--green)}\n.sw input:checked+span:before{transform:translateX(18px)}\n.langs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}\n.langs label{font-size:12px;color:var(--mute)}\ntextarea.inp{min-height:96px;resize:vertical;font-size:13.5px;line-height:1.45}\n.count{font-size:11.5px;color:var(--mute);text-align:right;margin-top:3px}\n.count.warn{color:var(--gold2)}\n.status{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:12px;border:1px solid var(--line);font-size:13.5px;margin-bottom:14px}\n.status.ok{border-color:#2b5a3d;color:#bfe8cf}\n.status.wait{border-color:#5c4a26;color:#f0dcae}\n.dot{width:9px;height:9px;border-radius:50%;background:currentColor;flex:none}\n.form{display:grid;gap:12px}\n.form .row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n.form label.l{font-size:12.5px;color:var(--mute);display:block;margin-bottom:5px}\nselect.inp{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--mute) 50%),linear-gradient(135deg,var(--mute) 50%,transparent 50%);background-position:calc(100% - 18px) 55%,calc(100% - 13px) 55%;background-size:5px 5px;background-repeat:no-repeat}\n.tpl{display:flex;gap:8px;flex-wrap:wrap}\ndetails.more summary{cursor:pointer;color:var(--gold2);font-size:13px;margin-top:10px}\n.muted{color:var(--mute);font-size:13px}\n.testbox{border:1px dashed var(--line);border-radius:12px;padding:12px}\n.chk{display:flex;gap:8px;align-items:center;font-size:13.5px;color:var(--mute);cursor:pointer}\n.pics{display:flex;gap:8px;flex-wrap:wrap}\n.pic{width:74px;height:74px;border-radius:12px;border:2px solid var(--line);background:var(--bg) center/cover no-repeat;cursor:pointer;position:relative;display:grid;place-items:center;font-size:11.5px;color:var(--mute);text-align:center;padding:4px;line-height:1.2}\n.pic.on{border-color:var(--gold2);box-shadow:0 0 0 2px rgba(240,200,115,.25)}\n.pic .del{position:absolute;top:-7px;right:-7px;width:20px;height:20px;border-radius:50%;background:#000;border:1px solid var(--line);color:var(--mute);font-size:12px;line-height:18px;display:none}\n.pic:hover .del{display:block}\n.cwrap>*,.form>*,.row2>*{min-width:0}\n.inp{min-width:0}\nselect.inp{padding-right:34px}\n.dts{display:flex;gap:8px;flex-wrap:wrap}.dts .inp{flex:1 1 180px}\n.ithread .bub{max-width:min(88%,360px)}\n.selbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--card2);border:1px solid var(--gold);border-radius:12px;padding:10px 12px;margin-bottom:12px;position:sticky;top:8px;z-index:5}\n.btn.danger{color:var(--red);border-color:#5e332c}\ntd.ck{width:34px}td.ck input,th input{width:17px;height:17px;cursor:pointer}\n.mlist{max-height:320px;overflow:auto;border:1px solid var(--line);border-radius:10px;background:var(--card)}\n.mrow{display:flex;gap:10px;align-items:center;padding:9px 12px;border-top:1px solid var(--line);cursor:pointer;font-size:13.5px}\n.mrow:first-child{border-top:0}.mrow.off{opacity:.5;cursor:default}.mrow input{width:17px;height:17px;flex:none}\n.ofbox{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--bg)}\n.cwrap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px;align-items:start}\n.phonecard{position:sticky;top:16px}\n.phone{background:#000;border-radius:26px;padding:10px;border:1px solid var(--line)}\n.pbar{text-align:center;color:#9a9184;font-size:11.5px;padding:4px 0 8px;border-bottom:1px solid #222}\n.pmsgs{min-height:260px;max-height:520px;overflow:auto;padding:12px 4px;display:flex;flex-direction:column;gap:8px}\n.bub{max-width:88%;background:#26252a;color:#f2f2f2;border-radius:18px 18px 18px 4px;padding:9px 12px;font-size:13.5px;white-space:pre-wrap;word-break:break-word;align-self:flex-start}\n.bub img{display:block;width:100%;border-radius:12px;margin:-2px 0 8px}\n.bub.eu{align-self:flex-end;background:#d4a24c;color:#1a1307;border-radius:18px 18px 4px 18px}\n.bub.st{align-self:center;background:none;color:var(--mute);font-size:11.5px;padding:2px}\n.bub small{display:block;opacity:.7;font-size:11px;margin-top:3px}\n.custo{font-size:12.5px;color:var(--mute);margin-top:10px;line-height:1.5}\n.custo b{color:var(--ink)}\n.badge{font-style:normal;background:var(--red);color:#fff;border-radius:999px;font-size:11px;padding:1px 6px;margin-left:auto;font-weight:700}\n.inbox{display:grid;grid-template-columns:320px minmax(0,1fr);gap:14px;align-items:start}\n.ilist{padding:6px 8px;max-height:72vh;overflow:auto}\n.conv{display:flex;gap:10px;padding:10px 6px;border-top:1px solid var(--line);cursor:pointer;align-items:center}\n.conv:first-child{border-top:0}\n.conv.on{background:var(--card2);border-radius:10px}\n.conv .n{flex:1;min-width:0}.conv .n b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.conv .n span{display:block;color:var(--mute);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.conv .dotn{width:9px;height:9px;border-radius:50%;background:var(--gold2);flex:none}\n.ithread .pmsgs{max-height:58vh;min-height:300px;background:var(--bg);border-radius:12px}\n.reply{display:flex;gap:8px;margin-top:10px}\n.reply textarea{min-height:46px;flex:1}\n.warnp{color:var(--gold2)!important;margin-top:6px!important}\n.pill.agendada{color:var(--gold2);border-color:#5c4a26}\ndetails.lista{background:var(--card);border:1px solid var(--line);border-radius:16px;margin-bottom:12px}\ndetails.lista>summary{list-style:none;cursor:pointer;padding:14px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}\ndetails.lista>summary::-webkit-details-marker{display:none}\ndetails.lista .corpo{padding:0 16px 16px}\n.cpsec{margin-top:12px}.cpsec h4{margin:0 0 6px;font-size:13px;color:var(--gold2);text-transform:uppercase;letter-spacing:.5px}\n.cpit{display:flex;gap:10px;padding:6px 0;border-top:1px solid var(--line);font-size:14.5px}.cpit b{width:34px;text-align:right;font-variant-numeric:tabular-nums}.cpit span.c{color:var(--mute);font-size:12.5px;margin-left:auto}\n/* mobile */\n@media (max-width:860px){\n  #app{display:block}\n  nav{position:fixed;bottom:0;left:0;right:0;top:auto;height:auto;width:auto;flex-direction:row;border-right:0;border-top:1px solid var(--line);background:rgba(18,18,18,.96);backdrop-filter:blur(10px);padding:6px 6px calc(6px + env(safe-area-inset-bottom));z-index:10;gap:0}\n  nav .brand,nav .sub,nav .fim,nav .nlogo{display:none}\n  .tab{flex-direction:column;gap:3px;font-size:11px;padding:7px 2px;justify-content:center;text-align:center}\n  .tab.on{background:none;color:var(--gold2)}\n  main{padding:20px 16px 96px}\n  h1{font-size:24px}\n  .kpis{grid-template-columns:repeat(2,minmax(0,1fr))}\n  .two,.three,.groups,.offers,.gwrap,.langs,.form .row2,.cwrap,.inbox{grid-template-columns:1fr}\n  .phonecard{position:static}\n  .tab .badge{position:absolute;margin:0 0 0 22px;top:2px}\n  .tab{position:relative;flex:0 0 auto;min-width:62px}\n  nav{overflow-x:auto;scrollbar-width:none}\n  .kpi .val{font-size:26px}\n  .hide-m{display:none}\n  .chips{flex-wrap:nowrap;overflow-x:auto;margin:0 -16px 14px;padding:0 16px;scrollbar-width:none}\n  .chip{flex:none}\n  .tools{flex-wrap:nowrap}\n  .tools .inp{flex:1;max-width:none}\n  .tools .btn{flex:none}\n}\n.carimbos{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0 2px}.carimbos .cb{width:26px;height:26px;border-radius:50%;border:1.5px dashed #6b604f;display:grid;place-items:center;font-size:11px;color:#8a7f6e}.carimbos .cb.on{background:#d4a24c;border:0;color:#1a1408;font-weight:700}\n</style>\n</head>\n<body>\n\n<section id=\"login\" class=\"hide\">\n  <div class=\"lbox\">\n    <img class=\"llogo\" src=\"https://sambabrazilmiami.com/img/logo.png\" alt=\"Samba Brazil Restaurant and Pizzas\" width=\"900\" height=\"472\">\n    <p class=\"sub\">Painel do restaurante</p>\n    <form id=\"lform\">\n      <input class=\"inp\" id=\"senha\" type=\"password\" placeholder=\"Senha do dono ou seu PIN\" autocomplete=\"current-password\" required>\n      <button class=\"btn\" style=\"width:100%;margin-top:12px\" id=\"lbtn\">Entrar</button>\n      <div class=\"err\" id=\"lerr\"></div>\n    </form>\n  </div>\n</section>\n\n<div id=\"app\" class=\"hide\">\n  <nav>\n    <img class=\"nlogo\" src=\"https://sambabrazilmiami.com/img/logo.png\" alt=\"Samba Brazil\" width=\"900\" height=\"472\">\n    <p class=\"sub\">Painel do restaurante</p>\n    <button class=\"tab dono on\" data-v=\"inicio\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z\"/></svg>Início</button>\n    <button class=\"tab dono\" data-v=\"clientes\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5\"/><circle cx=\"17.5\" cy=\"9\" r=\"2.6\"/><path d=\"M16.5 14.6c2.6.2 4.4 1.9 5 5.4\"/></svg>Clientes</button>\n    <button class=\"tab dono\" data-v=\"grupos\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><rect x=\"3\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"2\"/><rect x=\"13.5\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"2\"/><rect x=\"3\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"2\"/><rect x=\"13.5\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"2\"/></svg>Grupos</button>\n    <button class=\"tab dono\" data-v=\"campanhas\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1z\"/><path d=\"M17 8.5a5 5 0 0 1 0 7\"/></svg>Campanhas</button>\n    <button class=\"tab dono\" data-v=\"msgs\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 5h16v11H9l-5 4z\"/></svg>Mensagens<i class=\"badge hide\" id=\"m-badge\"></i></button>\n    <button class=\"tab dono\" data-v=\"compras\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M3 4h2l2.4 11h11.2L21 7H6.2\"/><circle cx=\"9\" cy=\"19.5\" r=\"1.5\"/><circle cx=\"17.5\" cy=\"19.5\" r=\"1.5\"/></svg>Compras<i class=\"badge hide\" id=\"cp-badge\"></i></button>\n    <button class=\"tab dono coz\" data-v=\"escala\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>Escala</button>\n    <button class=\"tab dono\" data-v=\"acessos\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l9-9M17 6l3 3M15 8l2 2\"/></svg>Acessos</button>\n    <button class=\"tab dono\" data-v=\"auto\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1\"/></svg>Automações</button>\n    <button class=\"tab gar\" data-v=\"garcom\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3\"/><path d=\"M7 12h10\"/></svg>Dar baixa</button>\n    <div class=\"fim\"><button class=\"tab coz\" id=\"sair\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4\"/></svg>Sair</button></div>\n  </nav>\n\n  <main>\n    <!-- INICIO -->\n    <section id=\"v-inicio\">\n      <h1>Bom dia</h1>\n      <p class=\"h1sub\" id=\"hoje\"></p>\n      <div id=\"atalhos\"></div>\n      <div class=\"grid kpis\" id=\"kpis\"></div>\n      <div class=\"grid two\">\n        <div class=\"card chart\"><h2>Cadastros nos últimos 30 dias</h2><div id=\"graf\"></div></div>\n        <div class=\"card\"><h2>Cupons de entrada grátis</h2><div class=\"bars\" id=\"funil\"></div></div>\n      </div>\n      <div class=\"grid three\">\n        <div class=\"card\"><h2>Próximos aniversários</h2><div class=\"list\" id=\"aniv\"></div></div>\n        <div class=\"card\"><h2>Cupons vencendo em 3 dias</h2><div class=\"list\" id=\"vence\"></div></div>\n        <div class=\"card\"><h2>Últimos cadastros</h2><div class=\"list\" id=\"ultimos\"></div></div>\n      </div>\n      <div class=\"grid three\">\n        <div class=\"card\"><h2>Língua do cadastro</h2><div class=\"bars\" id=\"linguas\"></div></div>\n        <div class=\"card\"><h2>Como falar com eles</h2><div class=\"bars\" id=\"canais\"></div></div>\n        <div class=\"card\"><h2>E-mails automáticos</h2><div class=\"bars\" id=\"mails\"></div></div>\n      </div>\n      <div class=\"grid three\">\n        <div class=\"card\"><h2>SMS nos últimos 30 dias</h2><div class=\"bars\" id=\"smsb\"></div></div>\n        <div class=\"card\"><h2>Ofertas com QR</h2><div class=\"bars\" id=\"ofb\"></div></div>\n        <div class=\"card\"><h2>Twilio</h2><div id=\"tw\"></div></div>\n      </div>\n    </section>\n\n    <!-- CLIENTES -->\n    <section id=\"v-clientes\" class=\"hide\">\n      <h1>Clientes</h1>\n      <p class=\"h1sub\" id=\"cli-sub\"></p>\n      <div class=\"tools\">\n        <input class=\"inp\" id=\"busca\" type=\"search\" placeholder=\"Buscar nome, celular, e-mail ou cupom\">\n        <a class=\"btn ghost sm\" href=\"/api/planilha\" id=\"csv\">Baixar planilha</a>\n        <button class=\"btn ghost sm\" id=\"imp-abrir\" type=\"button\">Importar lista de e-mails</button>\n      </div>\n      <div class=\"chips\" id=\"filtros\"></div>\n      <div class=\"selbar hide\" id=\"selbar\"><b id=\"sel-n\"></b><button class=\"btn sm\" id=\"sel-camp\">Mandar mensagem para eles</button><button class=\"btn ghost sm\" id=\"sel-limpar\">Limpar seleção</button><button class=\"btn ghost sm danger\" id=\"sel-apagar\">Excluir</button></div>\n      <div class=\"card\" style=\"padding:4px 8px\">\n        <div class=\"tablewrap\"><table>\n          <thead><tr><th style=\"width:34px\"><input type=\"checkbox\" id=\"sel-todos\" title=\"Selecionar todos da lista\"></th><th>Nome</th><th>Celular</th><th class=\"hide-m\">E-mail</th><th class=\"hide-m\">Cadastro</th><th>Cupom</th><th class=\"hide-m\">Aniversário</th></tr></thead>\n          <tbody id=\"tbody\"></tbody>\n        </table></div>\n        <div class=\"empty\" id=\"semres\" style=\"padding:14px 10px\" hidden>Nenhum cliente nesse filtro.</div>\n      </div>\n    </section>\n\n    <!-- GRUPOS -->\n    <section id=\"v-grupos\" class=\"hide\">\n      <h1>Grupos</h1>\n      <p class=\"h1sub\">Quem é quem na sua lista. Cada grupo vira o público de uma campanha.</p>\n      <div class=\"grid groups\" id=\"gcards\"></div>\n    </section>\n\n    <!-- CAMPANHAS -->\n    <section id=\"v-campanhas\" class=\"hide\">\n      <h1>Campanhas</h1>\n      <p class=\"h1sub\">Escolha uma oferta pronta, o grupo e o canal. Cada cliente recebe na língua dele.</p>\n      <div id=\"camp-status\"></div>\n      <div class=\"card\" style=\"margin-bottom:14px\">\n        <h2>Ofertas prontas</h2>\n        <div class=\"tpl\" id=\"tpls\"></div>\n      </div>\n      <div class=\"cwrap\">\n      <div class=\"card\">\n        <div class=\"form\">\n          <div class=\"row2\">\n            <div><label class=\"l\" for=\"c-titulo\">Nome da campanha</label><input class=\"inp\" id=\"c-titulo\" placeholder=\"Ex.: Feijoada de sábado\"></div>\n            <div class=\"row2\">\n              <div><label class=\"l\" for=\"c-canal\">Canal</label><select class=\"inp\" id=\"c-canal\"><option value=\"sms\">SMS</option><option value=\"email\">E-mail</option></select></div>\n              <div><label class=\"l\" for=\"c-grupo\">Para quem</label><select class=\"inp\" id=\"c-grupo\"></select></div>\n            </div>\n          </div>\n          <div class=\"ofbox hide\" id=\"c-manual\">\n            <div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px\">\n              <input class=\"inp\" id=\"cm-busca\" type=\"search\" placeholder=\"Buscar nome, celular ou e-mail\" style=\"flex:1;min-width:180px;padding:9px 12px\">\n              <button class=\"btn ghost sm\" id=\"cm-todos\" type=\"button\">Marcar todos da busca</button><button class=\"btn ghost sm\" id=\"cm-nenhum\" type=\"button\">Desmarcar todos</button>\n            </div>\n            <div class=\"mlist\" id=\"cm-lista\"></div>\n            <div class=\"muted\" id=\"cm-n\" style=\"margin-top:8px\"></div>\n          </div>\n          <div>\n            <label class=\"l\" id=\"c-foto-lab\">Imagem</label>\n            <div class=\"pics\" id=\"c-pics\"></div>\n            <div class=\"muted\" id=\"c-foto-dica\" style=\"margin-top:6px\"></div>\n            <input type=\"file\" id=\"c-up\" accept=\"image/*\" hidden>\n          </div>\n          <div id=\"c-cupom-box\"><label class=\"chk\"><input type=\"checkbox\" id=\"c-cupom\"> Mostrar a entrada grátis do cliente no e-mail (só para quem ainda tem o cupom valendo)</label></div>\n          <div class=\"ofbox\" id=\"c-of-box\">\n            <label class=\"chk\" style=\"color:var(--ink);font-weight:600\"><input type=\"checkbox\" id=\"c-of\"> Criar oferta com QR para cada cliente <span class=\"muted\" style=\"font-weight:400\">(o garçom escaneia, vale só no período e uma vez)</span></label>\n            <div id=\"c-of-det\" class=\"hide\" style=\"margin-top:12px\">\n              <div class=\"row2\">\n                <div><label class=\"l\" for=\"c-of-label\">O que o cliente ganha</label><input class=\"inp\" id=\"c-of-label\" placeholder=\"Ex.: Sobremesa grátis\"></div>\n                <div><label class=\"l\">Vale de / até</label><div class=\"dts\"><input class=\"inp\" type=\"datetime-local\" id=\"c-of-ini\"><input class=\"inp\" type=\"datetime-local\" id=\"c-of-fim\"></div></div>\n              </div>\n              <div class=\"tpl\" style=\"margin-top:10px\" id=\"c-of-rap\">\n                <button class=\"chip\" data-r=\"hoje\">Só hoje</button><button class=\"chip\" data-r=\"amanha\">Só amanhã</button><button class=\"chip\" data-r=\"fds\">Este fim de semana</button><button class=\"chip\" data-r=\"7\">7 dias</button><button class=\"chip\" data-r=\"mes\">Até o fim do mês</button>\n              </div>\n              <p class=\"muted\" style=\"margin:10px 0 0\">O link do QR entra sozinho na mensagem (onde estiver {oferta}, ou antes do \"Responda STOP\"). Na hora, o garçom escaneia em <b>Dar baixa</b> e o painel conta quem veio por causa da campanha.</p>\n            </div>\n          </div>\n          <div id=\"c-assunto-box\">\n            <label class=\"l\">Assunto do e-mail</label>\n            <div class=\"langs\" id=\"c-assunto\"></div>\n          </div>\n          <div>\n            <label class=\"l\">Mensagem — use {nome}, {codigo}, {link} e {oferta} para personalizar</label>\n            <div class=\"langs\" id=\"c-txt\"></div>\n          </div>\n          <div>\n            <label class=\"l\">Quando enviar</label>\n            <div style=\"display:flex;gap:10px;flex-wrap:wrap;align-items:center\">\n              <label class=\"chk\"><input type=\"radio\" name=\"c-quando\" value=\"agora\" checked> Agora</label>\n              <label class=\"chk\"><input type=\"radio\" name=\"c-quando\" value=\"agendar\"> Agendar para</label>\n              <input class=\"inp\" type=\"datetime-local\" id=\"c-agendar\" style=\"width:auto\" disabled>\n            </div>\n          </div>\n          <div class=\"testbox\">\n            <label class=\"l\" for=\"t-para\" id=\"t-lab\">Enviar teste para mim (só você recebe)</label>\n            <div style=\"display:flex;gap:8px;flex-wrap:wrap\">\n              <input class=\"inp\" id=\"t-para\" placeholder=\"seu@email.com\" style=\"flex:1;min-width:200px\">\n              <select class=\"inp\" id=\"t-lang\" style=\"width:auto\"><option value=\"pt\">Português</option><option value=\"en\">Inglês</option><option value=\"es\">Espanhol</option></select>\n              <button class=\"btn ghost\" id=\"t-ver\" type=\"button\">Ver como fica</button>\n              <button class=\"btn ghost\" id=\"t-btn\">Enviar teste</button>\n            </div>\n            <div class=\"muted\" id=\"t-res\" style=\"margin-top:6px\"></div>\n          </div>\n          <div style=\"display:flex;gap:12px;align-items:center;flex-wrap:wrap\">\n            <button class=\"btn\" id=\"c-enviar\" disabled>Enviar para os clientes</button>\n            <span class=\"muted\" id=\"c-conta\"></span>\n          </div>\n          <div class=\"muted\" id=\"c-res\"></div>\n        </div>\n      </div>\n      <div class=\"card phonecard\" id=\"c-prev-card\">\n        <h2>Como chega no celular</h2>\n        <div class=\"phone\"><div class=\"pbar\">Samba Brazil · (786) 756-7152</div><div class=\"pmsgs\" id=\"c-prev\"></div></div>\n        <div class=\"custo\" id=\"c-custo\"></div>\n      </div>\n      </div>\n      <div class=\"card\" style=\"margin-top:14px\">\n        <h2>Campanhas enviadas</h2>\n        <div class=\"tablewrap\"><table><thead><tr><th>Data</th><th>Campanha</th><th>Canal</th><th>Enviados</th><th>Entregues</th><th>Vieram</th><th class=\"hide-m\">Falhas / pulados</th><th>Status</th></tr></thead><tbody id=\"c-hist\"></tbody></table></div>\n        <div class=\"empty\" id=\"c-hist-vazio\">Nenhuma campanha ainda.</div>\n      </div>\n    </section>\n\n    <!-- COMPRAS -->\n    <section id=\"v-compras\" class=\"hide\">\n      <h1>Compras</h1>\n      <p class=\"h1sub\">Listas semanais feitas pela equipe. Link para o responsável: <a href=\"/compras\" target=\"_blank\" id=\"cp-link\">samba-painel…/compras</a> <button class=\"btn ghost sm\" id=\"cp-copiar\" type=\"button\">Copiar link</button> (entra com o PIN dele, criado em Acessos)</p>\n      <div id=\"cp-listas\"></div>\n    </section>\n\n    <!-- ESCALA -->\n    <section id=\"v-escala\" class=\"hide\">\n      <h1>Escala da cozinha</h1>\n      <p class=\"h1sub\" id=\"esc-sub\">Gira sozinha toda semana. Você pode mudar qualquer dia e salvar.</p>\n      <div class=\"esc-nav\">\n        <button class=\"btn ghost sm\" id=\"esc-ant\" type=\"button\" aria-label=\"Semana anterior\">‹</button>\n        <b id=\"esc-titulo\"></b>\n        <button class=\"btn ghost sm\" id=\"esc-prox\" type=\"button\" aria-label=\"Próxima semana\">›</button>\n        <span class=\"pill aguardando hide\" id=\"esc-edit\">alterada à mão</span>\n      </div>\n      <div class=\"card hide\" id=\"esc-minha\"></div>\n      <a class=\"btn hide\" id=\"esc-compras\" href=\"/compras\" style=\"display:inline-block;margin:0 0 14px\">Fazer a lista de compras</a>\n      <div class=\"card\" style=\"padding:4px 8px\"><div class=\"tablewrap\" id=\"esc-tab\"></div></div>\n      <div class=\"dono-only\" id=\"esc-acoes\" style=\"display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 18px\">\n        <button class=\"btn sm\" id=\"esc-salvar\" type=\"button\" disabled>Salvar alterações</button>\n        <button class=\"btn ghost sm hide\" id=\"esc-reset\" type=\"button\">Voltar ao rodízio automático</button>\n        <button class=\"btn ghost sm\" id=\"esc-txt\" type=\"button\">Copiar escala como texto</button>\n      </div>\n      <div class=\"card dono-only\" id=\"esc-cfg\">\n        <h2>Equipe do rodízio</h2>\n        <p class=\"muted\" style=\"margin:0 0 10px\">Os 3 da cozinha, na ordem da semana de 7 de dezembro. Toda semana a folga dupla passa para o próximo.</p>\n        <div class=\"ac-form\">\n          <label>Pessoa 1<input class=\"inp\" id=\"esc-n0\"></label>\n          <label>Pessoa 2<input class=\"inp\" id=\"esc-n1\"></label>\n          <label>Pessoa 3<input class=\"inp\" id=\"esc-n2\"></label>\n          <button class=\"btn sm\" id=\"esc-eq\" type=\"button\">Salvar equipe</button>\n        </div>\n        <label style=\"display:flex;gap:10px;align-items:center;margin-top:14px\"><input type=\"checkbox\" id=\"esc-sms\"> Mandar a escala da semana por SMS todo domingo às 19h</label>\n        <p class=\"muted\" id=\"esc-smsinfo\" style=\"margin:6px 0 0;font-size:13px\"></p>\n      </div>\n    </section>\n\n    <!-- ACESSOS -->\n    <section id=\"v-acessos\" class=\"hide\">\n      <h1>Acessos</h1>\n      <p class=\"h1sub\">Cada funcionário entra com o próprio PIN e vê só a parte dele. Endereço para todos: <a href=\"https://sambabrazilmiami.com/admin\" target=\"_blank\">sambabrazilmiami.com/admin</a></p>\n      <div class=\"card\">\n        <h2 id=\"ac-tit\">Criar login</h2>\n        <form class=\"ac-form\" id=\"ac-form\">\n          <input type=\"hidden\" id=\"ac-id\">\n          <label>Nome<input class=\"inp\" id=\"ac-nome\" maxlength=\"40\" required></label>\n          <label>Função<select class=\"inp\" id=\"ac-funcao\"><option value=\"cozinha\">Cozinha: escala e lista de compras</option><option value=\"garcom\">Frente: escanear e validar códigos</option></select></label>\n          <label>PIN (4 a 8 números)<input class=\"inp\" id=\"ac-pin\" inputmode=\"numeric\" pattern=\"[0-9]*\" maxlength=\"8\" autocomplete=\"off\"></label>\n          <label>Celular (opcional, p/ escala por SMS)<input class=\"inp\" id=\"ac-tel\" inputmode=\"tel\" maxlength=\"20\"></label>\n          <div style=\"display:flex;gap:8px;flex-wrap:wrap\"><button class=\"btn sm\" id=\"ac-salvar\">Criar login</button><button class=\"btn ghost sm hide\" id=\"ac-cancelar\" type=\"button\">Cancelar</button></div>\n        </form>\n        <div class=\"err\" id=\"ac-err\"></div>\n      </div>\n      <div class=\"card\" style=\"padding:4px 8px;margin-top:14px\"><div class=\"tablewrap\"><table>\n        <thead><tr><th>Nome</th><th>Função</th><th class=\"hide-m\">Celular</th><th class=\"hide-m\">Último acesso</th><th>Status</th><th></th></tr></thead>\n        <tbody id=\"ac-lista\"></tbody></table></div></div>\n      <p class=\"muted\" style=\"font-size:13px;margin-top:10px\">Desativou alguém? Ele sai do painel na hora, mesmo com o celular já logado. O PIN antigo do garçom continua funcionando até você me pedir para desligar.</p>\n    </section>\n\n    <!-- MENSAGENS -->\n    <section id=\"v-msgs\" class=\"hide\">\n      <h1>Mensagens</h1>\n      <p class=\"h1sub\">Respostas dos clientes aos SMS. Responda daqui mesmo, sai do número do Samba.</p>\n      <div class=\"inbox\">\n        <div class=\"card ilist\" id=\"m-lista\"></div>\n        <div class=\"card ithread\" id=\"m-thread\"><div class=\"empty\">Escolha uma conversa.</div></div>\n      </div>\n    </section>\n\n    <!-- AUTOMAÇÕES -->\n    <section id=\"v-auto\" class=\"hide\">\n      <h1>Automações</h1>\n      <p class=\"h1sub\">Mensagens que saem sozinhas. Ligue, desligue e mude o texto quando quiser.</p>\n      <div id=\"auto-status\"></div>\n      <div class=\"auto\" id=\"autos\"></div>\n      <div class=\"card\" style=\"margin-top:14px\">\n        <h2>E-mails automáticos (sistema de cupons)</h2>\n        <p class=\"muted\" style=\"margin:0\">Já estão ligados e funcionando: boas-vindas com o código, lembrete na metade do prazo, aviso no último dia, aniversário e aviso de prêmio por indicação. Para mudar esses textos, fale com o Claude.</p>\n      </div>\n      <div class=\"card\" style=\"margin-top:14px\" id=\"regras-card\">\n        <h2>Regras dos SMS</h2>\n        <div class=\"arow\" style=\"margin-bottom:12px\"><div class=\"txt\"><h3>Máximo de SMS por cliente por mês</h3><p>Conta campanhas e automações juntas. Respostas suas numa conversa não contam.</p><p class=\"warnp hide\" id=\"r-aviso\"></p></div>\n          <select class=\"inp\" id=\"r-mes\" style=\"width:auto\"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>8</option><option>10</option></select></div>\n        <div class=\"arow\"><div class=\"txt\"><h3>Tirar acentos dos SMS sem imagem</h3><p>Com um único acento a mensagem vira \"Unicode\" e cabe só 67 letras por parte: costuma custar 3 vezes mais. Mensagem com imagem sai com acento normal.</p></div>\n          <label class=\"sw\"><input type=\"checkbox\" id=\"r-acento\"><span></span></label></div>\n        <p class=\"muted\" style=\"margin:14px 0 0\">Sempre valendo: SMS só para quem marcou a caixinha · só entre 8h e 21h · quem responde STOP sai na hora · e-mail sempre com link para cancelar.</p>\n      </div>\n    </section>\n\n    <!-- GARÇOM -->\n    <section id=\"v-garcom\" class=\"hide\">\n      <h1>Dar baixa</h1>\n      <p class=\"h1sub\">Aponte a câmera para o QR do cliente (cupom ou oferta de campanha) ou busque pelo nome, telefone ou código.</p>\n      <div class=\"gwrap\">\n        <div>\n          <div class=\"scan hide\" id=\"scan\"><video id=\"video\" playsinline muted></video><div class=\"mira\"></div><div class=\"msg\" id=\"scanmsg\">Procurando QR…</div></div>\n          <div style=\"display:flex;gap:8px;margin-top:10px;flex-wrap:wrap\">\n            <button class=\"btn big\" id=\"abrircam\">Abrir câmera</button>\n            <button class=\"btn ghost big hide\" id=\"fecharcam\">Fechar câmera</button>\n          </div>\n          <form id=\"gform\" style=\"display:flex;gap:8px;margin-top:12px\">\n            <input class=\"inp\" id=\"gq\" placeholder=\"Nome, telefone ou código\" autocomplete=\"off\" autocapitalize=\"characters\">\n            <button class=\"btn\" id=\"gbtn\">Buscar</button>\n          </form>\n        </div>\n        <div><div id=\"gres\"></div></div>\n      </div>\n    </section>\n  </main>\n</div>\n\n<div id=\"veil\" class=\"hide\"></div>\n<aside id=\"drawer\" class=\"hide\"></aside>\n\n<script>\nconst $ = id => document.getElementById(id);\nconst esc = s => String(s == null ? '' : s).replace(/[&<>\"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));\nconst TZ = 'America/New_York';\nlet D = null, filtro = 'todos', busca = '';\n\n// ---------- datas ----------\nconst diaNY = d => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }); // YYYY-MM-DD\nconst fmtData = d => d ? new Date(d).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short' }).replace('.', '') : '';\nconst fmtDataAno = d => d ? new Date(d).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '') : '';\nconst MESES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];\nconst fmtAniv = b => { if (!b) return ''; const [, m, d] = b.split('-'); return `${+d} ${MESES[+m - 1]}`; };\nfunction fmtTel(p) {\n  if (!p) return '';\n  const d = p.replace(/\\D/g, '');\n  if (d.length === 11 && d[0] === '1') return `(${d.slice(1,4)}) ${d.slice(4,7)}-${d.slice(7)}`;\n  if (d.length === 10 && !p.startsWith('+')) return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`;\n  return p.startsWith('+') ? p : '+' + d;\n}\nconst iniciais = n => (n || '?').trim().split(/\\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();\n\n// ---------- regras ----------\nfunction statusCupom(c, agora) {\n  if (c.redeemed_at) return 'usado';\n  const ini = new Date(c.valid_from || c.created_at).getTime(), fim = new Date(c.expires_at).getTime();\n  if (agora < ini) return 'aguardando';\n  if (agora <= fim) return 'ativo';\n  return 'vencido';\n}\nconst NOME_ST = { usado: 'Usado', ativo: 'Ativo', vencido: 'Venceu', aguardando: 'Vale amanhã' };\nfunction proxAniv(b, hojeStr) {\n  if (!b) return null;\n  const [, m, d] = b.split('-').map(Number);\n  const [y] = hojeStr.split('-').map(Number);\n  const h = new Date(hojeStr + 'T12:00:00Z');\n  let a = new Date(Date.UTC(y, m - 1, d, 12));\n  if (a < h) a = new Date(Date.UTC(y + 1, m - 1, d, 12));\n  return Math.round((a - h) / 864e5);\n}\nfunction enriquecer(data) {\n  const agora = Date.now(), hoje = diaNY(agora), mes = hoje.slice(5, 7);\n  const porCodigo = {}; data.clientes.forEach(c => porCodigo[c.code] = c);\n  const vis = {}; (data.visitas || []).forEach(v => { (vis[v.phone] = vis[v.phone] || []).push(v.at); });\n  const indicados = {}; data.clientes.forEach(c => { if (c.ref_by) indicados[c.ref_by] = (indicados[c.ref_by] || 0) + 1; });\n  data.clientes.forEach(c => {\n    c.st = statusCupom(c, agora);\n    c.diasCad = (agora - new Date(c.created_at)) / 864e5;\n    c.anivDias = proxAniv(c.bday, hoje);\n    c.anivMes = c.bday && c.bday.slice(5, 7) === mes;\n    c.indicou = indicados[c.code] || 0;\n    c.indicador = c.ref_by ? porCodigo[c.ref_by] : null;\n    c.venceDias = (new Date(c.expires_at) - agora) / 864e5;\n    c.visitas = (vis[c.phone] || []).length;\n    c.ultimaVisita = (vis[c.phone] || [])[0] || null;\n  });\n  data.hoje = hoje;\n  return data;\n}\n\n// ---------- grupos ----------\nconst GRUPOS = [\n  { id: 'todos', nome: 'Todos', f: () => true },\n  { id: 'novos', nome: 'Novos (30 dias)', f: c => c.diasCad <= 30, desc: 'Cadastraram nos últimos 30 dias. Bom público para \"volte e conheça o resto do cardápio\".' },\n  { id: 'ativo', nome: 'Cupom ativo', f: c => c.st === 'ativo' || c.st === 'aguardando', desc: 'Têm a entrada grátis valendo e ainda não usaram. Um lembrete traz eles de volta.' },\n  { id: 'usado', nome: 'Usaram o cupom', f: c => c.st === 'usado', desc: 'Voltaram ao restaurante para usar a entrada grátis.' },\n  { id: 'vencido', nome: 'Cupom venceu', f: c => c.st === 'vencido', desc: 'Cadastraram e não voltaram. Público do \"sentimos sua falta\".' },\n  { id: 'aniv', nome: 'Aniversário no mês', f: c => c.anivMes, desc: 'Fazem aniversário este mês e ganham sobremesa.' },\n  { id: 'doemail', nome: 'Vieram do e-mail', f: c => String(c.table_no) === '900', desc: 'Clientes do site que aceitaram o convite por e-mail e se cadastraram (agora recebem SMS e ganharam a entrada grátis).' },\n  { id: 'indicaram', nome: 'Trouxeram amigos', f: c => c.indicou > 0, desc: 'Seus divulgadores: indicaram pelo menos um amigo.' },\n  { id: 'sms', nome: 'Aceitam SMS', f: c => !!c.consent, desc: 'Marcaram a caixinha. Podem receber até 3 SMS por mês.' },\n  { id: 'voltaram', nome: 'Voltaram', f: c => c.visitas > 0, desc: 'Visitas registradas pelo garçom (cupom, prêmio ou visita).' },\n  { id: 'frequentes', nome: 'Frequentes (3+)', f: c => c.visitas >= 3, desc: 'Vieram 3 vezes ou mais. Seus melhores clientes.' },\n  { id: 'email', nome: 'Têm e-mail', f: c => !!c.email, desc: 'Podem receber campanhas por e-mail.' },\n];\n\n// ---------- render ----------\nfunction kpi(lab, val, det, cls) {\n  return `<div class=\"card kpi\"><div class=\"lab\">${esc(lab)}</div><div class=\"val\">${esc(val)}</div><div class=\"det ${cls || ''}\">${det}</div></div>`;\n}\nfunction barras(el, itens) {\n  const max = Math.max(1, ...itens.map(i => i[1]));\n  $(el).innerHTML = itens.map(([n, v, cor]) => `<div class=\"bar\"><span>${esc(n)}</span><div class=\"t\"><i style=\"width:${(v / max * 100).toFixed(1)}%;${cor ? 'background:' + cor : ''}\"></i></div><span class=\"v\">${v}</span></div>`).join('');\n}\nfunction linhaCli(c, extra) {\n  return `<div class=\"row\" data-id=\"${c.id}\"><div class=\"av\">${esc(iniciais(c.name))}</div><div class=\"n\"><b>${esc(c.name)}</b><span>${extra}</span></div></div>`;\n}\nfunction lista(el, itens, vazio, fn) {\n  $(el).innerHTML = itens.length ? itens.map(fn).join('') : `<div class=\"empty\">${vazio}</div>`;\n}\n\nfunction renderInicio() {\n  const C = D.clientes, agora = Date.now();\n  const h = new Date().toLocaleString('pt-BR', { timeZone: TZ, hour: 'numeric', hour12: false });\n  document.querySelector('#v-inicio h1').textContent = +h < 12 ? 'Bom dia' : +h < 18 ? 'Boa tarde' : 'Boa noite';\n  $('hoje').textContent = new Date().toLocaleDateString('pt-BR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' });\n\n  const semana = C.filter(c => c.diasCad <= 7).length, antes = C.filter(c => c.diasCad > 7 && c.diasCad <= 14).length;\n  const usados = C.filter(c => c.st === 'usado').length;\n  const elegiveis = C.filter(c => c.st === 'usado' || c.st === 'vencido').length;\n  const taxa = elegiveis ? Math.round(usados / elegiveis * 100) : 0;\n  const ativos = C.filter(c => c.st === 'ativo' || c.st === 'aguardando').length;\n  const anivMes = C.filter(c => c.anivMes).length;\n  const indic = C.filter(c => c.ref_by).length;\n  const dif = semana - antes;\n  $('kpis').innerHTML =\n    kpi('Clientes cadastrados', C.length, `<span class=\"up\">+${semana} esta semana</span> · ${antes} na anterior`) +\n    kpi('Voltaram ao restaurante', C.filter(c => c.visitas > 0).length, `${(D.visitas || []).filter(v => Date.now() - new Date(v.at) < 30 * 864e5).length} visitas em 30 dias · ${usados} usaram o cupom`) +\n    kpi('Cupons valendo agora', ativos, 'Ainda podem voltar para usar') +\n    kpi('Aniversariantes do mês', anivMes, `${indic} ${indic === 1 ? 'cliente veio' : 'clientes vieram'} por indicação`);\n\n  // gráfico 30 dias\n  const dias = [];\n  for (let i = 29; i >= 0; i--) dias.push(diaNY(agora - i * 864e5));\n  const cont = Object.fromEntries(dias.map(d => [d, 0]));\n  C.forEach(c => { const d = diaNY(c.created_at); if (d in cont) cont[d]++; });\n  const vals = dias.map(d => cont[d]), max = Math.max(2, ...vals);\n  const W = 600, H = 170, pb = 22, pt = 8, bw = W / 30;\n  let svg = `<svg viewBox=\"0 0 ${W} ${H}\" preserveAspectRatio=\"none\" role=\"img\" aria-label=\"Cadastros por dia\">`;\n  [0, .5, 1].forEach(f => { const y = pt + (H - pb - pt) * (1 - f); svg += `<line x1=\"0\" x2=\"${W}\" y1=\"${y}\" y2=\"${y}\" stroke=\"#33302a\" stroke-width=\"1\"/>`; });\n  vals.forEach((v, i) => {\n    const bh = (H - pb - pt) * v / max, x = i * bw + 2, y = H - pb - bh;\n    svg += `<rect x=\"${x}\" y=\"${y}\" width=\"${bw - 4}\" height=\"${Math.max(bh, v ? 2 : 0)}\" rx=\"2\" fill=\"${i === 29 ? '#f0c873' : '#d4a24c'}\"><title>${fmtData(dias[i] + 'T12:00:00Z')}: ${v}</title></rect>`;\n  });\n  [0, 14, 29].forEach(i => svg += `<text x=\"${i * bw + bw / 2}\" y=\"${H - 6}\" fill=\"#b9ae9c\" font-size=\"11\" text-anchor=\"${i === 0 ? 'start' : i === 29 ? 'end' : 'middle'}\">${i === 29 ? 'hoje' : fmtData(dias[i] + 'T12:00:00Z')}</text>`);\n  svg += `<text x=\"${W - 2}\" y=\"${pt + 10}\" fill=\"#b9ae9c\" font-size=\"11\" text-anchor=\"end\">${max}</text></svg>`;\n  $('graf').innerHTML = svg;\n\n  const st = s => C.filter(c => c.st === s).length;\n  barras('funil', [['Valendo', st('ativo') + st('aguardando'), '#3fb771'], ['Usados', st('usado'), '#6fa8dc'], ['Venceram', st('vencido'), '#e0705f']]);\n\n  lista('aniv', C.filter(c => c.anivDias != null && c.anivDias <= 14).sort((a, b) => a.anivDias - b.anivDias).slice(0, 6),\n    'Ninguém faz aniversário nos próximos 14 dias.', c => linhaCli(c, `${fmtAniv(c.bday)} · ${c.anivDias === 0 ? 'hoje' : c.anivDias === 1 ? 'amanhã' : 'em ' + c.anivDias + ' dias'}`));\n  lista('vence', C.filter(c => c.st === 'ativo' && c.venceDias <= 3).sort((a, b) => a.venceDias - b.venceDias).slice(0, 6),\n    'Nenhum cupom vence nos próximos 3 dias.', c => linhaCli(c, `${esc(c.code)} · vence ${fmtData(c.expires_at)}`));\n  lista('ultimos', C.slice(0, 6), 'Ainda não há cadastros.', c => linhaCli(c, `${fmtData(c.created_at)} · ${fmtTel(c.phone)}`));\n\n  const L = { pt: 'Português', en: 'Inglês', es: 'Espanhol' };\n  const lc = {}; C.forEach(c => { const k = L[c.lang] || 'Outra'; lc[k] = (lc[k] || 0) + 1; });\n  barras('linguas', Object.entries(lc).sort((a, b) => b[1] - a[1]));\n  barras('canais', [['Aceitam SMS', C.filter(c => c.consent).length], ['Têm e-mail', C.filter(c => c.email).length], ['Aniversário', C.filter(c => c.bday).length]]);\n  const M = D.emails, ok = M.filter(m => m.ok).length;\n  const K = { welcome: 'Boas-vindas', reminder: 'Lembrete', final: 'Último dia', birthday: 'Aniversário', referral: 'Indicação' };\n  const kc = {}; M.filter(m => m.ok).forEach(m => { const k = K[m.kind] || m.kind; kc[k] = (kc[k] || 0) + 1; });\n  const itens = Object.entries(kc).sort((a, b) => b[1] - a[1]);\n  if (M.length - ok) itens.push(['Falharam', M.length - ok, '#e0705f']);\n  if (itens.length) barras('mails', itens); else $('mails').innerHTML = '<div class=\"empty\">Nenhum e-mail enviado ainda.</div>';\n  const S = (D.envios || []).filter(e => e.channel === 'sms' && e.status === 'sent' && agora - new Date(e.sent_at || e.created_at) < 30 * 864e5);\n  const resp = (D.inbox || []).filter(m => m.kind === 'msg' && agora - new Date(m.at) < 30 * 864e5).length;\n  const saiu = (D.inbox || []).filter(m => m.kind === 'stop' && agora - new Date(m.at) < 30 * 864e5).length;\n  if (S.length || resp) barras('smsb', [['Enviados', S.length], ['Entregues', S.filter(e => e.dlv === 'delivered').length, '#3fb771'], ['Não chegaram', S.filter(e => e.dlv === 'undelivered' || e.dlv === 'failed').length, '#e0705f'], ['Respostas', resp, '#6fa8dc'], ['Saíram (STOP)', saiu, '#e0705f']]);\n  else $('smsb').innerHTML = '<div class=\"empty\">Nenhum SMS enviado ainda.</div>';\n  const O = (D.ofertas || []).filter(o => !/^\\[TESTE\\]/.test(o.nome || ''));\n  if (O.length) barras('ofb', [['Enviadas', O.length], ['Vieram', O.filter(o => o.used_at).length, '#3fb771'], ['Valendo agora', O.filter(o => !o.used_at && new Date(o.inicio) <= agora && new Date(o.fim) >= agora).length, '#f0c873']]);\n  else $('ofb').innerHTML = '<div class=\"empty\">Nenhuma campanha com QR ainda. Em Campanhas, marque \"Criar oferta com QR\".</div>';\n  const custo = S.reduce((a, e) => a + (e.media ? PRECO.mms : (e.segs || 1) * PRECO.sms), 0);\n  $('tw').innerHTML = D.saldo ? `<div class=\"kpi\"><div class=\"lab\">Saldo</div><div class=\"val\">$${D.saldo.saldo.toFixed(2)}</div><div class=\"det\">Gasto estimado em 30 dias: ${usd(custo)} · recarga automática no cartão</div></div>` : '<div class=\"empty\">SMS ainda não conectado.</div>';\n}\n\nfunction renderFiltros() {\n  $('filtros').innerHTML = GRUPOS.map(g => `<button class=\"chip ${g.id === filtro ? 'on' : ''}\" data-f=\"${g.id}\">${esc(g.nome)}<em>${D.clientes.filter(g.f).length}</em></button>`).join('');\n}\nfunction renderClientes() {\n  renderFiltros();\n  const g = GRUPOS.find(x => x.id === filtro) || GRUPOS[0];\n  const q = busca.trim().toLowerCase(), qd = q.replace(/\\D/g, '');\n  const rows = D.clientes.filter(g.f).filter(c => !q ||\n    (c.name || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) ||\n    (c.code || '').toLowerCase().includes(q) || (qd.length >= 3 && (c.phone || '').replace(/\\D/g, '').includes(qd)));\n  $('cli-sub').textContent = `${rows.length} de ${D.clientes.length} clientes`;\n  window.__visiveis = rows.map(c => c.id);\n  $('tbody').innerHTML = rows.map(c => `<tr data-id=\"${c.id}\">\n    <td class=\"ck\"><input type=\"checkbox\" data-sel=\"${c.id}\" ${SEL.has(c.id) ? 'checked' : ''}></td><td><b>${esc(c.name)}</b></td><td class=\"mute tel\">${esc(fmtTel(c.phone))}</td>\n    <td class=\"mute hide-m\">${esc(c.email || '—')}</td><td class=\"mute hide-m\">${esc(fmtDataAno(c.created_at))}</td>\n    <td><span class=\"pill ${c.st}\">${NOME_ST[c.st]}</span></td><td class=\"mute hide-m\">${esc(fmtAniv(c.bday) || '—')}</td></tr>`).join('');\n  $('semres').hidden = rows.length > 0;\n  $('sel-todos').checked = rows.length > 0 && rows.every(c => SEL.has(c.id));\n  renderSelbar();\n}\nconst SEL = new Set();\nfunction renderSelbar() {\n  $('selbar').classList.toggle('hide', !SEL.size);\n  $('sel-n').textContent = `${SEL.size} ${SEL.size === 1 ? 'cliente selecionado' : 'clientes selecionados'}`;\n}\nasync function apagarClientes(ids) {\n  const nomes = D.clientes.filter(c => ids.includes(c.id)).map(c => c.name);\n  if (!confirm(`Excluir ${ids.length === 1 ? nomes[0] : ids.length + ' clientes'} de vez?\\n\\nApaga o cadastro, o cupom, as visitas e as ofertas não usadas, e cancela as mensagens que ainda não saíram. Não dá para desfazer.`)) return false;\n  const r = await fetch('/api/cliente/apagar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });\n  if (!r.ok) { alert('Não consegui excluir. Tente de novo.'); return false; }\n  ids.forEach(id => SEL.delete(id)); await carregar(); return true;\n}\nfunction contatosSite() { const em = new Set(D.clientes.map(c => (c.email || '').toLowerCase())); const out = new Set((D.optouts || []).map(o => o.addr)); return (D.contatos || []).filter(c => !em.has(c.email) && !out.has(c.email)); }\nfunction renderGrupos() {\n  const cs = contatosSite();\n  $('gcards').innerHTML = `<div class=\"card grp\"><div class=\"lab\" style=\"color:var(--mute);font-size:13px\">Lista de e-mails importada</div>\n    <div class=\"big\">${cs.length}</div><p>Clientes que vieram de planilha ou do delivery (ex.: site do Sauce). Só e-mail. Convide para o cadastro: lá eles aceitam SMS e ganham a entrada grátis.</p>\n    <div class=\"acts\"><button class=\"btn ghost sm\" id=\"ver-site\">Ver lista</button><button class=\"btn ghost sm\" id=\"imp-abrir2\">Importar</button><button class=\"btn sm\" data-camp=\"site\">Criar campanha</button></div></div>` + GRUPOS.slice(1).map(g => `<div class=\"card grp\"><div class=\"lab\" style=\"color:var(--mute);font-size:13px\">${esc(g.nome)}</div>\n    <div class=\"big\">${D.clientes.filter(g.f).length}</div><p>${esc(g.desc)}</p>\n    <div class=\"acts\"><button class=\"btn ghost sm\" data-ver=\"${g.id}\">Ver clientes</button><button class=\"btn sm\" data-camp=\"${g.id}\">Criar campanha</button></div></div>`).join('');\n}\n// ---------- campanhas ----------\nconst LINGS = [['pt', 'Português'], ['en', 'Inglês'], ['es', 'Espanhol']];\nconst SITE = 'https://sambabrazilmiami.com';\nconst FOTOS = [['picanha', 'Picanha'], ['feijoada', 'Feijoada'], ['moqueca', 'Moqueca'], ['parmegiana', 'Parmegiana'], ['paodequeijo', 'Pão de queijo'], ['pudim', 'Pudim'], ['hero-mesa', 'Mesa']];\nconst fotoUrl = f => !f ? '' : FOTOS.some(x => x[0] === f) ? `${SITE}/img/email/${f}.jpg` : `/pub/img/${f}.jpg`;\nconst PRECO = { sms: 0.0128, mms: 0.031 }; // por parte de SMS / por MMS, com a taxa da operadora (aprox.)\nconst usd = v => '$' + (v < 1 ? v.toFixed(3) : v.toFixed(2)).replace('.', ',');\n// mesmas regras do servidor\nconst GSM = new Set('@£$¥èéùìòÇ\\nØø\\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&\\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà'.split(''));\nconst GSM_EXT = new Set('^{}\\\\[~]|€'.split(''));\nfunction partesSms(t) {\n  const s = [...String(t || '')], gsm = s.every(c => GSM.has(c) || GSM_EXT.has(c));\n  const len = gsm ? s.reduce((a, c) => a + (GSM_EXT.has(c) ? 2 : 1), 0) : s.length;\n  return { gsm, len, partes: !len ? 0 : gsm ? (len <= 160 ? 1 : Math.ceil(len / 153)) : (len <= 70 ? 1 : Math.ceil(len / 67)) };\n}\nfunction semAcento(t) {\n  return [...String(t || '')].map(c => {\n    if (GSM.has(c) || GSM_EXT.has(c)) return c;\n    const tr = { '‘': \"'\", '’': \"'\", '“': '\"', '”': '\"', '–': '-', '—': '-', '…': '...', '•': '-', ' ': ' ', 'ç': 'c', 'º': 'o', 'ª': 'a' }[c]; if (tr) return tr;\n    const d = c.normalize('NFD').replace(/[̀-ͯ]/g, '');\n    return d && [...d].every(x => GSM.has(x)) ? d : c;\n  }).join('');\n}\nconst OF_LINK = 'sambabrazilmiami.com/o/?K7QX2';\nfunction comOferta(t) {\n  t = String(t || ''); if (!t.trim() || t.includes('{oferta}')) return t;\n  const m = t.match(/\\s*(Reply STOP|Responda STOP|Responde STOP)/i);\n  return m ? t.slice(0, m.index) + ' {oferta}' + t.slice(m.index) : t + ' {oferta}';\n}\nconst exemplo = t => t.replace(/\\{nome\\}/g, 'Valentina').replace(/\\{codigo\\}/g, 'SAMBA-K7QX').replace(/\\{link\\}/g, 'https://sambabrazilmiami.com/c/?K7QX').replace(/\\s?\\{oferta\\}/g, ' https://' + OF_LINK).replace(/\\{dias\\}/g, '3');\nconst OFERTAS = [\n  { t: 'Convite clientes do site', g: 'site', canal: 'email', f: 'hero-mesa', a: { en: '{nome}, a free appetizer is waiting for you at Samba Brazil', pt: '', es: '' },\n    m: { en: `Hi {nome}! Thank you for ordering from Samba Brazil. We would love to welcome you at our restaurant at 7438 Collins Ave, Miami Beach.\n\nJoin our VIP list in 20 seconds and get a free appetizer on your next visit, plus a birthday dessert and exclusive offers: sambabrazilmiami.com/menu/?src=email\n\nOi {nome}! Obrigado por pedir no Samba Brazil. Queremos te receber no nosso salão, na 7438 Collins Ave.\n\nEntre na nossa lista VIP em 20 segundos e ganhe uma entrada grátis na sua próxima visita, além de sobremesa no aniversário e ofertas exclusivas: sambabrazilmiami.com/menu/?src=email`, pt: '', es: '' } },\n  { t: 'Sentimos sua falta', g: 'vencido', f: 'picanha', of: ['10% off na conta', '7'], a: { pt: 'Sentimos sua falta, {nome}!', en: 'We miss you, {nome}!', es: '¡Te extrañamos, {nome}!' },\n    m: { pt: 'Samba Brazil: Sentimos sua falta, {nome}! Volte esta semana e ganhe 10% off na conta. Mostre o QR ao garçom: {oferta} Responda STOP para sair.',\n         en: 'Samba Brazil: We miss you, {nome}! Come back this week for 10% off your bill. Show this QR to your server: {oferta} Reply STOP to opt out.',\n         es: 'Samba Brazil: ¡Te extrañamos, {nome}! Vuelve esta semana y obtén 10% de descuento. Muestra el QR a tu mesero: {oferta} Responde STOP para salir.' } },\n  { t: 'Dia fraco', g: 'todos', f: 'pudim', of: ['Sobremesa grátis', 'hoje'], a: { pt: 'Só hoje: sobremesa grátis', en: 'Tonight only: free dessert', es: 'Solo hoy: postre gratis' },\n    m: { pt: 'Samba Brazil: Só hoje, sobremesa grátis com qualquer prato principal! Mostre o QR ao garçom: {oferta} Responda STOP para sair.',\n         en: 'Samba Brazil: Tonight only, free dessert with any main dish! Show this QR to your server: {oferta} Reply STOP to opt out.',\n         es: 'Samba Brazil: ¡Solo hoy, postre gratis con cualquier plato principal! Muestra el QR a tu mesero: {oferta} Responde STOP para salir.' } },\n  { t: 'Feijoada', g: 'todos', f: 'feijoada', a: { pt: 'Tem feijoada neste fim de semana', en: 'Feijoada this weekend', es: 'Feijoada este fin de semana' },\n    m: { pt: 'Samba Brazil: Tem feijoada neste sábado e domingo! Veja o cardápio: sambabrazilmiami.com/menu Responda STOP para sair.',\n         en: 'Samba Brazil: Feijoada is ready this Saturday and Sunday! See the menu: sambabrazilmiami.com/menu Reply STOP to opt out.',\n         es: 'Samba Brazil: ¡Hay feijoada este sábado y domingo! Mira el menú: sambabrazilmiami.com/menu Responde STOP para salir.' } },\n  { t: 'Aniversariantes', g: 'aniv', f: 'pudim', of: ['Sobremesa de aniversário', 'mes'], a: { pt: 'Sua sobremesa de aniversário', en: 'Your birthday dessert', es: 'Tu postre de cumpleaños' },\n    m: { pt: 'Samba Brazil: Feliz mês do seu aniversário, {nome}! Sua sobremesa grátis te espera. Mostre o QR ao garçom: {oferta} Responda STOP para sair.',\n         en: 'Samba Brazil: Happy birthday month, {nome}! Your free dessert is waiting. Show this QR to your server: {oferta} Reply STOP to opt out.',\n         es: 'Samba Brazil: ¡Feliz mes de cumpleaños, {nome}! Tu postre gratis te espera. Muestra el QR a tu mesero: {oferta} Responde STOP para salir.' } },\n  { t: 'Lembrete do cupom', g: 'ativo', cupom: true, f: 'hero-mesa', a: { pt: 'Sua entrada grátis está esperando', en: 'Your free appetizer is waiting', es: 'Tu entrada gratis te espera' },\n    m: { pt: 'Samba Brazil: {nome}, sua entrada grátis ({codigo}) ainda está valendo! Mostre o QR ao garçom: {link} Responda STOP para sair.',\n         en: 'Samba Brazil: {nome}, your free appetizer ({codigo}) is still valid! Show this QR to your server: {link} Reply STOP to opt out.',\n         es: 'Samba Brazil: {nome}, ¡tu entrada gratis ({codigo}) sigue válida! Muestra el QR a tu mesero: {link} Responde STOP para salir.' } },\n  { t: 'Prato novo em 3D', g: 'todos', f: 'moqueca', a: { pt: 'Novidade no cardápio', en: 'New on the menu', es: 'Nuevo en el menú' },\n    m: { pt: 'Samba Brazil: Novidade no cardápio! Veja o prato na sua mesa em 3D: sambabrazilmiami.com/menu Responda STOP para sair.',\n         en: 'Samba Brazil: New on the menu! See the dish on your table in 3D: sambabrazilmiami.com/menu Reply STOP to opt out.',\n         es: 'Samba Brazil: ¡Nuevo en el menú! Mira el plato en tu mesa en 3D: sambabrazilmiami.com/menu Responde STOP para salir.' } },\n];\nconst GRUPOS_CAMP = [['manual', 'Escolher clientes…'], ['site', 'Lista de e-mails importada (só e-mail)'], ['todos', 'Todos'], ['novos', 'Novos (30 dias)'], ['ativo', 'Cupom ativo'], ['usado', 'Usaram o cupom'], ['vencido', 'Cupom venceu'], ['aniv', 'Aniversário no mês']];\nlet fotoSel = '', publicoN = 0;\nfunction campos(el, pref, rows) {\n  $(el).innerHTML = LINGS.map(([l, n]) => `<div><label for=\"${pref}-${l}\">${n}</label>${rows ? `<textarea class=\"inp\" id=\"${pref}-${l}\"></textarea><div class=\"count\" id=\"${pref}-${l}-n\"></div>` : `<input class=\"inp\" id=\"${pref}-${l}\">`}</div>`).join('');\n}\n// seletor de imagem (campanhas e automações usam o mesmo)\nfunction opcoesFoto() { return [['', 'Sem imagem'], ...FOTOS, ...(D.imagens || []).map(x => [x.id, x.nome || 'Minha foto'])]; }\nfunction renderPics() {\n  $('c-pics').innerHTML = opcoesFoto().map(([v, n]) => `<button type=\"button\" class=\"pic ${v === fotoSel ? 'on' : ''}\" data-pic=\"${esc(v)}\" title=\"${esc(n)}\" style=\"${v ? `background-image:url('${fotoUrl(v)}')` : ''}\">${v ? '' : 'Sem imagem'}${v && !FOTOS.some(f => f[0] === v) ? `<span class=\"del\" data-del=\"${esc(v)}\">×</span>` : ''}</button>`).join('')\n    + `<button type=\"button\" class=\"pic\" id=\"c-upbtn\">+ Enviar foto</button>`;\n  const sms = $('c-canal').value === 'sms';\n  $('c-foto-lab').textContent = sms ? 'Imagem (opcional)' : 'Foto do e-mail';\n  $('c-foto-dica').textContent = sms ? (fotoSel ? 'Com imagem vira MMS: chega com a foto, aceita acento e texto longo, ~$0,03 por pessoa.' : 'Sem imagem é SMS simples (mais barato quando cabe em 1 parte).') : '';\n}\nfunction reduzirImagem(file) {\n  return new Promise((ok, erro) => {\n    const img = new Image(), url = URL.createObjectURL(file);\n    img.onload = () => {\n      const max = 1200, k = Math.min(1, max / Math.max(img.width, img.height));\n      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);\n      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);\n      let q = .85, d = cv.toDataURL('image/jpeg', q);\n      while (d.length > 1100000 && q > .4) { q -= .1; d = cv.toDataURL('image/jpeg', q); }\n      URL.revokeObjectURL(url); ok(d);\n    };\n    img.onerror = erro; img.src = url;\n  });\n}\nfunction lerOferta() {\n  if (!$('c-of').checked) return null;\n  return { on: true, label: $('c-of-label').value.trim(), inicio: $('c-of-ini').value ? new Date($('c-of-ini').value).toISOString() : '', fim: $('c-of-fim').value ? new Date($('c-of-fim').value).toISOString() : '' };\n}\nconst dtLocal = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 16); };\nfunction rapido(r) {\n  const h = new Date(), ini = new Date(h), fim = new Date(h);\n  const fimDia = d => { d.setHours(23, 59, 0, 0); return d; };\n  if (r === 'hoje') { fimDia(fim); }\n  else if (r === 'amanha') { ini.setDate(ini.getDate() + 1); ini.setHours(11, 0, 0, 0); fim.setDate(fim.getDate() + 1); fimDia(fim); }\n  else if (r === 'fds') {\n    const d = h.getDay();\n    if (d !== 6 && d !== 0) { ini.setDate(h.getDate() + (6 - d)); ini.setHours(11, 0, 0, 0); }\n    fim.setTime(ini.getTime()); if (ini.getDay() === 6) fim.setDate(ini.getDate() + 1); fimDia(fim);\n  }\n  else if (r === 'mes') { fim.setMonth(fim.getMonth() + 1, 0); fimDia(fim); }\n  else { fim.setDate(fim.getDate() + Number(r)); fimDia(fim); }\n  $('c-of-ini').value = dtLocal(ini); $('c-of-fim').value = dtLocal(fim);\n  atualizarPrevia();\n}\nfunction textoFinal(l) {\n  let t = $('c-txt-' + l).value;\n  if ($('c-of').checked) t = comOferta(t);\n  t = exemplo(t);\n  if ($('c-canal').value === 'sms' && !fotoSel && D.regras && D.regras.sem_acento) t = semAcento(t);\n  return t;\n}\nfunction atualizarPrevia() {\n  const sms = $('c-canal').value === 'sms';\n  let maxPartes = 0;\n  LINGS.forEach(([l]) => {\n    const v = textoFinal(l), n = $('c-txt-' + l + '-n'), pp = partesSms(v);\n    if (sms && !fotoSel) maxPartes = Math.max(maxPartes, pp.partes);\n    n.textContent = !sms ? `${v.length} caracteres` : fotoSel ? `${v.length} caracteres · MMS (com imagem)` : `${pp.len} caracteres · ${pp.partes} parte${pp.partes > 1 ? 's' : ''}${pp.gsm ? '' : ' · tem emoji ou símbolo especial'}`;\n    n.classList.toggle('warn', sms && !fotoSel && pp.partes > 1);\n  });\n  const l = $('t-lang').value, t = textoFinal(l);\n  $('c-prev-card').classList.toggle('hide', !sms);\n  $('c-prev').innerHTML = t.trim() ? `<div class=\"bub\">${fotoSel ? `<img src=\"${esc(fotoUrl(fotoSel))}\" alt=\"\">` : ''}${esc(t)}</div>` : '<div class=\"bub st\">Escreva a mensagem</div>';\n  const por = fotoSel ? PRECO.mms : maxPartes * PRECO.sms;\n  $('c-custo').innerHTML = !sms ? '' : `${fotoSel ? 'MMS com imagem' : `${maxPartes} parte${maxPartes > 1 ? 's' : ''} de SMS`} · ~<b>${usd(por)}</b> por pessoa<br>${publicoN} pessoas · total estimado <b>${usd(por * publicoN)}</b>${!fotoSel && maxPartes > 1 ? '<br><span style=\"color:var(--gold2)\">Dica: encurte o texto ou ponha uma imagem (MMS sai quase o mesmo preço e chega com foto).</span>' : ''}${D.regras && D.regras.sem_acento && !fotoSel ? '<br>Acentos tirados automaticamente (regra em Automações).' : ''}`;\n}\nlet contaT = null;\nasync function contarPublico() {\n  clearTimeout(contaT);\n  contaT = setTimeout(async () => {\n    const canal = $('c-canal').value;\n    $('c-assunto-box').classList.toggle('hide', canal === 'sms'); $('c-cupom-box').classList.toggle('hide', canal === 'sms'); $('t-ver').classList.toggle('hide', canal === 'sms');\n    const tk = 'painel_teste_' + canal; let tv = ''; try { tv = localStorage.getItem(tk) || ''; } catch (e) {}\n    $('t-para').placeholder = canal === 'sms' ? '(305) 555-0123' : 'seu@email.com'; $('t-para').value = tv;\n    $('t-para').inputMode = canal === 'sms' ? 'tel' : 'email';\n    renderPics(); atualizarPrevia();\n    try {\n      const r = await fetch('/api/campanha/contar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ canal, grupo: $('c-grupo').value, ids: [...SEL] }) });\n      const j = await r.json();\n      const ok = j.canais && j.canais[canal];\n      publicoN = j.total;\n      $('c-conta').textContent = `${j.total} ${j.total === 1 ? 'pessoa vai' : 'pessoas vão'} receber` + (canal === 'sms' ? ($('c-grupo').value === 'site' ? ' (clientes do site não aceitaram SMS: use e-mail)' : ` (só quem aceitou SMS; máx. ${(D.regras || {}).sms_mes || 3} por mês)`) : ' (só quem tem e-mail)');\n      $('c-enviar').disabled = !ok || !j.total;\n      $('c-enviar').textContent = !ok ? (canal === 'sms' ? 'Falta conectar o Twilio' : 'Falta a chave do Resend') : $('c-agendar').disabled ? 'Enviar para os clientes' : 'Agendar envio';\n      atualizarPrevia();\n    } catch (e) {}\n  }, 250);\n}\nfunction usarOferta(o) {\n  if (o.canal) $('c-canal').value = o.canal;\n  $('c-titulo').value = o.t; $('c-grupo').value = o.g; fotoSel = $('c-canal').value === 'email' ? (o.f || '') : ''; $('c-cupom').checked = !!o.cupom;\n  LINGS.forEach(([l]) => { $('c-assunto-' + l).value = o.a[l]; $('c-txt-' + l).value = o.m[l]; });\n  $('c-of').checked = !!o.of; $('c-of-det').classList.toggle('hide', !o.of);\n  if (o.of) { $('c-of-label').value = o.of[0]; rapido(o.of[1]); }\n  renderManual(); contarPublico();\n}\nfunction irCampanhaManual() { $('c-grupo').value = 'manual'; mostrar('campanhas'); renderManual(); contarPublico(); }\nfunction podeReceber(c, canal) { return canal === 'sms' ? !!c.consent && !(D.optouts || []).some(o => o.addr === telE164(c.phone)) : !!c.email; }\nfunction renderManual() {\n  const on = $('c-grupo').value === 'manual';\n  $('c-manual').classList.toggle('hide', !on); if (!on) return;\n  const canal = $('c-canal').value, q = $('cm-busca').value.trim().toLowerCase(), qd = q.replace(/\\D/g, '');\n  const rows = D.clientes.filter(c => !q || (c.name || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) || (qd.length >= 3 && (c.phone || '').replace(/\\D/g, '').includes(qd)));\n  window.__manualVis = rows.filter(c => podeReceber(c, canal)).map(c => c.id);\n  $('cm-lista').innerHTML = rows.map(c => { const ok = podeReceber(c, canal);\n    return `<label class=\"mrow ${ok ? '' : 'off'}\"><input type=\"checkbox\" data-msel=\"${c.id}\" ${SEL.has(c.id) ? 'checked' : ''} ${ok ? '' : 'disabled'}><span><b>${esc(c.name)}</b> <span class=\"muted\">${esc(fmtTel(c.phone))}${c.email ? ' · ' + esc(c.email) : ''}</span>${ok ? '' : `<em class=\"muted\"> · ${canal === 'sms' ? 'não aceitou SMS' : 'sem e-mail'}</em>`}</span></label>`; }).join('') || '<div class=\"empty\">Ninguém com essa busca.</div>';\n  const validos = D.clientes.filter(c => SEL.has(c.id) && podeReceber(c, canal)).length;\n  $('cm-n').textContent = `${SEL.size} marcados${validos !== SEL.size ? ` · ${validos} podem receber por ${canal === 'sms' ? 'SMS' : 'e-mail'}` : ''}`;\n}\nfunction corpoCampanha() {\n  const b = { ids: [...SEL], canal: $('c-canal').value, cupom: $('c-cupom').checked, foto: fotoSel, grupo: $('c-grupo').value, titulo: $('c-titulo').value || 'Campanha', txt: {}, assunto: {}, oferta: lerOferta() };\n  LINGS.forEach(([l]) => { b.txt[l] = $('c-txt-' + l).value; b.assunto[l] = $('c-assunto-' + l).value; });\n  if (!$('c-agendar').disabled && $('c-agendar').value) b.agendar = new Date($('c-agendar').value).toISOString();\n  return b;\n}\nfunction validarOferta(b) {\n  if (!b.oferta) return '';\n  if (!b.oferta.label) return 'Escreva o que o cliente ganha na oferta.';\n  if (!b.oferta.inicio || !b.oferta.fim || new Date(b.oferta.fim) <= new Date(b.oferta.inicio)) return 'Confira a validade da oferta (o fim tem que ser depois do início).';\n  if (new Date(b.oferta.fim) < Date.now()) return 'A oferta já terminou: ajuste a data final.';\n  return '';\n}\nconst STC = { enviada: 'usado', enviando: 'aguardando', agendada: 'agendada', cancelada: 'vencido' };\nfunction renderCampanhas() {\n  const cn = D.canais || {}, sd = D.saldo;\n  $('camp-status').innerHTML = `<div class=\"status ${cn.sms ? 'ok' : 'wait'}\"><span class=\"dot\"></span>SMS: ${cn.sms ? 'pronto para enviar' + (sd ? ` · saldo Twilio <b style=\"margin-left:4px\">$${sd.saldo.toFixed(2)}</b>` : '') : 'falta conectar o Twilio'}</div>\n    <div class=\"status ${cn.email ? 'ok' : 'wait'}\"><span class=\"dot\"></span>E-mail: ${cn.email ? 'pronto para enviar' : 'falta adicionar a chave RESEND_API_KEY no Cloudflare'}</div>`;\n  if (!$('c-txt-pt')) {\n    campos('c-assunto', 'c-assunto', false); campos('c-txt', 'c-txt', true);\n    $('c-grupo').innerHTML = GRUPOS_CAMP.map(([v, n]) => `<option value=\"${v}\">${n}</option>`).join('');\n    $('tpls').innerHTML = OFERTAS.map((o, i) => `<button class=\"chip\" data-o=\"${i}\">${esc(o.t)}</button>`).join('');\n    usarOferta(OFERTAS.find(o => o.t === 'Dia fraco'));\n  }\n  renderPics(); renderManual();\n  const H = D.campanhas || [];\n  $('c-hist-vazio').hidden = H.length > 0;\n  $('c-hist').innerHTML = H.map(c => {\n    const qd = c.send_after && c.status === 'agendada' ? ' · ' + new Date(c.send_after).toLocaleString('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';\n    return `<tr style=\"cursor:default\"><td class=\"mute\">${esc(fmtData(c.created_at))}</td><td>${esc(c.title)}${c.oferta_label ? `<br><span class=\"muted\">QR: ${esc(c.oferta_label)} · até ${esc(fmtData(c.oferta_fim))}</span>` : ''}</td><td>${c.channel === 'sms' ? (c.media ? 'MMS' : 'SMS') : 'E-mail'}</td>\n    <td>${c.sent}/${c.total}</td><td>${c.channel === 'sms' ? c.entregues : '—'}</td><td>${c.oferta_label ? `<b style=\"color:var(--green)\">${c.vieram}</b>` : '—'}</td><td class=\"mute hide-m\">${c.failed} / ${c.skipped}</td>\n    <td><span class=\"pill ${STC[c.status] || ''}\">${esc(c.status)}${esc(qd)}</span>${c.status === 'agendada' || c.status === 'enviando' ? ` <button class=\"btn ghost sm\" data-cancel=\"${c.id}\">Cancelar</button>` : ''}</td></tr>`;\n  }).join('');\n}\n\n// ---------- automações ----------\nconst AUTOS = [\n  ['sms_welcome', 'SMS de boas-vindas', 'Logo depois do cadastro, com o código e o link do QR.'],\n  ['sms_reminder', 'Lembrete antes do cupom vencer', 'Para quem ainda não usou a entrada grátis.', 'dias antes de vencer'],\n  ['sms_birthday', 'Feliz aniversário', 'No dia do aniversário, com a sobremesa grátis.'],\n  ['sms_missyou', 'Segunda chance', 'Para quem deixou a entrada grátis vencer sem voltar: manda um QR novo, de uso único.', 'dias depois de vencer'],\n];\nlet autoT = null;\nfunction salvarAutoDepois() {\n  clearTimeout(autoT);\n  autoT = setTimeout(async () => {\n    const body = {};\n    AUTOS.forEach(([k, , , dl]) => {\n      body[k] = { on: $('a-on-' + k).checked, midia: $('a-img-' + k).value, txt: {} };\n      if (dl) body[k].dias = Number($('a-dias-' + k).value);\n      if ($('a-of-' + k)) { body[k].oferta = $('a-of-' + k).value; body[k].validade = Number($('a-val-' + k).value); }\n      LINGS.forEach(([l]) => body[k].txt[l] = $('a-' + k + '-' + l).value);\n    });\n    const r = await fetch('/api/auto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n    if (r.ok) D.auto = (await r.json()).auto;\n    $('auto-salvo').textContent = r.ok ? 'Salvo ✓' : 'Não salvou, tente de novo';\n    setTimeout(() => { $('auto-salvo').textContent = ''; }, 2500);\n  }, 600);\n}\nasync function salvarRegras() {\n  const r = await fetch('/api/regras', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sms_mes: Number($('r-mes').value), sem_acento: $('r-acento').checked }) });\n  if (r.ok) { D.regras = (await r.json()).regras; avisoRegras(); atualizarPrevia(); contarPublico(); $('auto-salvo').textContent = 'Salvo ✓'; setTimeout(() => { $('auto-salvo').textContent = ''; }, 2500); }\n}\nfunction avisoRegras() {\n  const n = Number($('r-mes').value);\n  $('r-aviso').classList.toggle('hide', n <= 3);\n  $('r-aviso').textContent = n > 3 ? `Atenção: a caixinha do cadastro e o registro na Twilio dizem \"até 3 mensagens por mês\". Mandar ${n} quebra essa promessa e aumenta reclamação e bloqueio da operadora. Se quiser mesmo subir, peça ao Claude para atualizar o texto da caixinha e o registro antes.` : '';\n}\nfunction renderAuto() {\n  const A = D.auto || {}, cn = D.canais || {};\n  $('auto-status').innerHTML = `<div class=\"status ${cn.sms ? 'ok' : 'wait'}\"><span class=\"dot\"></span>${cn.sms ? 'SMS ligado: as automações abaixo estão enviando (das 9h às 20h).' : 'SMS ainda não conectado.'} <span id=\"auto-salvo\" style=\"margin-left:auto;color:var(--green)\"></span></div>`;\n  const enviados = k => (D.envios || []).filter(e => e.auto === k && e.status === 'sent').length;\n  const opts = opcoesFoto().map(([v, n]) => `<option value=\"${esc(v)}\">${esc(n)}</option>`).join('');\n  $('autos').innerHTML = AUTOS.map(([k, t, d, dl]) => `<div class=\"card\"><div class=\"arow\">\n      <div class=\"txt\"><h3>${t}</h3><p>${d}${dl ? ` <input class=\"inp\" type=\"number\" min=\"1\" max=\"90\" id=\"a-dias-${k}\" style=\"width:64px;padding:4px 8px;display:inline-block\"> ${dl}` : ''}</p>\n      ${k === 'sms_missyou' ? `<p style=\"margin-top:6px\">QR novo: <input class=\"inp\" id=\"a-of-${k}\" style=\"width:220px;padding:4px 8px;display:inline-block\"> vale <input class=\"inp\" type=\"number\" min=\"1\" max=\"60\" id=\"a-val-${k}\" style=\"width:58px;padding:4px 8px;display:inline-block\"> dias</p>` : ''}\n      <p style=\"margin-top:4px\">${enviados(k)} enviados nos últimos 60 dias${k === 'sms_missyou' ? ` · ${(D.ofertas || []).filter(o => o.used_at && !o.campaign_id && /chance/i.test(o.label)).length} voltaram` : ''}</p></div>\n      <label class=\"sw\" title=\"Ligar/desligar\"><input type=\"checkbox\" id=\"a-on-${k}\"><span></span></label></div>\n      <details class=\"more\"><summary>Editar mensagem e imagem</summary>\n      <div style=\"margin-top:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap\"><label class=\"l\" for=\"a-img-${k}\" style=\"margin:0\">Imagem</label><select class=\"inp\" id=\"a-img-${k}\" style=\"width:auto\">${opts}</select><span class=\"muted\">com imagem vira MMS (~$0,03), sem imagem SMS simples</span></div>\n      <div class=\"langs\">${LINGS.map(([l, n]) => `<div><label for=\"a-${k}-${l}\">${n}</label><textarea class=\"inp\" id=\"a-${k}-${l}\"></textarea></div>`).join('')}</div>\n      <p class=\"muted\" style=\"margin-top:8px\">Use {nome}, {codigo}, {link}${dl === 'dias antes de vencer' ? ' e {dias}' : ''}.</p></details></div>`).join('');\n  AUTOS.forEach(([k, , , dl]) => {\n    const a = A[k] || {};\n    $('a-on-' + k).checked = !!a.on;\n    $('a-img-' + k).value = a.midia || '';\n    if (dl) $('a-dias-' + k).value = a.dias;\n    if ($('a-of-' + k)) { $('a-of-' + k).value = a.oferta || ''; $('a-val-' + k).value = a.validade || 7; }\n    LINGS.forEach(([l]) => $('a-' + k + '-' + l).value = (a.txt || {})[l] || '');\n  });\n  $('autos').oninput = salvarAutoDepois; $('autos').onchange = salvarAutoDepois;\n  const R = D.regras || { sms_mes: 3, sem_acento: true };\n  $('r-mes').value = String(R.sms_mes); $('r-acento').checked = !!R.sem_acento; avisoRegras();\n}\n\n// ---------- mensagens (respostas dos clientes) ----------\nlet convSel = null;\nconst porTel = () => { const m = {}; (D.clientes || []).forEach(c => { m[telE164(c.phone)] = c; }); return m; };\nfunction telE164(p) { const d = String(p || '').replace(/\\D/g, ''); return String(p || '').trim().startsWith('+') ? '+' + d : (d.length === 10 ? '+1' + d : '+' + d); }\nfunction conversas() {\n  const cv = {};\n  (D.inbox || []).forEach(m => { const c = cv[m.de] = cv[m.de] || { de: m.de, msgs: [], nao: 0, ult: '' }; c.msgs.push({ ...m, eu: false }); if (!m.lido) c.nao++; if (m.at > c.ult) c.ult = m.at; });\n  (D.envios || []).filter(e => e.channel === 'sms' && e.status === 'sent').forEach(e => { const k = telE164(e.to_addr); if (cv[k]) cv[k].msgs.push({ at: e.sent_at || e.created_at, body: e.body, media: e.media, eu: true, dlv: e.dlv, auto: e.auto }); });\n  return Object.values(cv).map(c => { c.msgs.sort((a, b) => a.at.localeCompare(b.at)); return c; }).sort((a, b) => b.ult.localeCompare(a.ult));\n}\nfunction renderMsgs() {\n  const C = conversas(), pt = porTel();\n  const nao = C.reduce((a, c) => a + c.nao, 0);\n  $('m-badge').textContent = nao; $('m-badge').classList.toggle('hide', !nao);\n  $('m-lista').innerHTML = C.length ? C.map(c => { const cli = pt[c.de], u = c.msgs.filter(m => !m.eu).slice(-1)[0] || {};\n    return `<div class=\"conv ${c.de === convSel ? 'on' : ''}\" data-conv=\"${esc(c.de)}\"><div class=\"av\">${esc(iniciais(cli ? cli.name : '#'))}</div><div class=\"n\"><b>${esc(cli ? cli.name : fmtTel(c.de))}</b><span>${esc(u.kind === 'stop' ? 'Saiu da lista (STOP)' : u.body || '')}</span></div>${c.nao ? '<span class=\"dotn\"></span>' : ''}</div>`; }).join('')\n    : '<div class=\"empty\" style=\"padding:12px\">Nenhuma resposta ainda. Quando um cliente responder um SMS, aparece aqui.</div>';\n  if (convSel) abrirConversa(convSel, true);\n}\nconst DLV = { delivered: 'entregue', undelivered: 'não entregue', failed: 'falhou', sent: 'enviado', queued: 'enviando' };\nconst AUTO_N = { sms_welcome: 'boas-vindas', sms_reminder: 'lembrete', sms_birthday: 'aniversário', sms_missyou: 'sentimos sua falta', resposta: 'sua resposta' };\nfunction abrirConversa(de, semMarcar) {\n  convSel = de;\n  const c = conversas().find(x => x.de === de); if (!c) return;\n  const cli = porTel()[de];\n  document.querySelectorAll('.conv').forEach(x => x.classList.toggle('on', x.dataset.conv === de));\n  const saiu = (D.optouts || []).some(o => o.addr === de);\n  $('m-thread').innerHTML = `<h2 style=\"margin-bottom:4px\">${esc(cli ? cli.name : fmtTel(de))}</h2><p class=\"muted\" style=\"margin:0 0 10px\">${esc(fmtTel(de))}${cli ? ` · <a href=\"#\" data-id=\"${cli.id}\">ver cliente</a>` : ''}${saiu ? ' · <span style=\"color:var(--red)\">saiu da lista (STOP)</span>' : ''}</p>\n    <div class=\"pmsgs\" id=\"m-msgs\">${c.msgs.map(m => m.kind === 'stop' ? `<div class=\"bub st\">${esc(fmtDataHora(m.at))} · respondeu ${esc(m.body)} e saiu da lista</div>` : m.kind === 'start' ? `<div class=\"bub st\">${esc(fmtDataHora(m.at))} · voltou para a lista (${esc(m.body)})</div>` :\n      `<div class=\"bub ${m.eu ? 'eu' : ''}\">${m.media ? `<img src=\"${esc(m.eu ? fotoUrl(m.media) : m.media)}\" alt=\"\">` : ''}${esc(m.body || '')}<small>${esc(fmtDataHora(m.at))}${m.eu ? ' · ' + esc(AUTO_N[m.auto] || 'campanha') + (m.dlv ? ' · ' + esc(DLV[m.dlv] || m.dlv) : '') : ''}</small></div>`).join('')}</div>\n    ${saiu ? '<p class=\"muted\">Esse cliente pediu para sair. Só volta a receber se mandar START.</p>' : `<div class=\"reply\"><textarea class=\"inp\" id=\"m-txt\" placeholder=\"Escreva a resposta…\"></textarea><button class=\"btn\" id=\"m-env\">Enviar</button></div><div class=\"muted\" id=\"m-res\" style=\"margin-top:6px\"></div>`}`;\n  const box = $('m-msgs'); box.scrollTop = box.scrollHeight;\n  if (!saiu) $('m-env').onclick = async () => {\n    const txt = $('m-txt').value.trim(); if (!txt) return;\n    $('m-env').disabled = true; $('m-res').textContent = 'Enviando…';\n    const r = await fetch('/api/responder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ para: de, txt }) });\n    const j = await r.json().catch(() => ({}));\n    if (r.ok) { $('m-txt').value = ''; $('m-res').textContent = 'Enviado ✓'; await recarregar(); abrirConversa(de); }\n    else { $('m-res').textContent = 'Não enviou: ' + ({ saiu: 'o cliente saiu da lista', sem_conversa: 'só dá para responder quem escreveu', vazio: 'mensagem vazia' }[j.erro] || j.detalhe || j.erro); $('m-env').disabled = false; }\n  };\n  if (!semMarcar && c.nao) { fetch('/api/lidas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ de }) }); (D.inbox || []).forEach(m => { if (m.de === de) m.lido = 1; }); renderMsgs(); }\n}\nconst fmtDataHora = d => d ? new Date(d).toLocaleString('pt-BR', { timeZone: TZ, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace('.', '') : '';\n\n// ---------- garçom ----------\nconst STG = { valid: ['ok', '✅ Cupom válido'], not_yet: ['bad', 'Ainda não vale'], used: ['bad', 'Cupom já usado'], expired: ['bad', 'Cupom vencido'] };\nlet stream = null, lendo = false, ultimoLido = '', jsqrPronto = null;\nconst extrairCodigo = t => {\n  const o = String(t).match(/\\/o\\/\\?([A-Za-z0-9]{5})/); if (o) return o[1].toUpperCase();\n  const m = String(t).toUpperCase().match(/SAMBA-([A-Z0-9]{4})/) || String(t).match(/\\/c\\/\\?([A-Za-z0-9]{4})/); return m ? 'SAMBA-' + m[1].toUpperCase() : null; };\nfunction carregarJsQR() {\n  if (!jsqrPronto) jsqrPronto = new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'; s.onload = ok; s.onerror = erro; document.head.appendChild(s); });\n  return jsqrPronto;\n}\nasync function abrirCamera() {\n  try {\n    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });\n  } catch (e) { gres('bad', '<div class=\"big\">Câmera bloqueada</div><p>Libere a câmera para este site nas configurações do navegador, ou busque pelo nome.</p>'); return; }\n  const v = $('video'); v.srcObject = stream; await v.play();\n  $('scan').classList.remove('hide'); $('abrircam').classList.add('hide'); $('fecharcam').classList.remove('hide');\n  lendo = true; ultimoLido = '';\n  const det = ('BarcodeDetector' in window) ? new BarcodeDetector({ formats: ['qr_code'] }) : null;\n  if (!det) await carregarJsQR();\n  const cv = document.createElement('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true });\n  const passo = async () => {\n    if (!lendo) return;\n    try {\n      let txt = null;\n      if (det) { const r = await det.detect(v); if (r[0]) txt = r[0].rawValue; }\n      else if (v.videoWidth) {\n        const w = 480, h = Math.round(v.videoHeight / v.videoWidth * w); cv.width = w; cv.height = h; ctx.drawImage(v, 0, 0, w, h);\n        const r = window.jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' }); if (r) txt = r.data;\n      }\n      const code = txt && extrairCodigo(txt);\n      if (code && code !== ultimoLido) { ultimoLido = code; if (navigator.vibrate) navigator.vibrate(60); fecharCamera(); $('gq').value = code; buscar(code); return; }\n      if (txt && !code) $('scanmsg').textContent = 'Esse QR não é de um cupom ou oferta do Samba';\n    } catch (e) {}\n    setTimeout(passo, 180);\n  };\n  passo();\n}\nfunction fecharCamera() {\n  lendo = false; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null;\n  $('scan').classList.add('hide'); $('abrircam').classList.remove('hide'); $('fecharcam').classList.add('hide'); $('scanmsg').textContent = 'Procurando QR…';\n}\nfunction gres(cls, html) { $('gres').innerHTML = `<div class=\"res ${cls}\">${html}</div>`; }\nasync function gpost(path, body) {\n  const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n  if (r.status === 401) { location.reload(); throw new Error('login'); }\n  return [r.status, await r.json().catch(() => ({}))];\n}\nconst fmtCurta = s => s ? new Date(s).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit' }) : '';\nconst STO = { valid: ['ok', '✅ Oferta válida agora'], not_yet: ['bad', 'Oferta ainda não começou'], used: ['bad', 'Oferta já usada'], expired: ['bad', 'Oferta vencida'] };\nconst fmtDH = s => s ? new Date(s).toLocaleString('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';\nfunction mostrarOferta(d) {\n  const [cls, tit] = STO[d.status] || ['bad', 'Oferta não existe'];\n  let info = `<p style=\"font-size:18px;color:var(--ink);font-weight:700;margin:6px 0\">${esc(d.label)}</p><p><b style=\"color:var(--ink)\">${esc(String(d.name || '').replace(/^\\[TESTE\\]\\s*/, ''))}</b>${d.phone_end ? ' · final ' + esc(d.phone_end) : ''}${/^\\[TESTE\\]/.test(d.name || '') ? ' · teste' : ''}</p>`;\n  info += `<p>Vale de ${esc(fmtDH(d.inicio))} até ${esc(fmtDH(d.fim))}</p>`;\n  if (d.status === 'used') info += `<p>Usada em ${esc(fmtDH(d.used_at))}</p>`;\n  const acts = d.status === 'valid' ? `<button class=\"btn green big\" data-oferta=\"${esc(d.code)}\">Dar baixa: ${esc(d.label)}</button>` : '';\n  gres(cls, `<div class=\"big\">${tit}</div>${info}<div class=\"acts\">${acts}</div>`);\n}\nfunction mostrarCliente(d) {\n  if (d.tipo === 'oferta') return mostrarOferta(d);\n  let [cls, tit] = STG[d.status] || ['bad', 'Código não existe'];\n  const ofv = (d.ofertas || []).filter(x => x.status === 'valid');\n  if (ofv.length && d.status !== 'valid') { cls = 'ok'; tit = '🎟 Tem oferta de campanha valendo'; }\n  let info = `${ofv.length && d.status !== 'valid' ? `<p>Entrada grátis: ${esc((STG[d.status] || [, ''])[1])}</p>` : ''}<p><b style=\"color:var(--ink)\">${esc(d.name)}</b> · final ${esc(d.phone_end || '')}</p><p>${esc(d.code)}</p>`;\n  if (d.status === 'valid') info += `<p>Vale até ${esc(fmtCurta(d.expires_at))}${d.ref_name ? ' · indicado por ' + esc(d.ref_name) : ''}</p>`;\n  if (d.status === 'not_yet') info += `<p>Cadastrou hoje: o cupom vale a partir de ${esc(fmtCurta(d.valid_from))}. É para a próxima visita.</p>`;\n  if (d.status === 'used') info += `<p>Usado em ${esc(fmtCurta(d.redeemed_at))}</p>`;\n  if (d.status === 'expired') info += `<p>Venceu em ${esc(fmtCurta(d.expires_at))}</p>`;\n  info += `<p>${d.visitas ? d.visitas + (d.visitas === 1 ? ' visita registrada' : ' visitas registradas') + (d.visitou_hoje ? ' · já contou hoje' : '') : 'Nenhuma visita registrada ainda'}</p>`;\n  if (d.carimbos) { const k = ((d.carimbos - 1) % 10) + 1; info += `<p class=\"carimbos\">${Array.from({ length: 10 }, (_, i) => `<span class=\"cb${i < k ? ' on' : ''}\">${i === 4 ? '🥤' : i === 9 ? '🍤' : i < k ? '✓' : i + 1}</span>`).join('')}</p><p>Carimbos: <b style=\"color:var(--ink)\">${k} de 10</b> · bebida no 5º, entrada no 10º</p>`; }\n  const acts = [];\n  if (d.status === 'valid') acts.push(`<button class=\"btn green big\" data-baixa=\"${esc(d.code)}\">Dar baixa na entrada grátis</button>`);\n  (d.rewards || []).forEach(x => acts.push(`<button class=\"btn big\" data-premio=\"${x.id}\">🎁 Usar: ${esc(x.label)}</button>`));\n  (d.ofertas || []).forEach(x => acts.push(x.status === 'valid' ? `<button class=\"btn big\" data-oferta=\"${esc(x.code)}\">🎟 Usar oferta: ${esc(x.label)}</button>` : `<button class=\"btn ghost big\" disabled>🎟 ${esc(x.label)}: vale a partir de ${esc(fmtDH(x.inicio))}</button>`));\n  if (!d.visitou_hoje) acts.push(`<button class=\"btn ghost big\" data-visita=\"${esc(d.code)}\">Só registrar visita</button>`);\n  gres(cls, `<div class=\"big\">${tit}</div>${info}<div class=\"acts\">${acts.join('')}</div>`);\n}\nasync function buscar(q) {\n  q = (q || $('gq').value).trim(); if (!q) return;\n  gres('', '<p>Buscando…</p>');\n  try {\n    const [st, d] = await gpost('/api/g/buscar', { q });\n    if (st === 502 || st === 503) { gres('bad', '<div class=\"big\">Sem conexão com o sistema de cupons</div><p>Tente de novo em instantes.</p>'); return; }\n    const rows = d.rows || [];\n    if (!rows.length) gres('bad', '<div class=\"big\">Ninguém encontrado</div><p>Tente o telefone completo, o sobrenome ou o código.</p>');\n    else if (rows.length === 1) mostrarCliente(rows[0]);\n    else { window.__rows = rows; $('gres').innerHTML = rows.map((r, i) => `<button class=\"pick\" data-pick=\"${i}\">${esc(r.name)} · final ${esc(r.phone_end)}<small>${esc(r.code)} · ${esc(((r.tipo === 'oferta' ? STO : STG)[r.status] || [, r.status])[1])}</small></button>`).join(''); }\n  } catch (e) { if (e.message !== 'login') gres('bad', '<div class=\"big\">Sem conexão</div><p>Tente de novo.</p>'); }\n}\n$('gres').addEventListener('click', async e => {\n  const pick = e.target.closest('[data-pick]'); if (pick) { mostrarCliente(window.__rows[pick.dataset.pick]); return; }\n  const b = e.target.closest('[data-baixa],[data-premio],[data-visita],[data-oferta]'); if (!b) return;\n  b.disabled = true;\n  try {\n    if (b.dataset.oferta) {\n      if (!confirm('Dar baixa nesta oferta agora?')) { b.disabled = false; return; }\n      const [, d] = await gpost('/api/g/oferta', { code: b.dataset.oferta });\n      if (d.ok) gres('done', `<div class=\"big\">🎉 Oferta usada</div><p style=\"font-size:17px;color:var(--ink)\">${esc(d.label)}</p><p>${esc(String(d.nome || '').replace(/^\\[TESTE\\]\\s*/, ''))}</p><p>Agora lance no Clover. Visita registrada.</p>`);\n      else gres('bad', `<div class=\"big\">Não deu para usar</div><p>${esc({ used: 'Já foi usada.', expired: 'A oferta venceu.', not_yet: 'Ainda não começou.', not_found: 'Oferta não existe.' }[d.status] || d.status || 'erro')}</p>`);\n    } else if (b.dataset.baixa) {\n      if (!confirm('Dar baixa na entrada grátis agora?')) { b.disabled = false; return; }\n      const [, d] = await gpost('/api/g/baixa', { code: b.dataset.baixa });\n      if (d.status === 'redeemed') gres('done', `<div class=\"big\">🎉 Baixa feita</div><p>${esc(d.name || '')}</p><p>Agora lance a entrada grátis no Clover.</p>${d.referrer ? `<p>${esc(d.referrer)} ganhou 10% off na próxima visita por ter indicado.</p>` : ''}<p>Visita registrada.</p>`);\n      else gres('bad', `<div class=\"big\">Não deu para dar baixa</div><p>${esc(d.status || 'erro')}</p>`);\n    } else if (b.dataset.premio) {\n      if (!confirm('Usar este prêmio agora?')) { b.disabled = false; return; }\n      const [, d] = await gpost('/api/g/premio', { id: Number(b.dataset.premio) });\n      b.textContent = d.ok ? '✔ Prêmio usado. Lance no Clover.' : 'Já usado ou vencido';\n    } else {\n      const [, d] = await gpost('/api/g/visita', { code: b.dataset.visita });\n      b.textContent = d.nova ? `✔ Visita registrada · ${((d.carimbos - 1) % 10) + 1} de 10 carimbos` + ((d.novos || []).length ? ` · Ganhou: ${d.novos.join(', ')}` : '') : 'Já contou visita hoje';\n    }\n  } catch (err) { b.disabled = false; }\n});\n$('abrircam').onclick = abrirCamera;\n$('fecharcam').onclick = fecharCamera;\n$('gform').onsubmit = e => { e.preventDefault(); buscar(); };\n\nfunction abrirCliente(id) {\n  const c = D.clientes.find(x => x.id == id); if (!c) return;\n  const prem = D.premios.filter(p => p.phone === c.phone);\n  const mails = D.emails.filter(m => c.email && m.to_email === c.email);\n  const amigos = D.clientes.filter(x => x.ref_by === c.code);\n  const tel = telE164(c.phone);\n  const sms = (D.envios || []).filter(e => e.channel === 'sms' && telE164(e.to_addr) === tel).slice(0, 12);\n  const ofs = (D.ofertas || []).filter(o => o.phone === c.phone || telE164(o.phone) === tel);\n  const resp = (D.inbox || []).filter(m => m.de === tel && m.kind === 'msg').length;\n  const saiu = (D.optouts || []).some(o => o.addr === tel);\n  $('drawer').innerHTML = `<button class=\"x\" id=\"fechar\" aria-label=\"Fechar\">×</button>\n    <h3>${esc(c.name)}</h3><div style=\"margin-top:8px\"><span class=\"pill ${c.st}\">Cupom: ${NOME_ST[c.st]}</span></div>\n    <dl class=\"kv\">\n      <dt>Celular</dt><dd><a href=\"tel:${esc(c.phone)}\">${esc(fmtTel(c.phone))}</a></dd>\n      <dt>E-mail</dt><dd>${c.email ? `<a href=\"mailto:${esc(c.email)}\">${esc(c.email)}</a>` : '—'}</dd>\n      <dt>Aniversário</dt><dd>${esc(fmtAniv(c.bday) || '—')}</dd>\n      <dt>Cadastro</dt><dd>${esc(fmtDataAno(c.created_at))}${c.table_no && String(c.table_no) !== '900' ? ' · mesa ' + esc(c.table_no) : ''}</dd>\n      <dt>Língua</dt><dd>${esc({ pt: 'Português', en: 'Inglês', es: 'Espanhol' }[c.lang] || c.lang || '—')}</dd>\n      <dt>Aceita SMS</dt><dd>${c.consent ? 'Sim' : 'Não'}</dd>\n      <dt>Cupom</dt><dd>${esc(c.code)}<br><span style=\"color:var(--mute)\">${c.redeemed_at ? 'Usado em ' + esc(fmtDataAno(c.redeemed_at)) : 'Vale de ' + esc(fmtData(c.valid_from || c.created_at)) + ' até ' + esc(fmtData(c.expires_at))}</span></dd>\n      <dt>Veio por</dt><dd>${c.indicador ? esc(c.indicador.name) + ' (indicação)' : String(c.table_no) === '900' ? 'Convite por e-mail (cliente do site)' : 'QR da mesa'}</dd>\n      <dt>Indicou</dt><dd>${amigos.length ? amigos.map(a => esc(a.name)).join(', ') : 'Ninguém ainda'}</dd>\n      <dt>Prêmios</dt><dd>${prem.length ? prem.map(p => esc(p.label) + (p.used_at ? ' (usado)' : '')).join('<br>') : '—'}</dd>\n      <dt>Visitas</dt><dd>${c.visitas ? c.visitas + (c.visitas === 1 ? ' visita' : ' visitas') + ' · última ' + esc(fmtDataAno(c.ultimaVisita)) : 'Nenhuma registrada'}</dd>\n      <dt>Cupom (link)</dt><dd><a href=\"https://sambabrazilmiami.com/c/?${esc(c.code.replace(/^SAMBA-/, ''))}\" target=\"_blank\" rel=\"noopener\">Ver QR do cliente</a></dd>\n      <dt>E-mails</dt><dd>${mails.length ? mails.map(m => esc(fmtData(m.created_at)) + ' · ' + esc(m.kind) + (m.ok ? '' : ' (falhou)')).join('<br>') : '—'}</dd>\n      <dt>SMS (60 dias)</dt><dd>${sms.length ? sms.map(e => esc(fmtData(e.sent_at || e.created_at)) + ' · ' + esc(AUTO_N[e.auto] || nomeCamp(e.campaign_id)) + (e.dlv ? ' · ' + esc(DLV[e.dlv] || e.dlv) : e.status !== 'sent' ? ' · ' + esc(e.status === 'skipped' ? 'pulado (' + (e.err || '') + ')' : e.status) : '')).join('<br>') : '—'}</dd>\n      <dt>Ofertas QR</dt><dd>${ofs.length ? ofs.map(o => esc(o.label) + ' · ' + (o.used_at ? '<span style=\"color:var(--green)\">usou ' + esc(fmtData(o.used_at)) + '</span>' : 'até ' + esc(fmtData(o.fim)))).join('<br>') : '—'}</dd>\n      <dt>Respostas</dt><dd>${resp ? `${resp} · <a href=\"#\" data-conv-abrir=\"${esc(tel)}\">abrir conversa</a>` : '—'}${saiu ? '<br><span style=\"color:var(--red)\">Saiu da lista de SMS (STOP)</span>' : ''}</dd>\n    </dl>\n    <div style=\"display:flex;gap:8px;flex-wrap:wrap;margin-top:6px\"><button class=\"btn sm\" id=\"d-msg\">Mandar mensagem só para ele(a)</button><button class=\"btn ghost sm danger\" id=\"d-apagar\">Excluir cliente</button></div>`;\n  $('veil').classList.remove('hide'); $('drawer').classList.remove('hide');\n  $('d-apagar').onclick = async () => { if (await apagarClientes([c.id])) fecharCliente(); };\n  $('d-msg').onclick = () => { SEL.clear(); SEL.add(c.id); fecharCliente(); irCampanhaManual(); };\n  $('fechar').onclick = fecharCliente;\n}\nconst nomeCamp = id => { const c = (D.campanhas || []).find(x => x.id === id); return c ? 'campanha \"' + c.title + '\"' : 'campanha'; };\nfunction verSite() {\n  const cs = contatosSite();\n  $('drawer').innerHTML = `<button class=\"x\" id=\"fechar\" aria-label=\"Fechar\">×</button><h3>Lista de e-mails importada</h3><p class=\"muted\" style=\"margin:6px 0 14px\">${cs.length} pessoas · já tiramos quem se cadastrou pelo QR e quem cancelou${(() => { const o = {}; cs.forEach(c => o[c.origem || 'planilha'] = (o[c.origem || 'planilha'] || 0) + 1); return ' · ' + Object.entries(o).map(([k, v]) => esc(k) + ': ' + v).join(', '); })()}</p>\n    <div class=\"list\">${cs.map(c => `<div class=\"row\" style=\"cursor:default\"><div class=\"av\">${esc(iniciais(c.nome))}</div><div class=\"n\"><b>${esc(c.nome)}</b><span>${esc(c.email)} · ${c.pedidos || 0} pedidos · $${Math.round(c.gasto || 0)}${c.ultimo_pedido ? ' · último ' + esc(fmtDataAno(c.ultimo_pedido)) : ''}</span></div></div>`).join('')}</div>`;\n  $('veil').classList.remove('hide'); $('drawer').classList.remove('hide'); $('fechar').onclick = fecharCliente;\n}\n// ---------- importar planilha (CSV ou Excel) ----------\nlet impRows = [];\nconst COLS = { name: /^(nome|name|full ?name|cliente|customer|customer ?name|guest)$/i, first: /^(first ?name|primeiro ?nome|nome ?pr)/i, last: /^(last ?name|sobrenome|surname)/i,\n  email: /e-?mail/i, phone: /(phone|telefone|celular|mobile|cell|whats)/i };\nfunction carregarXlsx() { return window.XLSX ? Promise.resolve() : new Promise((ok, err) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = ok; s.onerror = err; document.head.appendChild(s); }); }\nfunction abrirImport() {\n  $('drawer').innerHTML = `<button class=\"x\" id=\"fechar\" aria-label=\"Fechar\">×</button><h3>Importar lista de e-mails</h3>\n    <p class=\"muted\" style=\"margin:8px 0 14px\">Planilha em Excel ou CSV com nome e e-mail (telefone é opcional). Exporte do seu sistema de delivery, do POS ou de qualquer lista que você já tenha. Esses contatos recebem <b>só e-mail</b>: SMS só depois que a pessoa se cadastra e aceita.</p>\n    <label class=\"l\">De onde vem essa lista</label><input class=\"inp\" id=\"imp-origem\" value=\"planilha\" style=\"margin-bottom:12px\">\n    <input type=\"file\" id=\"imp-file\" accept=\".csv,.xlsx,.xls,text/csv\" class=\"inp\">\n    <div id=\"imp-prev\" style=\"margin-top:14px\"></div>`;\n  $('veil').classList.remove('hide'); $('drawer').classList.remove('hide'); $('fechar').onclick = fecharCliente;\n  $('imp-file').onchange = async () => {\n    const f = $('imp-file').files[0]; if (!f) return;\n    $('imp-prev').innerHTML = '<p class=\"muted\">Lendo…</p>';\n    try {\n      await carregarXlsx();\n      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });\n      const lin = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });\n      let hi = lin.findIndex(r => r.some(c => COLS.email.test(String(c))));\n      if (hi < 0) hi = 0;\n      const head = lin[hi].map(c => String(c).trim()), idx = k => head.findIndex(h => COLS[k].test(h));\n      const ie = idx('email'), iname = idx('name'), ifst = idx('first'), ilst = idx('last'), iph = idx('phone');\n      impRows = lin.slice(hi + 1).map(r => ({ name: iname >= 0 ? r[iname] : [ifst >= 0 ? r[ifst] : '', ilst >= 0 ? r[ilst] : ''].join(' ').trim(), email: ie >= 0 ? String(r[ie]).trim() : (r.find(c => /@/.test(c)) || ''), phone: iph >= 0 ? r[iph] : '' }))\n        .filter(r => /^[^\\s@]+@[^\\s@]+\\.[a-z]{2,}$/i.test(r.email));\n      const ja = new Set(D.clientes.map(c => (c.email || '').toLowerCase())), jaImp = new Set((D.contatos || []).map(c => c.email));\n      const novos = impRows.filter(r => !ja.has(r.email.toLowerCase()) && !jaImp.has(r.email.toLowerCase())).length;\n      $('imp-prev').innerHTML = `<p><b>${impRows.length}</b> e-mails válidos de ${lin.length - hi - 1} linhas · <b>${novos}</b> novos (o resto já está no painel)</p>\n        <p class=\"muted\">Colunas encontradas: e-mail ${ie >= 0 ? '✓' : '(achei pelo @)'} · nome ${iname >= 0 || ifst >= 0 ? '✓' : '—'} · telefone ${iph >= 0 ? '✓' : '—'}</p>\n        <div class=\"list\" style=\"margin:8px 0 12px\">${impRows.slice(0, 5).map(r => `<div class=\"row\" style=\"cursor:default\"><div class=\"n\"><b>${esc(r.name || '(sem nome)')}</b><span>${esc(r.email)}</span></div></div>`).join('')}</div>\n        <button class=\"btn\" id=\"imp-ok\" ${impRows.length ? '' : 'disabled'}>Importar ${impRows.length} contatos</button> <span class=\"muted\" id=\"imp-res\"></span>`;\n      $('imp-ok').onclick = async () => {\n        $('imp-ok').disabled = true; $('imp-res').textContent = 'Importando…';\n        const r = await fetch('/api/contatos/importar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origem: $('imp-origem').value.trim() || 'planilha', rows: impRows }) });\n        const j = await r.json().catch(() => ({}));\n        if (r.ok) { $('imp-res').textContent = `Pronto: ${j.validos} contatos na lista.`; await carregar(); renderGrupos(); }\n        else { $('imp-res').textContent = 'Não importou. Tente de novo.'; $('imp-ok').disabled = false; }\n      };\n    } catch (e) { $('imp-prev').innerHTML = '<p style=\"color:var(--red)\">Não consegui ler esse arquivo. Salve como Excel (.xlsx) ou CSV e tente de novo.</p>'; }\n  };\n}\nfunction fecharCliente() { $('veil').classList.add('hide'); $('drawer').classList.add('hide'); }\n\nfunction mostrar(v) {\n  if (ROLE === 'g') v = 'garcom';\n  if (ROLE === 'c') v = 'escala';\n  if (v === 'escala') carregarEscala();\n  if (v === 'acessos') carregarAcessos();\n  if (v !== 'garcom' && lendo) fecharCamera();\n  document.querySelectorAll('main > section').forEach(s => s.classList.toggle('hide', s.id !== 'v-' + v));\n  document.querySelectorAll('.tab[data-v]').forEach(t => t.classList.toggle('on', t.dataset.v === v));\n  window.scrollTo(0, 0);\n  try { sessionStorage.setItem('painel_v', v); } catch (e) {}\n}\n\n// ---------- dados ----------\nlet ROLE = null, EU = '';\nasync function carregar() {\n  const q = await fetch('/api/quem', { credentials: 'same-origin' });\n  if (q.status === 401) { $('app').classList.add('hide'); $('login').classList.remove('hide'); $('senha').focus(); return; }\n  const qj = await q.json(); ROLE = qj.role; EU = qj.nome || '';\n  document.body.classList.toggle('garcom', ROLE === 'g');\n  document.body.classList.toggle('cozinha', ROLE === 'c');\n  document.querySelectorAll('.dono-only').forEach(x => x.classList.toggle('hide', ROLE !== 'd'));\n  $('esc-compras').classList.toggle('hide', ROLE !== 'c');\n  $('login').classList.add('hide'); $('app').classList.remove('hide');\n  if (ROLE === 'g') { mostrar('garcom'); return; }\n  if (ROLE === 'c') { mostrar('escala'); return; }\n  const r = await fetch('/api/dados', { credentials: 'same-origin' });\n  const j = await r.json();\n  j.clientes.sort((a, b) => b.created_at.localeCompare(a.created_at));\n  D = enriquecer(j);\n  renderAtalhos(); renderInicio(); renderClientes(); renderGrupos(); renderCampanhas(); renderAuto(); renderMsgs(); carregarCompras();\n}\nconst recarregar = carregar;\nlet CP = [];\nasync function carregarCompras() {\n  try { const r = await fetch('/api/compras/lista'); if (!r.ok) return; CP = (await r.json()).listas || []; } catch (e) { return; }\n  const novas = CP.filter(x => x.status === 'nova').length;\n  $('cp-badge').textContent = novas; $('cp-badge').classList.toggle('hide', !novas);\n  $('cp-link').textContent = location.origin.replace('https://', '') + '/compras';\n  $('cp-listas').innerHTML = CP.length ? CP.map((l, i) => {\n    const sec = {}; l.itens.forEach(x => (sec[x.secaoNome] = sec[x.secaoNome] || []).push(x));\n    return `<details class=\"lista\" ${i === 0 ? 'open' : ''}><summary><b>${esc(fmtDataHora(l.created_at))}</b><span class=\"muted\">${esc(l.quem || 'equipe')} · ${l.n} itens</span><span class=\"pill ${l.status === 'comprada' ? 'usado' : 'aguardando'}\" style=\"margin-left:auto\">${l.status === 'comprada' ? 'comprada' : l.status === 'carrinho' ? 'no carrinho · falta finalizar' : 'nova'}</span></summary>\n      <div class=\"corpo\">${Object.entries(sec).map(([n, its]) => `<div class=\"cpsec\"><h4>${esc(n)}</h4>${its.map(x => `<div class=\"cpit\"><b>${x.qtd}</b><span>${esc(x.nome)}${x.extra ? ' <em class=\"muted\">(adicionado)</em>' : ''}</span>${x.cod ? `<span class=\"c\">cód. ${esc(x.cod)}</span>` : ''}</div>`).join('')}</div>`).join('')}\n      ${l.obs ? `<p style=\"margin-top:12px\"><b>Observações:</b> ${esc(l.obs)}</p>` : ''}\n      <div style=\"display:flex;gap:8px;flex-wrap:wrap;margin-top:12px\"><button class=\"btn sm\" data-cptxt=\"${l.id}\">Copiar como texto</button><button class=\"btn ghost sm\" data-cpst=\"${l.id}\" data-st=\"${l.status === 'comprada' ? 'nova' : 'comprada'}\">${l.status === 'comprada' ? 'Voltar para nova' : 'Marcar como comprada'}</button></div></div></details>`;\n  }).join('') : '<div class=\"card\"><div class=\"empty\">Nenhuma lista ainda. Mande o link acima para quem faz a lista.</div></div>';\n  if (D) renderAtalhos();\n}\nfunction textoLista(l) {\n  const sec = {}; l.itens.forEach(x => (sec[x.secaoNome] = sec[x.secaoNome] || []).push(x));\n  return `Lista de compras Samba Brazil · ${fmtDataHora(l.created_at)} · ${l.quem || ''}\\n` + Object.entries(sec).map(([n, its]) => `\\n*${n}*\\n` + its.map(x => `${x.qtd}x ${x.nome}${x.cod ? ' (cód. ' + x.cod + ')' : ''}`).join('\\n')).join('\\n') + (l.obs ? `\\n\\nObs.: ${l.obs}` : '');\n}\n\n\n// ---------- atalhos (tela inicial) ----------\nconst IC = {\n  clientes: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5\"/></svg>',\n  campanhas: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1z\"/><path d=\"M17 8.5a5 5 0 0 1 0 7\"/></svg>',\n  msgs: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 5h16v11H9l-5 4z\"/></svg>',\n  grupos: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><rect x=\"3\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"2\"/><rect x=\"13.5\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"2\"/></svg>',\n  auto: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3\"/></svg>',\n  compras: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M3 4h2l2.4 11h11.2L21 7H6.2\"/><circle cx=\"9\" cy=\"19.5\" r=\"1.5\"/><circle cx=\"17.5\" cy=\"19.5\" r=\"1.5\"/></svg>',\n  escala: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/></svg>',\n  garcom: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><path d=\"M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3\"/><path d=\"M7 12h10\"/></svg>',\n  acessos: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l9-9M17 6l3 3\"/></svg>',\n};\nfunction renderAtalhos() {\n  const novas = (CP || []).filter(x => x.status === 'nova').length, naoLidas = (D.inbox || []).filter(x => !x.lido).length;\n  const grupos = [\n    ['Clientes e marketing', [['clientes', 'Clientes', `${D.clientes.length} cadastrados`], ['campanhas', 'Campanhas', 'SMS e e-mail'], ['msgs', 'Mensagens', naoLidas ? `${naoLidas} sem ler` : 'respostas dos clientes'], ['grupos', 'Grupos', 'quem recebe o quê'], ['auto', 'Automações', 'mensagens automáticas']]],\n    ['Operação', [['compras', 'Compras', novas ? `${novas} lista(s) nova(s)` : 'listas da semana'], ['escala', 'Escala da cozinha', 'horários da semana'], ['garcom', 'Dar baixa', 'escanear cupons e QR'], ['acessos', 'Acessos', 'logins e PINs da equipe']]],\n  ];\n  $('atalhos').innerHTML = grupos.map(([g, its]) => `<div class=\"atgrupo\">${g}</div><div class=\"atalhos\">${its.map(([v, t, s]) => `<button class=\"atalho\" data-ir=\"${v}\" type=\"button\">${IC[v]}<b>${t}</b><span>${esc(s)}</span></button>`).join('')}</div>`).join('');\n}\n\n// ---------- escala ----------\nconst DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];\nconst TURNOS = [['', 'Folga'], ['11:00-22:00', '11h–22h'], ['12:00-22:00', '12h–22h'], ['17:00-22:00', '17h–22h'], ['17:00-22:00-p', '🍕 17h–22h'], ['11:00-17:00', '11h–17h'], ['16:00-22:00', '16h–22h']];\nlet ESC = null, ESC_SEM = null, ESC_SUJO = false;\nconst hT = t => !t ? 0 : ((+t.fim.slice(0, 2) * 60 + +t.fim.slice(3)) - (+t.ini.slice(0, 2) * 60 + +t.ini.slice(3))) / 60;\nconst hC = h => h.endsWith(':00') ? (+h.slice(0, 2)) + 'h' : h.replace(':', 'h');\nconst tTxt = t => !t ? 'Folga' : `${t.pizza ? '🍕 ' : ''}${hC(t.ini)}–${hC(t.fim)}`;\nconst tKey = t => !t ? '' : `${t.ini}-${t.fim}${t.pizza ? '-p' : ''}`;\nconst kT = k => { if (!k) return null; const [ini, fim, pz] = k.split('-'); return { ini, fim, ...(pz ? { pizza: true } : {}) }; };\nfunction addDias(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }\nconst fmtD = iso => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;\nasync function carregarEscala(sem) {\n  if (ESC_SUJO && !confirm('Você mudou a escala e não salvou. Sair mesmo assim?')) return;\n  ESC_SUJO = false;\n  const r = await fetch('/api/escala' + (sem || ESC_SEM ? '?semana=' + (sem || ESC_SEM) : ''));\n  if (!r.ok) return;\n  ESC = await r.json(); ESC_SEM = ESC.semana; renderEscala();\n}\nfunction renderEscala() {\n  const g = ESC.grade, nomes = Object.keys(g), dono = ROLE === 'd';\n  const hojeIso = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();\n  $('esc-titulo').textContent = `Semana de ${fmtD(ESC.semana)} a ${fmtD(addDias(ESC.semana, 6))}`;\n  $('esc-edit').classList.toggle('hide', !ESC.editado);\n  $('esc-reset').classList.toggle('hide', !ESC.editado);\n  $('esc-salvar').disabled = !ESC_SUJO;\n  $('esc-sub').textContent = dono ? 'Gira sozinha toda semana. Você pode mudar qualquer dia e salvar.' : 'Seus horários da semana. Dúvida ou troca? Fale com o Renan.';\n  const eu = nomes.find(n => EU && (n.toLowerCase() === EU.toLowerCase() || n.toLowerCase() === EU.toLowerCase().split(' ')[0]));\n  if (eu) {\n    const tot = g[eu].reduce((a, t) => a + hT(t), 0);\n    $('esc-minha').innerHTML = `<h2>Sua semana, ${esc(eu)} · ${tot}h</h2><div class=\"minha\">${g[eu].map((t, i) => `<div class=\"${t ? '' : 'f'} ${addDias(ESC.semana, i) === hojeIso ? 'hoje' : ''}\"><b>${DIAS[i]} ${fmtD(addDias(ESC.semana, i))}</b>${tTxt(t)}</div>`).join('')}</div>`;\n    $('esc-minha').classList.remove('hide');\n  } else $('esc-minha').classList.add('hide');\n  const cel = (n, i, t) => dono\n    ? `<select data-n=\"${esc(n)}\" data-d=\"${i}\">${(TURNOS.some(([k]) => k === tKey(t)) ? TURNOS : TURNOS.concat([[tKey(t), tTxt(t)]])).map(([k, l]) => `<option value=\"${k}\" ${k === tKey(t) ? 'selected' : ''}>${l}</option>`).join('')}</select>`\n    : `<span class=\"${!t ? 'folga' : t.pizza ? 'pz' : ''}\">${tTxt(t)}</span>`;\n  const noite = DIAS.map((_, i) => nomes.filter(n => { const t = g[n][i]; return t && t.fim >= '22:00'; }).length);\n  const almoco = DIAS.map((_, i) => nomes.filter(n => { const t = g[n][i]; return t && t.ini <= '12:00'; }).length);\n  $('esc-tab').innerHTML = `<table class=\"esc\"><thead><tr><th></th>${DIAS.map((d, i) => `<th>${d}<br><span class=\"muted\">${fmtD(addDias(ESC.semana, i))}</span></th>`).join('')}<th>Horas</th></tr></thead>\n    <tbody>${nomes.map(n => `<tr class=\"${n === eu ? 'eu' : ''}\"><td><b>${esc(n)}</b></td>${g[n].map((t, i) => `<td>${cel(n, i, t)}</td>`).join('')}<td><b>${g[n].reduce((a, t) => a + hT(t), 0)}h</b></td></tr>`).join('')}</tbody>\n    <tfoot><tr><td>Almoço</td>${almoco.map(x => `<td>${x}</td>`).join('')}<td></td></tr><tr><td>Noite</td>${noite.map(x => `<td style=\"${x < 2 ? 'color:var(--red);font-weight:600' : ''}\">${x}</td>`).join('')}<td></td></tr></tfoot></table>`;\n  if (dono && ESC.cfg) {\n    ESC.cfg.equipe.forEach((n, i) => { if ($('esc-n' + i) && document.activeElement !== $('esc-n' + i)) $('esc-n' + i).value = n; });\n    $('esc-sms').checked = !!ESC.cfg.sms;\n    const com = (ESC.equipeAcessos || []).filter(x => x.sms).map(x => x.nome);\n    $('esc-smsinfo').textContent = com.length ? `Recebem por SMS: ${com.join(', ')}.` : 'Para receber por SMS, cadastre o celular de cada um em Acessos (função Cozinha, mesmo nome da escala).';\n  }\n}\nfunction textoEscala() {\n  const g = ESC.grade;\n  return `Escala da cozinha · semana ${fmtD(ESC.semana)} a ${fmtD(addDias(ESC.semana, 6))}\\n` + Object.keys(g).map(n => `\\n*${n}* (${g[n].reduce((a, t) => a + hT(t), 0)}h)\\n` + g[n].map((t, i) => `${DIAS[i]}: ${tTxt(t)}`).join('\\n')).join('\\n');\n}\n\n// ---------- acessos ----------\nlet AC = [];\nasync function carregarAcessos() {\n  const r = await fetch('/api/acessos'); if (!r.ok) return;\n  AC = (await r.json()).acessos || [];\n  $('ac-lista').innerHTML = AC.length ? AC.map(a => `<tr><td><b>${esc(a.nome)}</b></td><td>${a.funcao === 'cozinha' ? 'Cozinha' : 'Frente'}</td><td class=\"hide-m tel\">${esc(a.tel || '—')}</td><td class=\"hide-m\">${a.ultimo ? esc(fmtDataHora(a.ultimo)) : 'nunca entrou'}</td>\n    <td><span class=\"pill ${a.ativo ? 'usado' : 'aguardando'}\">${a.ativo ? 'ativo' : 'desativado'}</span></td>\n    <td style=\"white-space:nowrap\"><button class=\"btn ghost sm\" data-acedit=\"${a.id}\" type=\"button\">Editar</button> <button class=\"btn ghost sm\" data-actog=\"${a.id}\" type=\"button\">${a.ativo ? 'Desativar' : 'Ativar'}</button></td></tr>`).join('')\n    : '<tr><td colspan=\"6\"><div class=\"empty\">Nenhum login ainda. Crie o primeiro acima.</div></td></tr>';\n}\nfunction limparAc() { $('ac-id').value = ''; $('ac-nome').value = ''; $('ac-pin').value = ''; $('ac-tel').value = ''; $('ac-funcao').value = 'cozinha'; $('ac-tit').textContent = 'Criar login'; $('ac-salvar').textContent = 'Criar login'; $('ac-pin').placeholder = ''; $('ac-cancelar').classList.add('hide'); $('ac-err').textContent = ''; }\nasync function salvarAc(dados) {\n  const r = await fetch('/api/acessos/salvar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });\n  const j = await r.json().catch(() => ({}));\n  if (!r.ok) { $('ac-err').textContent = j.erro || 'Não salvou.'; return false; }\n  return true;\n}\n$('ac-form').onsubmit = async e => {\n  e.preventDefault(); $('ac-err').textContent = '';\n  const id = Number($('ac-id').value) || 0, a = AC.find(x => x.id === id);\n  if (await salvarAc({ id, nome: $('ac-nome').value, funcao: $('ac-funcao').value, pin: $('ac-pin').value, tel: $('ac-tel').value, ativo: a ? !!a.ativo : true })) {\n    const pin = $('ac-pin').value, nome = $('ac-nome').value; limparAc(); await carregarAcessos();\n    if (pin) $('ac-err').innerHTML = `<span style=\"color:var(--green)\">Pronto. ${esc(nome)} entra em sambabrazilmiami.com/admin com o PIN ${esc(pin)}.</span>`;\n  }\n};\n$('ac-cancelar').onclick = limparAc;\n$('ac-lista').onclick = async e => {\n  const ed = e.target.closest('[data-acedit]'), tg = e.target.closest('[data-actog]');\n  if (ed) { const a = AC.find(x => x.id === +ed.dataset.acedit); $('ac-id').value = a.id; $('ac-nome').value = a.nome; $('ac-funcao').value = a.funcao; $('ac-tel').value = a.tel || ''; $('ac-pin').value = ''; $('ac-pin').placeholder = 'deixe vazio para manter'; $('ac-tit').textContent = 'Editar ' + a.nome; $('ac-salvar').textContent = 'Salvar'; $('ac-cancelar').classList.remove('hide'); window.scrollTo(0, 0); }\n  if (tg) { const a = AC.find(x => x.id === +tg.dataset.actog); if (a.ativo && !confirm(`Desativar ${a.nome}? Ele sai do painel na hora.`)) return; if (await salvarAc({ id: a.id, nome: a.nome, funcao: a.funcao, tel: a.tel || '', ativo: !a.ativo })) carregarAcessos(); }\n};\n$('atalhos').onclick = e => { const b = e.target.closest('[data-ir]'); if (b) mostrar(b.dataset.ir); };\n$('esc-ant').onclick = () => carregarEscala(addDias(ESC_SEM, -7));\n$('esc-prox').onclick = () => carregarEscala(addDias(ESC_SEM, 7));\n$('esc-tab').onchange = e => { const s = e.target.closest('select[data-n]'); if (!s) return; ESC.grade[s.dataset.n][+s.dataset.d] = kT(s.value); ESC_SUJO = true; renderEscala(); };\n$('esc-salvar').onclick = async () => {\n  const r = await fetch('/api/escala/salvar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ semana: ESC_SEM, grade: ESC.grade }) });\n  if (r.ok) { ESC_SUJO = false; carregarEscala(ESC_SEM); } else alert('Não salvou. Tente de novo.');\n};\n$('esc-reset').onclick = async () => { if (!confirm('Apagar as mudanças desta semana e voltar ao rodízio automático?')) return; await fetch('/api/escala/resetar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ semana: ESC_SEM }) }); ESC_SUJO = false; carregarEscala(ESC_SEM); };\n$('esc-txt').onclick = async () => { try { await navigator.clipboard.writeText(textoEscala()); $('esc-txt').textContent = 'Copiado'; setTimeout(() => $('esc-txt').textContent = 'Copiar escala como texto', 1500); } catch (e) { prompt('Copie:', textoEscala()); } };\n$('esc-eq').onclick = async () => {\n  const r = await fetch('/api/escala/cfg', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ equipe: [0, 1, 2].map(i => $('esc-n' + i).value) }) });\n  const j = await r.json().catch(() => ({})); if (!r.ok) return alert(j.erro || 'Não salvou.'); ESC_SUJO = false; carregarEscala(ESC_SEM);\n};\n$('esc-sms').onchange = async () => { await fetch('/api/escala/cfg', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sms: $('esc-sms').checked }) }); };\n\n// ---------- eventos ----------\n$('lform').onsubmit = async e => {\n  e.preventDefault(); $('lerr').textContent = ''; $('lbtn').disabled = true;\n  try {\n    const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ senha: $('senha').value }) });\n    const j = await r.json().catch(() => ({}));\n    if (r.ok) { $('senha').value = ''; await carregar(); }\n    else $('lerr').textContent = j.erro === 'espere' ? 'Muitas tentativas. Espere 10 minutos.' : j.erro === 'sem_senha' ? 'Senha do painel ainda não configurada.' : 'Senha errada.';\n  } catch (err) { $('lerr').textContent = 'Sem conexão. Tente de novo.'; }\n  $('lbtn').disabled = false;\n};\ndocument.querySelectorAll('.tab[data-v]').forEach(t => t.onclick = () => mostrar(t.dataset.v));\n$('sair').onclick = async () => { await fetch('/api/sair', { method: 'POST' }); location.reload(); };\n$('busca').oninput = e => { busca = e.target.value; renderClientes(); };\n$('filtros').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; renderClientes(); } };\n$('tpls').onclick = e => { const b = e.target.closest('[data-o]'); if (b) usarOferta(OFERTAS[b.dataset.o]); };\n['c-canal', 'c-grupo'].forEach(id => $(id).addEventListener('change', contarPublico));\n['c-txt', 'c-of-box'].forEach(id => $(id).addEventListener('input', atualizarPrevia));\n$('t-lang').addEventListener('change', atualizarPrevia);\n$('c-of').onchange = () => { $('c-of-det').classList.toggle('hide', !$('c-of').checked); if ($('c-of').checked && !$('c-of-fim').value) rapido('hoje'); atualizarPrevia(); };\n$('c-of-rap').onclick = e => { const b = e.target.closest('[data-r]'); if (b) rapido(b.dataset.r); };\ndocument.querySelectorAll('input[name=c-quando]').forEach(r => r.onchange = () => {\n  const ag = document.querySelector('input[name=c-quando]:checked').value === 'agendar';\n  $('c-agendar').disabled = !ag; if (ag && !$('c-agendar').value) { const d = new Date(); d.setHours(d.getHours() + 1, 0, 0, 0); $('c-agendar').value = dtLocal(d); }\n  contarPublico();\n});\n$('c-pics').onclick = async e => {\n  const del = e.target.closest('[data-del]');\n  if (del) {\n    e.stopPropagation(); if (!confirm('Apagar esta foto do painel?')) return;\n    await fetch('/api/img/apagar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: del.dataset.del }) });\n    D.imagens = (D.imagens || []).filter(x => x.id !== del.dataset.del); if (fotoSel === del.dataset.del) fotoSel = ''; renderPics(); atualizarPrevia(); return;\n  }\n  if (e.target.closest('#c-upbtn')) { $('c-up').click(); return; }\n  const b = e.target.closest('[data-pic]'); if (b) { fotoSel = b.dataset.pic; renderPics(); atualizarPrevia(); }\n};\n$('c-up').onchange = async () => {\n  const f = $('c-up').files[0]; if (!f) return;\n  $('c-foto-dica').textContent = 'Enviando foto…';\n  try {\n    const data = await reduzirImagem(f);\n    const r = await fetch('/api/img', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data, nome: f.name.replace(/\\.[^.]+$/, '').slice(0, 40) }) });\n    const j = await r.json();\n    if (!r.ok) throw new Error(j.erro);\n    D.imagens = [{ id: j.id, nome: f.name.replace(/\\.[^.]+$/, '').slice(0, 40) }, ...(D.imagens || [])]; fotoSel = j.id; renderPics(); atualizarPrevia();\n  } catch (err) { $('c-foto-dica').textContent = 'Não consegui enviar essa foto (' + (err.message === 'grande' ? 'muito grande' : 'formato') + '). Tente uma JPG ou PNG.'; }\n  $('c-up').value = '';\n};\n$('t-ver').onclick = async () => {\n  const w = window.open('', '_blank');\n  const body = { ...corpoCampanha(), lang: $('t-lang').value };\n  const r = await fetch('/api/campanha/previa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n  const html = await r.text();\n  if (w) { w.document.open(); w.document.write(html); w.document.close(); }\n};\n$('t-btn').onclick = async () => {\n  const canal = $('c-canal').value, para = $('t-para').value.trim();\n  if (!para) { $('t-res').textContent = canal === 'sms' ? 'Digite seu celular.' : 'Digite seu e-mail.'; return; }\n  const body = { ...corpoCampanha(), para, lang: $('t-lang').value };\n  const ev = validarOferta(body); if (ev) { $('t-res').textContent = ev; return; }\n  try { localStorage.setItem('painel_teste_' + canal, para); } catch (e) {}\n  $('t-btn').disabled = true; $('t-res').textContent = 'Enviando teste…';\n  const r = await fetch('/api/campanha/teste', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n  const j = await r.json().catch(() => ({}));\n  const E = { sem_resend: 'Falta a chave do Resend.', sem_twilio: 'Falta conectar o Twilio.', email: 'E-mail inválido.', telefone: 'Celular inválido.', vazio: 'A mensagem está vazia.', oferta: 'Confira a oferta (nome e validade).' };\n  $('t-res').textContent = r.ok ? `Teste enviado para ${para}. Confira ${canal === 'sms' ? 'o celular' : 'a caixa de entrada (e o spam)'}.${j.oferta ? ` O QR de teste (${j.oferta}) funciona de verdade em Dar baixa.` : ''}` : (E[j.erro] || 'Não enviou: ' + (j.detalhe || j.erro || r.status));\n  $('t-btn').disabled = false;\n};\n$('c-enviar').onclick = async () => {\n  const body = corpoCampanha(), canal = body.canal;\n  const ev = validarOferta(body); if (ev) { $('c-res').textContent = ev; return; }\n  const quando = body.agendar ? ' em ' + new Date(body.agendar).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : ' agora';\n  if (!confirm(`Enviar \"${body.titulo}\" por ${canal === 'sms' ? (body.foto ? 'MMS (com imagem)' : 'SMS') : 'e-mail'}${quando}? ${$('c-conta').textContent}.${canal === 'sms' ? ' ' + $('c-custo').innerText.split('\\n')[1] : ''}`)) return;\n  $('c-enviar').disabled = true; $('c-res').textContent = 'Enviando…';\n  const r = await fetch('/api/campanha/enviar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });\n  const j = await r.json().catch(() => ({}));\n  $('c-res').textContent = r.ok ? (j.agendada ? `Agendada: ${j.total} mensagens saem${quando}.` : `Pronto: ${j.total} mensagens na fila. Os envios saem em poucos minutos${canal === 'sms' ? ' (SMS só entre 8h e 21h)' : ''}.`) : 'Não enviou: ' + (j.erro || r.status);\n  if (r.ok) setTimeout(carregar, 3000);\n  contarPublico();\n};\n$('c-hist').onclick = async e => {\n  const b = e.target.closest('[data-cancel]'); if (!b) return;\n  if (!confirm('Cancelar o que ainda não saiu desta campanha?')) return;\n  b.disabled = true;\n  await fetch('/api/campanha/cancelar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: Number(b.dataset.cancel) }) });\n  carregar();\n};\n$('tbody').addEventListener('click', e => { const ck = e.target.closest('[data-sel]'); if (!ck) return; e.stopPropagation(); const id = Number(ck.dataset.sel); ck.checked ? SEL.add(id) : SEL.delete(id); $('sel-todos').checked = (window.__visiveis || []).every(i => SEL.has(i)); renderSelbar(); }, true);\n$('sel-todos').onchange = () => { (window.__visiveis || []).forEach(id => $('sel-todos').checked ? SEL.add(id) : SEL.delete(id)); renderClientes(); };\n$('sel-limpar').onclick = () => { SEL.clear(); renderClientes(); };\n$('sel-apagar').onclick = () => apagarClientes([...SEL]);\n$('sel-camp').onclick = irCampanhaManual;\n$('imp-abrir').onclick = abrirImport;\n$('cp-copiar').onclick = async () => { try { await navigator.clipboard.writeText(location.origin + '/compras'); $('cp-copiar').textContent = 'Copiado ✓'; } catch (e) { prompt('Copie o link:', location.origin + '/compras'); } };\n$('cp-listas').onclick = async e => {\n  const t = e.target.closest('[data-cptxt]');\n  if (t) { const l = CP.find(x => x.id == t.dataset.cptxt); try { await navigator.clipboard.writeText(textoLista(l)); t.textContent = 'Copiado ✓'; } catch (err) { prompt('Copie:', textoLista(l)); } return; }\n  const st = e.target.closest('[data-cpst]');\n  if (st) { await fetch('/api/compras/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: Number(st.dataset.cpst), status: st.dataset.st }) }); carregarCompras(); }\n};\n$('c-grupo').addEventListener('change', renderManual); $('c-canal').addEventListener('change', renderManual);\n$('cm-busca').oninput = renderManual;\n$('cm-lista').onchange = e => { const ck = e.target.closest('[data-msel]'); if (!ck) return; const id = Number(ck.dataset.msel); ck.checked ? SEL.add(id) : SEL.delete(id); renderManual(); contarPublico(); };\n$('cm-todos').onclick = () => { (window.__manualVis || []).forEach(id => SEL.add(id)); renderManual(); contarPublico(); };\n$('cm-nenhum').onclick = () => { SEL.clear(); renderManual(); contarPublico(); };\n$('r-mes').onchange = () => { avisoRegras(); salvarRegras(); };\n$('r-acento').onchange = salvarRegras;\n$('m-lista').onclick = e => { const c = e.target.closest('[data-conv]'); if (c) abrirConversa(c.dataset.conv); };\n$('gcards').onclick = e => {\n  if (e.target.closest('#ver-site')) { verSite(); return; }\n  if (e.target.closest('#imp-abrir2')) { abrirImport(); return; }\n  const c = e.target.closest('[data-camp]');\n  if (c) { if (c.dataset.camp === 'site') { mostrar('campanhas'); usarOferta(OFERTAS[0]); return; } const g = GRUPOS_CAMP.find(x => x[0] === c.dataset.camp); if (g) $('c-grupo').value = g[0]; mostrar('campanhas'); contarPublico(); return; }\n  const b = e.target.closest('[data-ver]'); if (b) { filtro = b.dataset.ver; busca = ''; $('busca').value = ''; renderClientes(); mostrar('clientes'); } };\ndocument.addEventListener('click', e => {\n  if (e.target.closest('#gres')) return;\n  const cv = e.target.closest('[data-conv-abrir]'); if (cv) { e.preventDefault(); fecharCliente(); mostrar('msgs'); abrirConversa(cv.dataset.convAbrir); return; }\n  const r = e.target.closest('[data-id]'); if (r && D) { e.preventDefault(); abrirCliente(r.dataset.id); } });\n$('veil').onclick = fecharCliente;\ndocument.addEventListener('keydown', e => { if (e.key === 'Escape') fecharCliente(); });\ntry { const h = location.hash.slice(1); const v = h && $('v-' + h) ? h : sessionStorage.getItem('painel_v'); if (v && $('v-' + v)) mostrar(v); } catch (e) {}\ncarregar().catch(() => { $('login').classList.remove('hide'); });\n</script>\n</body>\n</html>\n";
const COMPRAS = "<!doctype html>\n<html lang=\"pt-BR\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"robots\" content=\"noindex,nofollow\">\n<meta name=\"theme-color\" content=\"#121212\">\n<title>Lista de compras · Samba Brazil</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@700&display=swap\" rel=\"stylesheet\">\n<style>\n:root{color-scheme:dark;--bg:#121212;--card:#1c1b19;--card2:#24221f;--line:#33302a;--gold:#d4a24c;--gold2:#f0c873;--ink:#f6efe3;--mute:#b9ae9c;--green:#3fb771;--red:#e0705f}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nbody{margin:0;background:var(--bg);color:var(--ink);font:16px/1.4 Inter,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}\nbutton,input,textarea{font:inherit;color:inherit}\n.hide{display:none!important}\n.wrap{max-width:640px;margin:0 auto;padding:16px 16px 120px}\n.top{display:flex;align-items:center;gap:12px;margin-bottom:6px}\n.top img{width:92px;height:auto}\nh1{font-family:'Playfair Display',serif;font-size:24px;margin:0;line-height:1.15}\n.sub{color:var(--mute);font-size:13.5px;margin:2px 0 0}\n.tools{display:flex;gap:8px;margin:14px 0 6px;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:5}\n.inp{width:100%;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;outline:none}\n.inp:focus{border-color:var(--gold)}\n.chip{flex:none;border:1px solid var(--line);background:var(--card);color:var(--mute);border-radius:12px;padding:0 14px;font-size:14px;cursor:pointer}\n.chip.on{background:var(--gold);color:#1a1307;border-color:var(--gold);font-weight:600}\n.sec{margin-top:18px}\n.sh{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px 12px 0 0;font-weight:700;font-size:15px;color:#121212}\n.sh .n{margin-left:auto;font-size:12.5px;font-weight:600;background:rgba(0,0,0,.18);color:#121212;border-radius:999px;padding:2px 9px}\n.list{background:var(--card);border:1px solid var(--line);border-top:0;border-radius:0 0 12px 12px}\n.it{display:flex;align-items:center;gap:10px;padding:8px 10px 8px 14px;border-top:1px solid var(--line);min-height:58px}\n.it:first-child{border-top:0}\n.it .nm{flex:1;min-width:0;font-size:15.5px}\n.it .nm small{display:block;color:var(--mute);font-size:12px}\n.it.tem{background:rgba(212,162,76,.08)}\n.it.tem .nm{font-weight:600;color:var(--gold2)}\n.qty{display:flex;align-items:center;gap:6px;flex:none}\n.qb{width:46px;height:46px;border-radius:12px;border:1px solid var(--line);background:var(--card2);font-size:24px;font-weight:600;line-height:1;cursor:pointer;display:grid;place-items:center;user-select:none;touch-action:manipulation}\n.qb.mais{background:var(--gold);color:#1a1307;border-color:var(--gold)}\n.qb:active{transform:scale(.94)}\n.qb:disabled{opacity:.35}\n.qv{width:34px;text-align:center;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}\n.qv.zero{color:#5a554d}\n.extra{display:flex;gap:8px;padding:10px 10px 12px 14px;border-top:1px solid var(--line)}\n.extra .inp{padding:10px 12px;font-size:15px}\n.extra button{flex:none;border:0;background:var(--card2);border-radius:10px;padding:0 14px;color:var(--gold2);font-weight:600;cursor:pointer}\n.del{border:0;background:none;color:var(--mute);font-size:20px;padding:0 6px;cursor:pointer}\ntextarea.inp{min-height:84px;resize:vertical}\n.foot{position:fixed;left:0;right:0;bottom:0;background:rgba(18,18,18,.96);backdrop-filter:blur(10px);border-top:1px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom));z-index:10}\n.foot .in{max-width:640px;margin:0 auto;display:flex;gap:10px;align-items:center}\n.foot .cnt{flex:1;font-size:13.5px;color:var(--mute)}\n.foot .cnt b{color:var(--ink);font-size:16px}\n.btn{background:var(--gold);color:#1a1307;border:0;border-radius:14px;padding:15px 18px;font-weight:700;font-size:15.5px;cursor:pointer}\n.btn:disabled{opacity:.5}\n.btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}\n.msg{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px;text-align:center;margin-top:30px}\n.msg h2{margin:0 0 6px;font-family:'Playfair Display',serif}\n.lbox{max-width:360px;margin:12vh auto 0;text-align:center}\n.err{color:var(--red);font-size:13.5px;min-height:18px;margin-top:8px}\n.who{display:flex;gap:8px;margin-top:14px}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <div id=\"login\" class=\"lbox hide\">\n    <img src=\"https://sambabrazilmiami.com/img/logo.png\" alt=\"Samba Brazil\" style=\"width:220px;height:auto\">\n    <h1 style=\"margin-top:10px\">Lista de compras</h1>\n    <p class=\"sub\">Digite o seu PIN</p>\n    <form id=\"lform\"><input class=\"inp\" id=\"pin\" type=\"password\" inputmode=\"numeric\" autocomplete=\"current-password\" placeholder=\"PIN\" style=\"margin-top:14px;text-align:center;font-size:20px\"><button class=\"btn\" style=\"width:100%;margin-top:12px\">Entrar</button><div class=\"err\" id=\"lerr\"></div></form>\n  </div>\n\n  <div id=\"app\" class=\"hide\">\n    <div class=\"top\"><img src=\"https://sambabrazilmiami.com/img/logo.png\" alt=\"\"><div><h1>Lista semanal de compras</h1><p class=\"sub\" id=\"hoje\"></p></div></div>\n    <div class=\"who\"><input class=\"inp\" id=\"quem\" placeholder=\"Seu nome (quem fez a lista)\"></div>\n    <div class=\"tools\">\n      <input class=\"inp\" id=\"busca\" type=\"search\" placeholder=\"Procurar item…\">\n      <button class=\"chip\" id=\"so\">Só marcados</button>\n    </div>\n    <div id=\"secs\"></div>\n    <div class=\"sec\"><div class=\"sh\" style=\"background:#b9ae9c\">📝 Observações</div><div class=\"list\" style=\"padding:12px\"><textarea class=\"inp\" id=\"obs\" placeholder=\"Ex.: Sacola tamanho P · marca do óleo · algo urgente\"></textarea></div></div>\n    <p class=\"sub\" style=\"margin-top:14px;text-align:center\"><button class=\"btn ghost\" id=\"limpar\" style=\"padding:10px 14px;font-size:13.5px\">Zerar tudo</button> <button class=\"btn ghost\" id=\"repetir\" style=\"padding:10px 14px;font-size:13.5px\">Copiar a última lista</button></p>\n  </div>\n\n  <div id=\"ok\" class=\"msg hide\"><h2>Enviada! ✅</h2><p class=\"sub\" id=\"okt\">O Renan recebeu a lista.</p><button class=\"btn\" style=\"margin-top:14px\" onclick=\"location.reload()\">Fazer outra lista</button></div>\n</div>\n<div class=\"foot hide\" id=\"foot\"><div class=\"in\"><div class=\"cnt\"><b id=\"n\">0</b> itens marcados<br><span id=\"salvo\">rascunho salvo neste celular</span></div><button class=\"btn\" id=\"enviar\" disabled>Enviar para o Renan</button></div></div>\n\n<script>\nconst $ = id => document.getElementById(id);\nconst esc = s => String(s == null ? '' : s).replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));\nlet CAT = [], Q = {}, EX = {}, ULT = null, so = false;\nconst KEY = 'samba_compras_rascunho';\nfunction guardar() { try { localStorage.setItem(KEY, JSON.stringify({ Q, EX, obs: $('obs').value, quem: $('quem').value, em: Date.now() })); } catch (e) {} }\nfunction ler() { try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && Date.now() - r.em < 6 * 864e5) { Q = r.Q || {}; EX = r.EX || {}; $('obs').value = r.obs || ''; } if (r && r.quem) $('quem').value = r.quem; } catch (e) {} }\nfunction total() { return Object.values(Q).filter(v => v > 0).length + Object.values(EX).flat().filter(x => x.q > 0).length; }\nfunction linha(id, nome, cod, q, extra) {\n  return `<div class=\"it ${q ? 'tem' : ''}\" data-it=\"${esc(id)}\" ${extra ? `data-ex=\"${esc(extra)}\"` : ''}><div class=\"nm\">${esc(nome)}${cod ? `<small>cód. ${esc(cod)}</small>` : ''}</div>\n    ${extra ? `<button class=\"del\" data-del aria-label=\"Tirar\">×</button>` : ''}\n    <div class=\"qty\"><button class=\"qb\" data-d=\"-1\" ${q ? '' : 'disabled'} aria-label=\"Menos\">−</button><span class=\"qv ${q ? '' : 'zero'}\">${q || 0}</span><button class=\"qb mais\" data-d=\"1\" aria-label=\"Mais\">+</button></div></div>`;\n}\nfunction render() {\n  const b = $('busca').value.trim().toLowerCase();\n  $('secs').innerHTML = CAT.map(s => {\n    const its = s.itens.filter(i => (!b || i.nome.toLowerCase().includes(b)) && (!so || Q[i.id] > 0));\n    const exs = (EX[s.id] || []).map((x, k) => ({ ...x, k })).filter(x => (!b || x.nome.toLowerCase().includes(b)) && (!so || x.q > 0));\n    if ((b || so) && !its.length && !exs.length) return '';\n    const n = s.itens.filter(i => Q[i.id] > 0).length + (EX[s.id] || []).filter(x => x.q > 0).length;\n    return `<div class=\"sec\"><div class=\"sh\" style=\"background:${s.cor}\">${s.icone} ${esc(s.nome)}${n ? `<span class=\"n\">${n}</span>` : ''}</div><div class=\"list\">\n      ${its.map(i => linha(i.id, i.nome, i.cod, Q[i.id] || 0)).join('')}\n      ${exs.map(x => linha(s.id + ':' + x.k, x.nome, '', x.q, s.id + ':' + x.k)).join('')}\n      ${so || b ? '' : `<div class=\"extra\"><input class=\"inp\" placeholder=\"Outro item de ${esc(s.nome.toLowerCase())}…\" data-novo=\"${s.id}\"><button data-add=\"${s.id}\">Adicionar</button></div>`}\n    </div></div>`;\n  }).join('') || '<p class=\"sub\" style=\"text-align:center;margin-top:30px\">Nada por aqui.</p>';\n  const t = total(); $('n').textContent = t; $('enviar').disabled = !t;\n}\nfunction mudar(el, d) {\n  const it = el.closest('[data-it]'), ex = it.dataset.ex;\n  let q;\n  if (ex) { const [sid, k] = ex.split(':'); const x = EX[sid][k]; x.q = Math.max(0, (x.q || 0) + d); q = x.q; }\n  else { const id = it.dataset.it; Q[id] = Math.max(0, (Q[id] || 0) + d); q = Q[id]; if (!q) delete Q[id]; }\n  it.querySelector('.qv').textContent = q; it.querySelector('.qv').classList.toggle('zero', !q); it.classList.toggle('tem', !!q);\n  it.querySelector('[data-d=\"-1\"]').disabled = !q;\n  if (navigator.vibrate) navigator.vibrate(8);\n  const t = total(); $('n').textContent = t; $('enviar').disabled = !t; guardar();\n  const sh = it.closest('.sec').querySelector('.sh .n');\n}\nfunction addExtra(sid) {\n  const inp = document.querySelector(`[data-novo=\"${sid}\"]`), nome = inp.value.trim(); if (!nome) return;\n  (EX[sid] = EX[sid] || []).push({ nome: nome.slice(0, 60), q: 1 }); guardar(); render();\n  setTimeout(() => { const i = document.querySelector(`[data-novo=\"${sid}\"]`); if (i) i.focus(); }, 0);\n}\n$('secs').addEventListener('click', e => {\n  const q = e.target.closest('[data-d]'); if (q) { mudar(q, Number(q.dataset.d)); return; }\n  const a = e.target.closest('[data-add]'); if (a) { addExtra(a.dataset.add); return; }\n  const d = e.target.closest('[data-del]'); if (d) { const [sid, k] = d.closest('[data-it]').dataset.ex.split(':'); EX[sid].splice(Number(k), 1); guardar(); render(); }\n});\n$('secs').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.novo) { e.preventDefault(); addExtra(e.target.dataset.novo); } });\n$('busca').oninput = render;\n$('so').onclick = () => { so = !so; $('so').classList.toggle('on', so); render(); };\n$('obs').oninput = guardar; $('quem').oninput = guardar;\n$('limpar').onclick = () => { if (confirm('Zerar todas as quantidades?')) { Q = {}; EX = {}; $('obs').value = ''; guardar(); render(); } };\n$('repetir').onclick = () => {\n  if (!ULT) { alert('Ainda não tem lista anterior.'); return; }\n  if (total() && !confirm('Trocar o que está marcado pela última lista enviada?')) return;\n  Q = {}; EX = {};\n  const porNome = {}; CAT.forEach(s => s.itens.forEach(i => porNome[s.id + '|' + i.nome] = i.id));\n  ULT.forEach(x => { const id = porNome[x.secao + '|' + x.nome]; if (id) Q[id] = x.qtd; else (EX[x.secao] = EX[x.secao] || []).push({ nome: x.nome, q: x.qtd }); });\n  guardar(); render();\n};\n$('enviar').onclick = async () => {\n  if (!$('quem').value.trim()) { $('quem').focus(); alert('Escreva seu nome antes de enviar.'); return; }\n  const itens = [];\n  CAT.forEach(s => { s.itens.forEach(i => { if (Q[i.id] > 0) itens.push({ secao: s.id, secaoNome: s.nome, nome: i.nome, cod: i.cod, qtd: Q[i.id] }); }); (EX[s.id] || []).forEach(x => { if (x.q > 0) itens.push({ secao: s.id, secaoNome: s.nome, nome: x.nome, cod: '', qtd: x.q, extra: true }); }); });\n  if (!confirm(`Enviar a lista com ${itens.length} itens para o Renan?`)) return;\n  $('enviar').disabled = true; $('enviar').textContent = 'Enviando…';\n  try {\n    const r = await fetch('/api/compras/enviar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itens, obs: $('obs').value, quem: $('quem').value.trim() }) });\n    if (r.status === 401) { location.reload(); return; }\n    if (!r.ok) throw new Error();\n    try { localStorage.removeItem(KEY); } catch (e) {}\n    $('app').classList.add('hide'); $('foot').classList.add('hide'); $('ok').classList.remove('hide');\n  } catch (e) { alert('Não enviou. Confira a internet e tente de novo (a lista continua salva).'); $('enviar').disabled = false; $('enviar').textContent = 'Enviar para o Renan'; }\n};\n$('lform').onsubmit = async e => {\n  e.preventDefault(); $('lerr').textContent = '';\n  const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ senha: $('pin').value }) });\n  if (r.ok) iniciar(); else $('lerr').textContent = r.status === 429 ? 'Muitas tentativas. Espere 10 minutos.' : 'PIN errado.';\n};\nasync function iniciar() {\n  const r = await fetch('/api/compras/catalogo');\n  if (r.status === 401) { $('login').classList.remove('hide'); $('pin').focus(); return; }\n  const j = await r.json(); CAT = j.catalogo; ULT = j.ultima;\n  $('login').classList.add('hide'); $('app').classList.remove('hide'); $('foot').classList.remove('hide');\n  $('hoje').textContent = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });\n  ler(); render();\n  try { const q = await (await fetch('/api/quem')).json(); if (q.nome && q.nome !== 'Dono' && !$('quem').value.trim()) { $('quem').value = q.nome; guardar(); } } catch (e) {}\n}\niniciar();\n</script>\n</body>\n</html>\n";
// Lista semanal de compras do Samba Brazil (mesma ordem da folha de papel)
const CATALOGO = [
  { id: 'cong', nome: 'Congelados', cor: '#5b9bd5', icone: '❄️', itens: ['Batata Frita', 'Batata Palha', 'Mandioca Frita', 'Calamari', 'Churros', 'Camarão Borboleta', 'Banana', 'Alfredo Sauce', 'Sorvete', 'Lava Cake'] },
  { id: 'refr', nome: 'Refrigerados', cor: '#e8b13a', icone: '🧀', itens: ['Heavy Cream', 'Mussarela', 'Parmesão', 'Manteiga', 'Bacon', 'Ovo', 'Chantilly'] },
  { id: 'carn', nome: 'Carnes e frutos do mar', cor: '#d9534f', icone: '🥩', itens: ['Picanha', 'Fraldinha', 'Bife', 'Carne Moída', 'Peito de Frango', 'Frango Churrasco', 'Frango a Passarinho', 'Chicken Fingers', 'Costela de Porco', 'Lombo de Porco', 'Bisteca de Porco', 'Barriga de Porco (Feijoada)', 'Barriga de Porco (Torresmo)', 'Camarão', 'Tilápia', 'Branzino'] },
  { id: 'hort', nome: 'Hortifruti', cor: '#5cb85c', icone: '🥬', itens: ['Cebola', 'Alho', 'Tomate', 'Alface', 'Mix Salad', 'Couve', 'Fresh Parsley (Cheiro Verde)', 'Rosemary (Matinho)', 'Limão', 'Pimentão', 'Cenoura', 'Batata'] },
  { id: 'merc', nome: 'Mercearia / secos', cor: '#e0904a', icone: '🥫', itens: ['Arroz', 'Feijão Carioca', 'Feijão Preto', 'Farinha de Trigo', 'Farinha de Rosca', 'Polenta', 'Macarrão', 'Açúcar', 'Sal', 'Bay Leaves', 'Old Bay', 'Chimichurri', 'Tomate Pelado', 'Mushroom', 'Azeite', 'Vinagre', 'Óleo Canola', 'Óleo Fritadeira', 'Molho Inglês', 'Shoyu', 'Ketchup', 'Mostarda', 'Maionese', 'Azeitona Verde', 'Azeitona Preta', 'Molho Caesar', 'Bala', 'Croutons', 'Alho Frito', 'Pururuca'] },
  { id: 'cont', nome: 'Containers e embalagens', cor: '#9b7fd1', icone: '📦', itens: ['Container 3 oz', 'Container 8 oz', 'Container 16 oz', 'Container 24 oz', 'Container 38 oz', 'Container Maionese/Coxinha', 'Container Isopor 32 oz'] },
  { id: 'limp', nome: 'Limpeza e descartáveis', cor: '#3bb3c3', icone: '🧽', itens: ['Sacola Papel To Go (P)', 'Sacola Papel Batata Frita', 'Guardanapos', 'Talher Descartável', 'Canudo', 'Papel Filme', 'Papel Manteiga', 'Saco de Lixo', 'Luva P', 'Luva L', 'Luva XL', 'Detergente Pia', 'Detergente Dishwasher (Azul)', 'Detergente Dishwasher (Vermelho)'] },
  { id: 'br1', nome: 'Fornecedor brasileiro 1', cor: '#2e9e4f', icone: '🇧🇷', itens: [['Calabreza', '26230'], ['Paio', '26001'], ['Linguiça Biquinho', ''], ['Concentrado Caju', '16707'], ['Concentrado Maracujá', '17278'], ['Farinha de Mandioca', '14433'], ['Guaraná', '16003'], ['Guaraná Diet', '16005'], ['Leite Condensado Itambé', '14525'], ['Creme de Leite', '14524'], ['Óleo Dendê', '15708'], ['Sococo Leite de Coco 1L', '13866'], ['Pimenta Biquinho', ''], ['Pimenta Malagueta', ''], ['Pastel Capele Redondo', '']] },
  { id: 'br2', nome: 'Fornecedor brasileiro 2', cor: '#2e9e4f', icone: '🇧🇷', itens: [['Palmito', ''], ['Wine Sauce', ''], ['Mineiro Pão de Queijo', '18784'], ['Coxinha', '9315'], ['Suco Goiaba', '14925'], ['Suco Maracujá', '14912'], ['Suco Caju', '14911'], ['Suco Uva Pequeno', ''], ['Catupiry', ''], ['Bacalhau', ''], ['Queijo Coalho', ''], ['Carne Seca', ''], ['Maracujá Fruta', '']] },
  { id: 'agua', nome: 'Águas', cor: '#4a90c2', icone: '💧', itens: ['Água Panna 500 ml', 'Água Panna 1 litro'] },
].map(s => ({ ...s, itens: s.itens.map((x, i) => Array.isArray(x) ? { id: `${s.id}${i}`, nome: x[0], cod: x[1] } : { id: `${s.id}${i}`, nome: x, cod: '' }) }));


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
      novos.push(['brigadeiro', '🍫 Brigadeiro de boas-vindas', fimDoDiaNY()]);
    const n = await carimbos(env, c.phone);
    const ganhouBebida = Math.floor((n + 5) / 10), ganhouEntrada = Math.floor(n / 10);
    const ate = new Date(Date.now() + DIAS_PREMIO * 864e5).toISOString();
    for (let i = tem('carimbo_bebida'); i < ganhouBebida; i++) novos.push(['carimbo_bebida', CARIMBOS.bebida.label, ate]);
    for (let i = tem('carimbo_entrada'); i < ganhouEntrada; i++) novos.push(['carimbo_entrada', CARIMBOS.entrada.label, ate]);
    if (novos.length) await env.DB.batch(novos.map(([t, l, e]) => env.DB.prepare('INSERT INTO rewards (phone, type, label, created_at, expires_at, source) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(c.phone, t, l, agora, e, 'fidelidade')));
  } catch (e) { console.log('garantirPremios', e && e.message); }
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
  await garantirPremios(env, c);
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
      if (p.startsWith('/api/g/') && req.method === 'POST') return garcom(req, env, p, s.nome && s.uid ? `${role}:${s.nome}`.slice(0, 40) : role);
      if (role !== 'd') return json({ erro: 'so_dono' }, 403);
      if (p === '/api/acessos' || p.startsWith('/api/acessos/')) return acessos(req, env, p);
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
    const h = horaNY();
    if (h >= 9 && h < 20) await rodarAutomacoes(env);
    await enviarLote(env);
    try { await smsEscala(env); } catch (e) {}
  },
};
