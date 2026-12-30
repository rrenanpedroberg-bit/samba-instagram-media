/* Samba Brazil: medição do site. Um arquivo só, usado na home e em /picanha.
   Nunca envia nome, e-mail ou telefone. Não usar em /menu, /conta, /cupom nem /admin. */
(function(){
  var CFG={pixel:'1869067534273957', ga4:'', clarity:''}; // ga4: 'G-XXXX'  clarity: 'xxxxxxxxxx'
  var TESTE=location.pathname.indexOf('/teste')===0, q=new URLSearchParams(location.search);
  function sg(k){try{return sessionStorage.getItem(k)}catch(e){return null}}
  function ss(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}
  if(TESTE&&q.get('medir')==='1') ss('sb_medir','1');
  var ENVIA=!TESTE||q.get('medir')==='1'||sg('sb_medir')==='1';

  /* 1. ferramentas */
  if(ENVIA&&CFG.pixel){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('set','autoConfig',false,CFG.pixel); // só os eventos abaixo, nada automático
    fbq('init',CFG.pixel); fbq('track','PageView');
  }
  if(ENVIA&&CFG.ga4){
    var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+CFG.ga4;document.head.appendChild(g);
    window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',CFG.ga4);
  }
  if(ENVIA&&CFG.clarity){(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,'clarity','script',CFG.clarity)}

  /* 2. envio */
  function lang(){return document.body.getAttribute('data-lang')||'en'}
  function snake(s){return s.replace(/([a-z])([A-Z])/g,'$1_$2').replace(/([A-Za-z])(\d)/g,'$1_$2').toLowerCase()}
  var painel;
  function send(ev,extra,padrao){
    var p={page:location.pathname,language:lang()};for(var k in extra||{})if(extra[k])p[k]=extra[k];
    if(window.fbq){fbq('trackCustom',ev,p);if(padrao)fbq('track',padrao,p)}
    if(window.gtag)gtag('event',snake(ev),p);
    if(window.clarity)clarity('event',snake(ev));
    if(painel){var d=document.createElement('div');d.textContent=ev+(extra&&(extra.item_name||extra.section)?' ('+(extra.item_name||extra.section)+')':'');painel.insertBefore(d,painel.children[1]||null);while(painel.children.length>6)painel.removeChild(painel.lastChild)}
  }
  window.sambaMedir=send;
  if(TESTE){painel=document.createElement('div');painel.style.cssText='position:fixed;left:8px;top:84px;z-index:90;background:rgba(0,0,0,.78);color:#9fe39a;font:11px/1.5 monospace;padding:6px 9px;border-radius:8px;pointer-events:none;max-width:56vw';
    painel.innerHTML='<b style="color:#fff">TESTE'+(ENVIA?' · enviando':' · sem enviar')+'</b>';document.body.appendChild(painel);send('PageView_ok')}

  /* 3. origem do anúncio segue até o pedido */
  var UT=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'],o={};
  try{o=JSON.parse(sg('sb_origem')||'{}')}catch(e){}
  if(UT.some(function(k){return q.get(k)})){o={};UT.forEach(function(k){if(q.get(k))o[k]=q.get(k)});ss('sb_origem',JSON.stringify(o))}
  document.querySelectorAll('a[href*="getsauce.com"],a[data-interno]').forEach(function(a){var u=new URL(a.href);for(var k in o)if(!u.searchParams.has(k))u.searchParams.set(k,o[k]);a.href=u.href});

  /* 4. cliques */
  document.addEventListener('click',function(e){
    var a=e.target.closest('a,button');if(!a)return;var h=a.getAttribute('href')||'',ev=a.dataset.ev,it={item_name:a.dataset.item};
    if(ev) return send(ev,it);
    if(h.indexOf('getsauce.com')>0) send('ClickOrder',it);
    else if(h.indexOf('ubereats.com')>0) send('ClickUberEats');
    else if(h.indexOf('tel:')===0) send('ClickPhone',null,'Contact');
    else if(h.indexOf('wa.me')>0) send('ClickWhatsApp',null,'Contact');
    else if(h.indexOf('instagram.com')>0) send('ClickInstagram');
    else if(h.indexOf('maps.google')>0) send('ClickReviews');
    else if(a.dataset.set) send('ClickLanguage');
  },true);

  /* 5. tempo ativo (aba visível) e rolagem */
  var s=0,marcos=[30,60,120],rol=[25,50,75,100];
  setInterval(function(){if(document.hidden)return;s++;if(s===marcos[0])send('Engaged'+marcos.shift()+'s')},1000);
  function rola(){var d=document.documentElement,p=100*(d.scrollTop+innerHeight)/d.scrollHeight;while(rol.length&&p>=rol[0]-1)send('Scroll'+rol.shift())}
  addEventListener('scroll',rola,{passive:true});

  /* 6. seções vistas (2 segundos na tela) */
  if('IntersectionObserver' in window){var tm={},io=new IntersectionObserver(function(es){es.forEach(function(x){var id=x.target.id;if(x.isIntersecting)tm[id]=setTimeout(function(){io.unobserve(x.target);send('ViewSection',{section:id})},2000);else clearTimeout(tm[id])})},{rootMargin:'-40% 0px -40% 0px'});
    document.querySelectorAll('section[id]').forEach(function(x){io.observe(x)})}

  /* 6b. horários especiais: ate = última reserva; fechado = sem reserva */
  var ESP={'2026-12-31':{ate:'15:00'},'2027-01-01':{fechado:true}}, AVISO={ate:'2027-01-02',en:'Dec 31: open 12\u20135 PM \u00b7 Jan 1: closed \u00b7 Back to normal hours Jan 2',pt:'31/12: aberto das 12h \u00e0s 17h \u00b7 1\u00ba/1: fechado \u00b7 Dia 2 volta ao normal'};
  function nyDia(){return new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'})}
  function nyHora(){return new Date().toLocaleTimeString('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit'})}
  if(nyDia()<AVISO.ate){var av=document.createElement('div');av.id='aviso';av.style.cssText='background:var(--gold);color:var(--on-gold);text-align:center;font-weight:700;font-size:.92rem;line-height:1.4;padding:10px 16px';
    ['en','pt'].forEach(function(l){var x=document.createElement('span');x.lang=l;x.textContent=AVISO[l];av.appendChild(x)});var hd0=document.querySelector('header.nav');hd0.parentNode.insertBefore(av,hd0.nextSibling)}

  /* 7. reserva: monta a mensagem e abre o WhatsApp */
  var dg=document.getElementById('rsv');
  if(dg){
    var f=dg.querySelector('form'),dt=f.elements.data,hj=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});dt.min=hj;
    var sel=f.elements.hora,todas=[].map.call(sel.options,function(o){return[o.value,o.text]}),msg=document.createElement('p');msg.setAttribute('role','status');msg.style.cssText='color:var(--gold);margin:-4px 0 14px;font-weight:700';msg.hidden=true;dt.closest('label').insertAdjacentElement('afterend',msg);
    function vagas(d){var e=ESP[d]||{};if(e.fechado)return[];return todas.filter(function(o){return(!e.ate||o[0]<=e.ate)&&(d!==nyDia()||o[0]>nyHora())})}
    function horas(){var d=dt.value,e=ESP[d]||{},v=vagas(d),old=sel.value,pt=lang()==='pt',t='';sel.innerHTML='';v.forEach(function(o){sel.add(new Option(o[1],o[0]))});
      if(v.some(function(o){return o[0]===old}))sel.value=old;else if(v.some(function(o){return o[0]==='19:00'}))sel.value='19:00';
      if(d&&e.fechado)t=pt?'Estamos fechados nesse dia. Escolha outra data.':'We are closed that day. Please pick another date.';
      else if(d&&!v.length)t=pt?'N\u00e3o h\u00e1 mais hor\u00e1rios nesse dia. Escolha outra data.':'No more times that day. Please pick another date.';
      else if(e.ate)t=pt?'Nesse dia fechamos \u00e0s 17h. \u00daltima reserva \u00e0s 15h.':'We close at 5 PM that day. Last reservation at 3 PM.';
      msg.textContent=t;msg.hidden=!t;sel.disabled=!v.length;dt.setCustomValidity(d&&!v.length?t:'')}
    var ini=hj;for(var k=0;k<10&&!vagas(ini).length;k++){var n0=new Date(ini+'T12:00Z');n0.setUTCDate(n0.getUTCDate()+1);ini=n0.toISOString().slice(0,10)}
    dt.value=ini;horas();dt.addEventListener('change',horas);dt.addEventListener('input',horas);
    document.querySelectorAll('[data-reserva]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();horas();dg.showModal()})});
    dg.addEventListener('click',function(e){if(e.target===dg||e.target.closest('[data-fecha]'))dg.close()});
    f.elements.hora.addEventListener('change',function(){this.setCustomValidity('')});dt.addEventListener('change',function(){f.elements.hora.setCustomValidity('')});
    f.addEventListener('submit',function(e){e.preventDefault();var pt=lang()==='pt',ag=new Date().toLocaleTimeString('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit'}),hd=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'});
      if(dt.value===hd&&f.elements.hora.value<=ag){f.elements.hora.setCustomValidity(pt?'Esse horário já passou. Escolha outro.':'That time has passed. Please pick a later one.');f.reportValidity();return}
      var d=new Date(dt.value+'T12:00'),ds=d.toLocaleDateString(pt?'pt-BR':'en-US',{weekday:'long',day:'numeric',month:'long'}),n=f.elements.pessoas.value,h=f.elements.hora.value;
      var h12=((+h.split(':')[0]+11)%12+1)+':'+h.split(':')[1]+' PM';
      var m=pt?'Olá! Gostaria de reservar uma mesa no Samba Brazil: '+ds+', às '+h+', para '+n+(n==='1'?' pessoa.':' pessoas.'):'Hi! I would like to book a table at Samba Brazil: '+ds+', '+h12+', party of '+n+'.';
      send('SendReservation',null,'Schedule');var w=window.open('https://wa.me/13057638733?text='+encodeURIComponent(m),'_blank');if(!w)location.href='https://wa.me/13057638733?text='+encodeURIComponent(m);dg.close()});
  }
})();
