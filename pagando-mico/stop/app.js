// Telas do Stop e conexão entre os celulares: direto (WebRTC via PeerJS) e por servidor (linha.js), ao mesmo tempo. O primeiro que abrir vale.
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ui=$('#ui');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cofre=st=>(k,v)=>{try{if(v===undefined)return st.getItem('stop-'+k);v===null?st.removeItem('stop-'+k):st.setItem('stop-'+k,v)}catch{return null}};
let guarda=()=>null;try{guarda=cofre(localStorage)}catch{}
const le=s=>{try{return JSON.parse(s)}catch{return null}};
const VERSAO=4,PRE='pmstop1-',opts=()=>window.STOP_PEER||{};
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
let resp=[],rodResp=0;
function receber(m){recebido=performance.now();
 if(m.t==='oi'){if(S&&m.n!==S.n&&S.n>=0)faz('estado');return}
 if(m.t==='nao'){sair();return aviso(m.m,4500)}
 if(m.t==='eu'){eu=m.i;if(m.rod!==rodResp){rodResp=m.rod;const r=le(guarda('resp'));resp=r?.cod===codigo&&r.rod===m.rod?r.v:[...m.resp];if(r&&resp===r.v)envia()}else if(resp.some(Boolean))envia();return}
 if(m.t==='s'){const a=S;S={...m,em:recebido};mudou(a)}}
const manda=m=>{if(P)P.msg(P.ps.find(p=>p.i===eu),m);else if(conn?.open)conn.send(m)};
const faz=(a,x={})=>manda({t:'do',a,...x});
let envT=0;const envia=()=>{clearTimeout(envT);envT=0;faz('resp',{rod:rodResp,v:resp})},enviaJa=()=>{envT||=setTimeout(envia,200)};
function anfitriao(d){P=new Partida((i,m)=>{m=JSON.stringify(m);if(i===P?.dono)queueMicrotask(()=>P&&receber(JSON.parse(m)));else{const c=conns.get(i);if(c?.open)c.send(JSON.parse(m))}},d);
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
 const lim=setTimeout(()=>{if(peer!==p||ok||saindo)return;const det=`Versão ${VERSAO}. Servidor das salas: ${p.open?'ok':'não'}. Direto: ${motivo||'sem resposta'}. Reserva: ${l.viva?'ok':'não'}.`;if(++tentando<(S?30:3))return entraSala(cod,true);isolado(cod,det)},tentando?14e3:18e3);
 const usa=c=>{c.on('open',()=>{if(ok||peer!==p||saindo)return c.close();ok=true;conn=c;clearTimeout(lim);if(!(c instanceof Ponte))l.fecha();if(volta)aviso('Voltou!',1200);tentando=0;recebido=performance.now();guarda('sala',JSON.stringify({cod,em:Date.now()}));c.send({t:'hi',nome,tok});acorda()});c.on('data',m=>{if(conn===c)receber(m)});
  c.on('close',()=>{if(!saindo&&conn===c&&peer===p&&S)caiu()})};
 const l=linha=new Linha(cod,false,usa);let foi=false;p.on('error',e=>{motivo||=e.type});p.on('open',()=>{if(peer!==p||foi||ok)return;foi=true;usa(p.connect(PRE+cod,{reliable:true,serialization:'json'}))})}
