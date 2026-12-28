// Parte comum dos jogos com cada um no seu celular. Cada jogo define JOGO e uma Partida, e chama abreApp().
// Conexão entre os celulares: direto (WebRTC via PeerJS) e por servidor (linha.js), ao mesmo tempo. O primeiro que abrir vale.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ui=$('#ui');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// nome, som e identidade valem para todos os jogos; o resto é de cada um
const guarda=(k,v)=>{try{const c=(['nome','mudo','tok'].includes(k)?'stop':JOGO.id)+'-'+k;if(v===undefined)return localStorage.getItem(c);v===null?localStorage.removeItem(c):localStorage.setItem(c,v)}catch{return null}};
const le=s=>{try{return JSON.parse(s)}catch{return null}};
const PRE=JOGO.rede+'1-',opts=()=>window.STOP_PEER||{};
let nome=guarda('nome')||'',mudo=guarda('mudo')==='1';const tok=guarda('tok')||Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);guarda('tok',tok);
// ---------- som, avisos, tela acesa ----------
let ac;addEventListener('pointerdown',()=>{try{ac??=new (window.AudioContext||webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}},true);
function nota(f,t=.1,v=.08,tipo='triangle',ate=f,d=0){if(mudo||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+d;o.type=tipo;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(ate,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}catch{}}
const treme=x=>{try{navigator.vibrate?.(x)}catch{}};
const toca={ok(){[523,659,784].forEach((f,i)=>nota(f,.15,.12,'triangle',f,i*.1))},stop(){nota(880,.5,.12,'square',220);treme([90,50,160])},ruim(){[392,330,262].forEach((f,i)=>nota(f,.25,.07,'sawtooth',f*.9,i*.19))},tic(){nota(700,.04)}};
let avT;const aviso=(m,ms=2800)=>{const a=$('#aviso');a.textContent=m;a.classList.add('on');clearTimeout(avT);avT=setTimeout(()=>a.classList.remove('on'),ms)};
let trava;const acorda=async()=>{try{if(!trava||trava.released)trava=await navigator.wakeLock.request('screen')}catch{}};
// a tela ocupa só o pedaço acima do teclado
const mede=()=>{const v=window.visualViewport,r=document.documentElement.style;r.setProperty('--vh',(v?v.height:innerHeight)+'px');r.setProperty('--vt',(v?v.offsetTop:0)+'px');document.documentElement.classList.toggle('baixa',(v?v.height:innerHeight)<500)};
window.visualViewport?.addEventListener('resize',mede);window.visualViewport?.addEventListener('scroll',mede);addEventListener('resize',mede);mede();
// ---------- conexão ----------
let P=null,peer=null,linha=null,conn=null,conns=new Map(),codigo='',S=null,eu=null,relogio=0,recebido=0,tentando=0,saindo=false;
function receber(m){recebido=performance.now();
 if(m.t==='oi'){if(S&&m.n!==S.n&&S.n>=0)faz('estado');return}
 if(m.t==='nao'){sair();return aviso(m.m,4500)}
 if(m.t==='av')return aviso(m.m,3500);
 if(m.t==='eu'){eu=m.i;return JOGO.eu?.(m)}
 if(m.t!=='s')return JOGO.recebe?.(m);
 if(m.t==='s'){const a=S;S={...m,em:recebido};if(eu==null||!sou())return;if(S.f==='lobby')salaTela();else JOGO.mudou(a)}}
const manda=m=>{if(P)P.msg(P.ps.find(p=>p.i===eu),m);else if(conn?.open)conn.send(m)};
const faz=(a,x={})=>manda({t:'do',a,...x});
function anfitriao(d){P=new JOGO.Partida((i,m)=>{m=JSON.stringify(m);if(i===P?.dono)queueMicrotask(()=>P&&receber(JSON.parse(m)));else{const c=conns.get(i);if(c?.open)c.send(JSON.parse(m))}},d);
 if(d){P.ps=P.fase==='lobby'?P.ps.filter(p=>p.tok===tok):P.ps;P.ps.forEach(p=>p.off=p.tok!==tok)}else{const c=le(guarda('conf'));if(c)P.ajusta(c);P.dono=0}
 P.entra(nome,tok);let u=performance.now(),g=0;
 relogio=setInterval(()=>{const n=performance.now(),dt=(n-u)/1e3;u=n;if(dt>3)for(const c of conns.values())c.visto=n;// o celular dormiu: dá tempo de a galera responder
  P.tick(Math.min(1,dt));for(const [i,c] of conns)if(n-c.visto>12e3){conns.delete(i);const p=P.ps.find(q=>q.i===i);if(p)P.sai(p);c.close()}
  if((g+=dt)>1){g=0;guarda('host',JSON.stringify({codigo,em:Date.now(),d:P.guarda()}))}},100);acorda()}
const SEM='Não deu para abrir a sala. Confere a internet e tenta de novo.';
function criaSala(d,cod,n=0){saindo=false;if(!n)carrega(d?'Voltando para a sala...':'Abrindo a sala...');codigo=cod||Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVXZ'[Math.floor(Math.random()*22)]).join('');
 linha?.fecha();const p=peer=new Peer(PRE+codigo,opts());let abriu=false;const abre=()=>{if(!abriu&&peer===p&&!saindo){abriu=true;clearTimeout(lim);anfitriao(d)}},falha=t=>{if(abriu||peer!==p||saindo)return;if(t&&t!=='unavailable-id')return;clearTimeout(lim);p.destroy();
   if(d?n<25:t==='unavailable-id'&&n<4)return void setTimeout(()=>{if(!saindo&&peer===p)criaSala(d,cod,n+1)},d?2500:0);sair();aviso(SEM,4500)};
 const lim=setTimeout(()=>falha(),15e3);
 p.on('open',abre);p.on('disconnected',()=>setTimeout(religa,1500));
 p.on('error',e=>falha(e.type));
 const atende=c=>{let q=null;c.visto=performance.now();c.on('data',m=>{c.visto=performance.now();if(!P||!m||typeof m!=='object')return;
   if(m.t==='hi'){if(q||typeof m.tok!=='string')return;const j=P.ps.find(x=>x.tok===m.tok);if(j?.i===P.dono)return;const id=j?j.i:P.prox,v=conns.get(id);conns.set(id,c);if(v&&v!==c)v.close();const r=P.entra(m.nome,m.tok);if(typeof r==='string'){conns.delete(id);c.send({t:'nao',m:r});setTimeout(()=>c.close(),800)}else q=r}
   else if(q&&conns.get(q.i)===c)P.msg(P.ps.find(x=>x.i===q.i),m)});
  c.on('close',()=>{if(q&&P&&conns.get(q.i)===c){conns.delete(q.i);const x=P.ps.find(x=>x.i===q.i);if(x)P.sai(x)}})};p.on('connection',atende);linha=new Linha(codigo,true,atende,abre)}
const religa=()=>{const p=peer;try{if(!saindo&&p&&!p.destroyed&&p.disconnected)p.reconnect()}catch{}};
function entraSala(cod,volta){saindo=false;codigo=cod;if(!volta)tentando=0;if(!S)carrega('Procurando a sala '+cod+'...',tentando?'Ainda não achei. Confere o código e pede para quem criou deixar o jogo aberto na tela.':'');peer?.destroy();linha?.fecha();const p=peer=new Peer(opts());let ok=false,motivo='';
 const lim=setTimeout(()=>{if(peer!==p||ok||saindo)return;const det=`${JOGO.nome}, versão ${JOGO.versao}. Servidor das salas: ${p.open?'ok':'não'}. Direto: ${motivo||'sem resposta'}. Reserva: ${l.viva?'ok':'não'}.`;if(++tentando<(S?30:3))return entraSala(cod,true);isolado(cod,det)},tentando?14e3:18e3);
 const usa=c=>{const entrou=()=>{if(ok||peer!==p||saindo)return c.close();ok=true;conn=c;clearTimeout(lim);if(!(c instanceof Ponte))l.fecha();if(volta)aviso('Voltou!',1200);tentando=0;recebido=performance.now();guarda('sala',JSON.stringify({cod,em:Date.now()}));c.send({t:'hi',nome,tok});acorda()};
  // jogo rápido espera um pouco pela conexão direta antes de aceitar o caminho por servidor
  c.on('open',()=>c instanceof Ponte&&JOGO.rapido&&!ok?setTimeout(()=>c.open&&entrou(),2500):entrou());c.on('data',m=>{if(conn===c)receber(m)});
  c.on('close',()=>{if(!saindo&&conn===c&&peer===p&&S)caiu()})};
 const l=linha=new Linha(cod,false,usa);let foi=false;p.on('error',e=>{motivo||=e.type});p.on('open',()=>{if(peer!==p||foi||ok)return;foi=true;usa(p.connect(PRE+cod,{reliable:true,serialization:'json'}))})}
// nenhum dos caminhos funcionou
function isolado(cod,det){sair();abre('aqua meio',`<div class="pic">${ape(1,'oh')}</div><h2>Não achei a sala ${cod}</h2><p>Confere se o código é de uma sala de ${JOGO.nome} e se o jogo está aberto na tela de quem criou.</p><p>Se estiver tudo certo, tira um print desta tela e manda para quem cuida do jogo.</p><p><small>${esc(det)}</small></p>${botao('dn','Tentar de novo','go')}${botao('vt','Voltar')}`,{dn:()=>entraSala(cod),vt:inicio})}
function caiu(){conn=null;aviso('A conexão caiu. Voltando para a sala...',9e3);tentando=0;entraSala(codigo,true)}
let bate=false;setInterval(()=>{if(!P&&conn?.open&&S&&!saindo){if((bate=!bate))manda({t:'oi'});if(performance.now()-recebido>1e4)caiu()}},1500);
// quem criou a sala costuma sair para mandar o link; na volta, a linha com o servidor pode ter morrido sem avisar
let sumiu=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){sumiu=Date.now();return}if(!S)return;acorda();if(P){if(Date.now()-sumiu>4e3)try{peer.disconnected||peer.disconnect()}catch{}religa();if(Date.now()-sumiu>4e3)linha?.religa()}});
function sair(){saindo=true;clearInterval(relogio);P=null;guarda('host',null);guarda('sala',null);const cs=[...conns.values()],pv=peer,cn=conn;peer=conn=null;const li=linha;linha=null;cs.forEach(c=>c.open&&c.send({t:'nao',m:'Quem criou a sala encerrou o jogo.'}));conns.clear();setTimeout(()=>{cs.forEach(c=>c.close());cn?.close();pv?.destroy();li?.fecha()},400);S=eu=null;JOGO.limpa?.();tela='';codigo='';inicio();try{trava?.release()}catch{}}
// ---------- telas ----------
const botao=(id,t,c='')=>`<button id="${id}" class="${c}">${t}</button>`;
let tela='';
function abre(cls,html,ev={}){ui.innerHTML=`<section class="${cls}">${html}</section>`;ui.scrollTop=0;for(const k in ev){const e=$('#'+k);if(e)e.onclick=ev[k]}}
// só troca o miolo quando mudou, para não comer o toque de ninguém
const poe=(s,h)=>{const e=$(s);if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
const carrega=(m,d='')=>{tela='';abre('aqua meio',`<div class="pic bate">${ape(1,'hm')}</div><h2>${esc(m)}</h2><p>${d}</p>${botao('volta','Cancelar')}`,{volta:sair})};
const quem=i=>S.ps.find(p=>p.i===i),sou=()=>quem(eu),ativos=()=>S.ps.filter(p=>!p.off);
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);
const nomes=is=>esc(lista([...is].sort((a,b)=>(b===eu)-(a===eu)).map(i=>i===eu?'Você':quem(i)?.n||'?')));
const saida=()=>{const b=$('#sai');if(b)b.onclick=()=>{if(b.dataset.sure)return sair();b.dataset.sure=1;b.textContent=P?'Toque de novo para encerrar a sala':'Toque de novo para sair'}};
function pegaNome(){const v=$('#nome').value.trim();if(!v){aviso('Põe o seu nome primeiro.');$('#nome').focus();return false}nome=v;guarda('nome',v);return true}
function inicio(){const cod=(new URLSearchParams(location.search).get('s')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
 const entra=`<div class="lin"><input id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Código da sala" aria-label="Código da sala" value="${cod}">${botao('entra','Entrar',cod?'go':'')}</div>`,cria=botao('cria','Criar sala',cod?'':'go');
 abre(JOGO.cor,`<div class="macs">${JOGO.macacos()}</div><div><h1>${JOGO.titulo}</h1><p>${JOGO.frase}</p></div>
 <label>Seu nome<input id="nome" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Como a galera te chama" value="${esc(nome)}"></label>
 ${cod?entra+cria:cria+entra}
 <details><summary>Como joga</summary>${JOGO.como}</details>
 <div class="duo">${botao('som',mudo?'Ligar som':'Desligar som')}<a class="bt" href="../">Outros jogos</a></div>
 <footer>Feito pela <b>HY System</b><br>© 2026 HY System. Todos os direitos reservados.<br>${JOGO.nome}, versão ${JOGO.versao}</footer>`,
 {entra(){const c=$('#cod').value.toUpperCase().trim();if(!pegaNome())return;if(!/^[A-Z]{4}$/.test(c))return aviso('O código tem 4 letras.');entraSala(c)},cria(){if(pegaNome())criaSala()},som(){mudo=!mudo;guarda('mudo',mudo?'1':'0');$('#som').textContent=mudo?'Ligar som':'Desligar som'}});
 $('#cod').onkeydown=e=>{if(e.key==='Enter')$('#entra').click()}}
// ---------- sala ----------
const link=()=>location.origin+location.pathname+'?s='+codigo;
const macs=(ps,f=()=>'')=>ps.map(p=>`<div class="${p.off?'off':''}">${ape(p.c,'ha')}<b>${esc(p.n)}</b>${f(p)}</div>`).join('');
const conf=x=>{P.ajusta(x);guarda('conf',JSON.stringify(P.conf()))};
// botões de opção da sala: segs('tot',[[3,'3'],[5,'5']]) desenha, ligaSegs(['tot']) liga e pintaSegs(['tot']) marca o escolhido
const segs=(id,vs)=>`<div class="seg" id="${id}" style="grid-template-columns:repeat(${vs.length},1fr)">${vs.map(([v,t])=>`<button data-v="${v}">${t}</button>`).join('')}</div>`;
const ligaSegs=ids=>ids.forEach(id=>$$('#'+id+' button').forEach(b=>b.onclick=()=>conf({[id]:isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v}))),pintaSegs=ids=>ids.forEach(id=>$$('#'+id+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(S[id]))));
function salaTela(){if(JOGO.ocupado?.())return;const h=!!P;
 if(tela!=='sala'){tela='sala';const q=qrcode(0,'M');q.addData(link());q.make();
  abre(JOGO.cor,`<div class="conv"><div><p>Código da sala</p><div class="cod">${codigo}</div></div><div class="qr" role="img" aria-label="QR code com o link da sala">${q.createSvgTag({scalable:true,margin:0})}</div></div>
  ${botao('chama','Mandar o link para a galera')}<p id="qt"></p><div class="gente" id="gente"></div>${JOGO.sala(h)}
  ${h?'<p>Deixa este celular com o jogo aberto, porque a sala roda nele.</p>':''}${botao('sai','Sair da sala')}<div class="pe">${h?botao('vai','Começar','go'):'<p><b>Esperando quem criou a sala começar.</b></p>'}</div>`,
  {async chama(){try{if(navigator.share)await navigator.share({title:JOGO.nome,text:`Bora jogar ${JOGO.nome}? Sala ${codigo}`,url:link()});else{await navigator.clipboard.writeText(link());aviso('Link copiado.')}}catch(e){if(e.name!=='AbortError')aviso('Manda este código: '+codigo)}},vai:()=>P.comeca()});
  saida();JOGO.ligaSala?.(h)}
 const n=ativos().length,falta=JOGO.falta(n);poe('#qt',`<b>${n} de ${JOGO.max} na sala</b>${falta?'. '+falta:''}`);poe('#gente',macs(S.ps,p=>p.i===eu?'<small>você</small>':''));
 JOGO.pintaSala?.(h);if(h)$('#vai').disabled=!!falta||!!JOGO.trava?.()}
// mico sorteado, usado no fim de cada jogo
const cartaMico=(t,m)=>`<div class="card"><p>${t}</p><div class="mico">${esc(m)}</div></div>`;
const resta=()=>S.r-(performance.now()-S.em)/1e3;
// ---------- abertura: volta sozinho se a página recarregou no meio do jogo ----------
// guardado no aparelho porque o app instalado perde a sessão quando o celular o fecha em segundo plano
function abreApp(){inicio();const h=le(guarda('host')),g=le(guarda('sala')),u=(new URLSearchParams(location.search).get('s')||'').toUpperCase(),nova=(x,min)=>x&&Date.now()-x.em<min*6e4;
if(nome&&nova(h,20)&&(!u||u===h.codigo)){carrega('Voltando para a sala...');// se a sala segue viva em outra aba, deixa quieto
 setTimeout(()=>{if(saindo||peer)return;le(guarda('host'))?.em===h.em?criaSala(h.d,h.codigo):inicio()},1600)}
else if(nome&&nova(g,60)&&(!u||u===g.cod))entraSala(g.cod,true);
if(/[?&]teste\b/.test(location.search))window.STOP={get P(){return P},get S(){return S},get eu(){return eu}}}