// nenhum dos caminhos funcionou
function isolado(cod,det){sair();abre('aqua meio',`<div class="pic">${ape(1,'oh')}</div><h2>Não achei a sala ${cod}</h2><p>Confere o código e vê se o jogo está aberto na tela de quem criou.</p><p>Se estiver tudo certo, tira um print desta tela e manda para quem cuida do jogo.</p><p><small>${esc(det)}</small></p>${botao('dn','Tentar de novo','go')}${botao('vt','Voltar')}`,{dn:()=>entraSala(cod),vt:inicio})}
function caiu(){conn=null;aviso('A conexão caiu. Voltando para a sala...',9e3);tentando=0;entraSala(codigo,true)}
let bate=false;setInterval(()=>{if(!P&&conn?.open&&S&&!saindo){if((bate=!bate))manda({t:'oi'});if(performance.now()-recebido>1e4)caiu()}},1500);
// quem criou a sala costuma sair para mandar o link; na volta, a linha com o servidor pode ter morrido sem avisar
let sumiu=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){sumiu=Date.now();return}if(!S)return;acorda();if(P){if(Date.now()-sumiu>4e3)try{peer.disconnected||peer.disconnect()}catch{}religa();if(Date.now()-sumiu>4e3)linha?.religa()}});
function sair(){saindo=true;clearInterval(relogio);clearTimeout(envT);envT=0;P=null;guarda('host',null);guarda('sala',null);const cs=[...conns.values()],pv=peer,cn=conn;peer=conn=null;const li=linha;linha=null;cs.forEach(c=>c.open&&c.send({t:'nao',m:'Quem criou a sala encerrou o jogo.'}));conns.clear();setTimeout(()=>{cs.forEach(c=>c.close());cn?.close();pv?.destroy();li?.fecha()},400);S=eu=null;resp=[];rodResp=0;tela='';codigo='';inicio();try{trava?.release()}catch{}}
// ---------- telas ----------
const botao=(id,t,c='')=>`<button id="${id}" class="${c}">${t}</button>`;
let tela='';
function abre(cls,html,ev={}){ui.innerHTML=`<section class="${cls}">${html}</section>`;ui.scrollTop=0;for(const k in ev){const e=$('#'+k);if(e)e.onclick=ev[k]}}
// só troca o miolo quando mudou, para não comer o toque de ninguém
const poe=(s,h)=>{const e=$(s);if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
const carrega=(m,d='')=>{tela='';abre('aqua meio',`<div class="pic bate">${ape(1,'hm')}</div><h2>${esc(m)}</h2><p>${d}</p>${botao('volta','Cancelar')}`,{volta:sair})};
const quem=i=>S.ps.find(p=>p.i===i),sou=()=>quem(eu),ativos=()=>S.ps.filter(p=>!p.off);
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);
const nomes=is=>esc(lista(is.map(i=>i===eu?'Você':quem(i)?.n||'?')));
const saida=()=>{const b=$('#sai');if(b)b.onclick=()=>{if(b.dataset.sure)return sair();b.dataset.sure=1;b.textContent=P?'Toque de novo para encerrar a sala':'Toque de novo para sair'}};
function pegaNome(){const v=$('#nome').value.trim();if(!v){aviso('Põe o seu nome primeiro.');$('#nome').focus();return false}nome=v;guarda('nome',v);return true}
function inicio(){const cod=(new URLSearchParams(location.search).get('s')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
 const entra=`<div class="lin"><input id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Código da sala" aria-label="Código da sala" value="${cod}">${botao('entra','Entrar',cod?'go':'')}</div>`,cria=botao('cria','Criar sala',cod?'':'go');
 abre('sun',`<div class="macs">${ape(1,'ha')}${ape(2,'oh')}${ape(3,'ha')}</div><div><h1>Stop!</h1><p>Cada um no seu celular. Sai uma letra, todo mundo corre para preencher os tópicos.</p></div>
 <label>Seu nome<input id="nome" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Como a galera te chama" value="${esc(nome)}"></label>
 ${cod?entra+cria:cria+entra}
 <details><summary>Como joga</summary><p>Uma pessoa cria a sala e manda o link. De 2 a ${MAX} pessoas.</p><p>Preencheu todos os tópicos com a letra sorteada, toque em <b>STOP!</b> O resto tem ${GRACA} segundos para terminar a palavra.</p><p>Depois a galera confere junto. Resposta sem vergonha? Toque nela para contestar. Se mais da metade dos outros contestar, não vale.</p><p>Resposta só sua vale 10, repetida vale 5, e se ninguém mais respondeu vale 15. Quem terminar com menos pontos paga mico.</p></details>
 <div class="duo">${botao('som',mudo?'Ligar som':'Desligar som')}<a class="bt" href="../">Outros jogos</a></div>
 <footer>Feito pela <b>HY System</b><br>© 2026 HY System. Todos os direitos reservados.<br>Stop, versão ${VERSAO}</footer>`,
 {entra(){const c=$('#cod').value.toUpperCase().trim();if(!pegaNome())return;if(!/^[A-Z]{4}$/.test(c))return aviso('O código tem 4 letras.');entraSala(c)},cria(){if(pegaNome())criaSala()},som(){mudo=!mudo;guarda('mudo',mudo?'1':'0');$('#som').textContent=mudo?'Ligar som':'Desligar som'}});
 $('#cod').onkeydown=e=>{if(e.key==='Enter')$('#entra').click()}}
// ---------- sala ----------
const link=()=>location.origin+location.pathname+'?s='+codigo;
const macs=(ps,f=()=>'')=>ps.map(p=>`<div class="${p.off?'off':''}">${ape(p.c,'ha')}<b>${esc(p.n)}</b>${f(p)}</div>`).join('');
let meus=[];
const conf=x=>{P.ajusta(x);guarda('conf',JSON.stringify({tops:P.tops,tot:P.tot,seg:P.seg,tec:P.tec}))};
function salaTela(){const h=!!P;
 if(tela!=='sala'){tela='sala';const q=qrcode(0,'M');q.addData(link());q.make();
  const ops=(id,vs,un)=>`<div class="seg" id="${id}">${vs.map(v=>`<button data-v="${v}">${v}${un}</button>`).join('')}</div>`;
  abre('sun',`<div class="conv"><div><p>Código da sala</p><div class="cod">${codigo}</div></div><div class="qr" role="img" aria-label="QR code com o link da sala">${q.createSvgTag({scalable:true,margin:0})}</div></div>
  ${botao('chama','Mandar o link para a galera')}<p id="qt"></p><div class="gente" id="gente"></div>
  <div class="card"><h3 id="tt"></h3><div class="tags" id="tags"></div>${h?`<div class="duo">${botao('esc','Escolher')}${botao('sort','Sortear')}</div>`:''}</div>
  ${h?`<div class="card"><h3>Rodadas</h3>${ops('tot',[3,5,8],'')}<h3>Tempo de cada letra</h3>${ops('seg',[60,90,120],' s')}<h3>Teclado</h3><div class="seg dois" id="tec"><button data-v="jogo">Do jogo</button><button data-v="cel">Do celular</button></div><p><small>O do jogo não sugere palavra para ninguém.</small></p></div><p>Deixa este celular com o jogo aberto, porque a sala roda nele.</p>`:'<p id="cf"></p>'}
  ${botao('sai','Sair da sala')}<div class="pe">${h?botao('vai','Começar','go'):'<p><b>Esperando quem criou a sala começar.</b></p>'}</div>`,
  {async chama(){try{if(navigator.share)await navigator.share({title:'Stop',text:'Bora jogar Stop? Sala '+codigo,url:link()});else{await navigator.clipboard.writeText(link());aviso('Link copiado.')}}catch(e){if(e.name!=='AbortError')aviso('Manda este código: '+codigo)}},
   esc:topicosTela,vai:()=>P.comeca(),
   sort(){const g=Object.values(TOPICOS);conf({tops:mistura([...mistura(g[0]).slice(0,4),...mistura([...g[1],...g[2]]).slice(0,2)])})}});saida();
  if(h)for(const id of ['tot','seg','tec'])$$('#'+id+' button').forEach(b=>b.onclick=()=>conf({[id]:+b.dataset.v||b.dataset.v}))}
 const n=ativos().length;poe('#qt',`<b>${n} de ${MAX} na sala</b>${n<2?'. Falta pelo menos mais uma pessoa.':''}`);poe('#gente',macs(S.ps,p=>p.i===eu?'<small>você</small>':''));
 poe('#tt',S.tops.length+' tópicos');poe('#tags',S.tops.map(t=>`<span>${esc(t)}</span>`).join(''));poe('#cf',`${S.tot} rodadas de até ${S.seg} segundos.`);
 if(h){for(const id of ['tot','seg','tec'])$$('#'+id+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(S[id])));$('#vai').disabled=n<2||S.tops.length<MIN_TOP}}
function topicosTela(){tela='topicos';let sel=[...S.tops];const pad=Object.values(TOPICOS).flat();meus=[...new Set([...meus,...sel.filter(t=>!pad.includes(t))])];
 const chip=t=>`<button data-t="${esc(t)}">${esc(t)}</button>`;
 abre('aqua',`<h2>Escolha os tópicos</h2><p>Toque para pôr ou tirar. De ${MIN_TOP} a ${MAX_TOP}.</p>
 <div class="card"><h3>Criar um tópico</h3><div class="lin"><input id="novo" maxlength="32" autocomplete="off" enterkeyhint="done" placeholder="Ex.: Mania da galera" aria-label="Novo tópico">${botao('poe','Pôr','go')}</div><div class="chips" id="meus">${meus.map(chip).join('')}</div></div>
 ${Object.entries(TOPICOS).map(([g,ts])=>`<div class="card"><h3>${g}</h3><div class="chips">${ts.map(chip).join('')}</div></div>`).join('')}<div class="pe">${botao('pronto','','go')}</div>`,{pronto(){conf({tops:sel});tela='';salaTela()},poe:cria});
 const pinta=()=>{$$('.chips button').forEach(b=>b.setAttribute('aria-pressed',sel.includes(b.dataset.t)));const n=sel.length;$('#pronto').disabled=n<MIN_TOP;$('#pronto').textContent=n<MIN_TOP?'Escolha pelo menos '+MIN_TOP:`Pronto, ${n} tópicos`};
 const cheio=()=>sel.length>=MAX_TOP&&(aviso('Já tem '+MAX_TOP+' tópicos. Tira um antes.'),true);
 function cria(){const i=$('#novo'),t=i.value.trim();if(!t)return i.focus();const igual=[...pad,...meus].find(x=>chave(x)===chave(t))||t;if(!sel.includes(igual)){if(cheio())return;sel.push(igual)}if(!pad.includes(igual)&&!meus.includes(igual)){meus.push(igual);$('#meus').insertAdjacentHTML('beforeend',chip(igual))}i.value='';pinta()}
 $('#novo').onkeydown=e=>{if(e.key==='Enter')cria()};
 ui.firstChild.addEventListener('click',e=>{const t=e.target.closest('[data-t]')?.dataset.t;if(!t)return;if(sel.includes(t))sel=sel.filter(x=>x!==t);else if(!cheio())sel.push(t);toca.tic();pinta()});pinta()}
// ---------- rodada ----------
const resta=()=>S.r-(performance.now()-S.em)/1e3;
let gira=0;
function letraTela(){tela='letra';abre('pink meio',`<p><b>Rodada ${S.rod} de ${S.tot}</b></p><p>A letra é</p><div class="letrao" id="lt">?</div><p>${S.tops.map(esc).join(', ')}</p>`);
 clearInterval(gira);let ult='';gira=setInterval(()=>{const e=$('#lt');if(!e||S?.f!=='letra')return clearInterval(gira);if(resta()>1.5){let l;do l=LETRAS[Math.floor(Math.random()*LETRAS.length)];while(l===ult);e.textContent=ult=l;toca.tic()}else{e.textContent=S.letra;e.classList.add('bum');toca.ok();treme(60);clearInterval(gira)}},90)}
// teclado do próprio jogo: é o único jeito garantido de ninguém receber sugestão de palavra
const teclas=['QWERTYUIOP','ASDFGHJKLÇ','ZXCVBNM'].map((r,i)=>`<div>${[...r].map(l=>`<button data-t="${l}"><b>${l}</b></button>`).join('')}${i===2?'<button data-t="apaga" class="ap" aria-label="Apagar"><b>⌫</b></button>':''}</div>`).join('')+'<div><button data-t=" " class="es"><b>espaço</b></button><button data-t="prox" class="px"><b>Próximo</b></button></div>';
let ativo=0;
function jogoTela(){if(tela!=='jogo'){tela='jogo';const proprio=S.tec==='jogo'&&matchMedia('(pointer:coarse)').matches;
  abre('jogo',`<div class="barra"><div class="bl">${S.letra}</div><div class="rel" id="rel" role="timer"></div><div class="ct" id="ct"></div></div><div class="quem" id="pr"></div>
  <div class="campos">${S.tops.map((t,k)=>`<label data-k="${k}"><span>${esc(t)}</span>${proprio?'<div class="tx"></div>':`<input maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false" writingsuggestions="false" enterkeyhint="next" value="${esc(resp[k]||'')}">`}</label>`).join('')}${botao('sai','Sair da sala')}</div><div class="rod">${botao('stop','STOP!','hot')}</div>${proprio?`<div class="tec">${teclas}</div>`:''}`);saida();
  // vale no encostar do dedo e não tira o foco, para o teclado não fechar e o botão não fugir
  const st=$('#stop'),para=()=>{if(!st.disabled&&S?.f==='jogo'){envia();faz('stop')}};st.onpointerdown=e=>{e.preventDefault();para()};st.onclick=para;
  const ls=$$('.campos label'),n=S.tops.length,poeR=(k,v)=>{resp[k]=v;for(let j=0;j<k;j++)resp[j]??='';guarda('resp',JSON.stringify({cod:codigo,rod:rodResp,v:resp}));pintaCampos();enviaJa()},
   mostra=k=>ls[k].isConnected&&ls[k].scrollIntoView({block:'center',behavior:'smooth'}),proximo=k=>{for(let j=1;j<=n;j++){const q=(k+j)%n;if(q!==k&&!comeca(resp[q],S.letra))return q}return -1};
  if(proprio){const vai=k=>{ativo=k;pintaCampos();mostra(k)};ls.forEach((l,k)=>l.onclick=()=>vai(k));
   let rep=0;const solta=()=>clearInterval(rep),apaga=()=>poeR(ativo,(resp[ativo]||'').slice(0,-1)),tc=$('.tec');
   tc.onpointerdown=e=>{e.preventDefault();const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t,v=resp[ativo]||'';treme(8);b.classList.add('ap1');setTimeout(()=>b.classList.remove('ap1'),110);solta();
     if(t==='apaga'){apaga();const ini=performance.now();rep=setInterval(()=>performance.now()-ini>380&&apaga(),70)}
     else if(t==='prox'){const q=proximo(ativo);if(q>=0)vai(q)}
     else if(v.length<40&&!(t===' '&&(!v||v.endsWith(' '))))poeR(ativo,v+(v?t.toLowerCase():t))};
   tc.onpointerup=tc.onpointercancel=tc.onpointerleave=solta;tc.oncontextmenu=e=>e.preventDefault();
   vai(Math.max(0,comeca(resp[0],S.letra)?proximo(0):0))}
  else{const is=$$('.campos input');is.forEach((e,k)=>{e.oninput=()=>poeR(k,e.value);e.onfocus=()=>setTimeout(()=>mostra(k),250);
    e.onkeydown=x=>{if(x.key!=='Enter')return;x.preventDefault();is[proximo(k)]?.focus()}});is[0].focus({preventScroll:true})}}
 poe('#pr',ativos().filter(p=>p.i!==eu).map(p=>`<span><i style="background:${COL[p.c]}"></i>${esc(p.n)} ${p.ch}/${S.tops.length}</span>`).join(''));pintaCampos();pintaRel()}
function pintaCampos(){let n=0;$$('.campos label').forEach((l,k)=>{const v=resp[k]||'',b=comeca(v,S.letra);n+=b;const x=l.querySelector('.tx');if(x)x.textContent=v;l.className=(x&&k===ativo?'at ':'')+(b?'ok':v.trim()&&limpa(v)[0]!==S.letra.toLowerCase()&&limpa(v).length>2?'erro':'')});
 const b=$('#stop'),t=S.tops.length;b.disabled=n<t||S.f!=='jogo';b.textContent=n<t?(t-n>1?`Faltam ${t-n}`:'Falta 1'):'STOP!';$('#ct').textContent=n+'/'+t;b.classList.toggle('bate',n===t&&S.f==='jogo')}
let ultS=-1;
function pintaRel(){const e=$('#rel');if(!e||!S)return;const s=Math.max(0,Math.ceil(resta()));if(S.f==='jogo'){e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');e.classList.toggle('fim',s<=10);if(s!==ultS&&s<=5&&s>0)toca.tic()}
 else if(S.f==='parou')e.innerHTML=S.parou!=null?`<small>${S.parou===eu?'Você parou!':esc(quem(S.parou)?.n||'')+' parou!'}</small>${s}`:'Tempo!';ultS=s}
setInterval(()=>{if(!S)return;if(tela==='jogo')pintaRel();if(tela.startsWith('conf')){const e=$('#cr');if(e)e.style.width=Math.max(0,resta()/T_CONFERE*100)+'%'}},200);
// ---------- conferência ----------
function confTela(){const c=S.cf,id='conf'+S.rod+'-'+c.k;
 if(tela!==id){if(!tela.startsWith('conf'))document.activeElement?.blur();tela=id;
  abre('aqua',`<div class="tempo"><i id="cr"></i></div><div><p>Letra ${S.letra}, tópico ${c.k+1} de ${S.tops.length}</p><h2>${esc(S.tops[c.k])}</h2></div>
  <div class="resps">${c.gs.map((g,j)=>`<button data-j="${j}" ${g.letra||g.is.includes(eu)?'disabled':''}><span><b>${esc(g.txt)}</b><small>${nomes(g.is)}</small><small class="ct"></small></span><i></i></button>`).join('')||'<p><b>Ninguém escreveu nada. Que vergonha.</b></p>'}</div>
  ${c.vazios.length?`<p>Em branco: ${nomes(c.vazios)}</p>`:''}<p>Não concorda? Toque na resposta para contestar.</p><div class="pe">${botao('prox','','go')}</div>`,
  {prox(){const b=$('#prox');b.disabled=true;faz('ok',{k:S.cf.k})}});
  $$('.resps button').forEach(b=>b.onclick=()=>{const g=S.cf?.gs[b.dataset.j];if(g){nota(260,.08);faz('contra',{k:S.cf.k,c:g.c})}})}
 $$('.resps button').forEach((b,j)=>{const g=c.gs[j],ruim=g.letra||g.fora;b.classList.toggle('ruim',!!ruim);b.setAttribute('aria-pressed',g.contra.includes(eu));b.querySelector('i').textContent=g.pts;
  b.querySelector('.ct').textContent=g.letra?'Não é com '+S.letra:g.fora?'A galera derrubou':g.contra.length?`Contestada: ${g.contra.length} de ${g.precisa}`:''});
 const b=$('#prox'),a=ativos(),n=a.filter(p=>p.ok).length,ok=sou()?.ok;b.disabled=!!ok;b.textContent=ok?`Esperando a galera (${n}/${a.length})`:(c.k+1<S.tops.length?'Próximo tópico':'Ver o placar')+(n?` (${n}/${a.length})`:'')}
const ranking=()=>{const o=[...S.ps].sort((a,b)=>b.pts-a.pts);return `<ol class="rank">${o.map(p=>`<li class="${p.i===eu?'eu':''} ${p.off?'off':''}"><b>${o.findIndex(q=>q.pts===p.pts)+1}º</b><span class="m">${ape(p.c,p.pts===o[0].pts?'ha':p.pts===o.at(-1).pts?'oh':'ok')}</span><span>${esc(p.n)}<small>${p.off?'saiu':'+'+p.rd+' nesta rodada'}</small></span><b>${p.pts}</b></li>`).join('')}</ol>`};
function placarTela(){if(tela!=='placar'){tela='placar';toca.ok();abre('sun',`<div><p>Rodada ${S.rod} de ${S.tot}</p><h2>Placar</h2></div><div id="rk"></div>${botao('sai','Sair da sala')}<div class="pe">${botao('prox','Próxima letra','go')}</div>`,{prox:()=>faz('prox')});saida()}poe('#rk',ranking())}
function fimTela(){const ms=S.micos||[],meu=ms.find(m=>m[0]===eu),ma=Math.max(...S.ps.map(p=>p.pts)),v=S.ps.filter(p=>p.pts===ma);
 if(tela!=='fim'){tela='fim';guarda('resp',null);meu?toca.ruim():toca.ok();
  abre(meu?'pink':'sun',`<div class="pic pula">${ape(v[0].c,'ha',2)}</div><h2>${!ms.length?'Empate geral!':v.length>1?'Empate no topo: '+nomes(v.map(p=>p.i)):v[0].i===eu?'Você ganhou!':esc(v[0].n)+' ganhou!'}</h2>
  ${meu?`<div class="card"><p>Você ficou em último. O seu mico é:</p><div class="mico">${esc(meu[1])}</div></div>`:''}${ms.filter(m=>m!==meu).map(([i,m])=>`<div class="card"><p>Mico para ${esc(quem(i)?.n||'?')}:</p><div class="mico">${esc(m)}</div></div>`).join('')}
  <div id="rk"></div>${botao('sai','Sair da sala')}<div class="pe">${P?botao('denovo','Jogar de novo','go'):'<p><b>Quem criou a sala pode começar outra.</b></p>'}</div>`,{denovo:()=>P.lobby()});saida()}poe('#rk',ranking())}
function mudou(a){const f=S.f;if(eu==null||!sou())return;
 if(f==='parou'&&a?.f==='jogo'){envia();toca.stop()}
 if(f==='lobby'){if(tela==='topicos')return;return salaTela()}
 if(f==='letra'){if(a?.f!=='letra'||a.rod!==S.rod)letraTela();return}
 if(f==='jogo'||f==='parou')return jogoTela();
 if(f==='confere')return confTela();if(f==='placar')return placarTela();if(f==='fim')return fimTela()}
// ---------- abertura: volta sozinho se a página recarregou no meio do jogo ----------
// guardado no aparelho porque o app instalado perde a sessão quando o celular o fecha em segundo plano
inicio();{const h=le(guarda('host')),g=le(guarda('sala')),u=(new URLSearchParams(location.search).get('s')||'').toUpperCase(),nova=(x,min)=>x&&Date.now()-x.em<min*6e4;
if(nome&&nova(h,20)&&(!u||u===h.codigo)){carrega('Voltando para a sala...');// se a sala segue viva em outra aba, deixa quieto
 setTimeout(()=>{if(saindo||peer)return;le(guarda('host'))?.em===h.em?criaSala(h.d,h.codigo):inicio()},1600)}
else if(nome&&nova(g,60)&&(!u||u===g.cod))entraSala(g.cod,true)}
if(/[?&]teste\b/.test(location.search))window.STOP={get P(){return P},get S(){return S},get eu(){return eu}};
}
