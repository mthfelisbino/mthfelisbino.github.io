// Telas, controles, desenho do jogo e conexão entre os celulares (WebRTC via PeerJS).
{
const $=s=>document.querySelector(s),ui=$('#ui'),hud=$('#hud'),tela=$('#tela'),cx=tela.getContext('2d');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const guarda=(k,v)=>{try{if(v===undefined)return localStorage.getItem('fw-'+k);localStorage.setItem('fw-'+k,v)}catch{return null}};
const ONLINE=typeof RTCPeerConnection!=='undefined'&&typeof Peer!=='undefined'&&!/claude/.test(location.hostname),SITE='https://mthfelisbino.github.io/fura-wod/',PRE='furawod1-';
let nome=guarda('nome')||'',mudo=guarda('mudo')==='1',tok=null;try{tok=sessionStorage.getItem('fw-tok')||Math.random().toString(36).slice(2);sessionStorage.setItem('fw-tok',tok)}catch{tok=Math.random().toString(36).slice(2)}
// ---------- som e avisos ----------
let ac;const liga=()=>{try{ac??=new (window.AudioContext||webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}};addEventListener('pointerdown',liga,true);
function nota(f,t=.1,v=.06,tipo='square',ate=f,d=0){if(mudo||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+d;o.type=tipo;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(ate,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+t)}
const som=k=>k===1?nota(620,.09,.06,'triangle',900):k===2?nota(240,.04,.03,'triangle'):nota(170,.2,.05,'sawtooth',90);
const toca={ok(){[523,659,784].forEach((f,i)=>nota(f,.14,.06,'triangle',f,i*.09))},sino(){[0,.25,.5].forEach(d=>nota(1050,.4,.09,'triangle',1000,d))},morte(){nota(300,.6,.1,'sawtooth',50)},sab(){nota(700,.35,.05,'square',400);nota(700,.35,.05,'square',400,.4)}};
let avT;const aviso=m=>{const a=$('#aviso');a.textContent=m;a.classList.add('on');clearTimeout(avT);avT=setTimeout(()=>a.classList.remove('on'),2800)};
const fotos={};function foto(c,o={}){const k=c+JSON.stringify(o);if(!fotos[k]){const e=document.createElement('canvas');e.width=e.height=160;const g=e.getContext('2d');g.scale(2.2,2.2);macaco(g,36,o.morto?52:67,CORES[c],{dir:1,...o});fotos[k]=e.toDataURL()}return `<img src="${fotos[k]}" alt="">`}
let trava;const acorda=async()=>{try{if(!trava||trava.released)trava=await navigator.wakeLock.request('screen')}catch{}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)acorda()});
// ---------- conexão ----------
let P=null,peer=null,conn=null,conns=new Map(),codigo='',S=null,eu=null,relogio=0,recebido=0,tentando=0,saindo=false;
const opts=()=>window.FURAWOD_PEER||{};
function receber(m){recebido=performance.now();
 if(m.t==='nao'){sair();return aviso(m.m)}
 if(m.t==='eu'){const antes=eu;eu={...m,pronto:recebido+m.espera*1e3,sabPronto:recebido+m.sabEspera*1e3};if(antes&&antes.vivo&&!eu.vivo)fechaMissao();return pintaHud()}
 if(m.t==='s'){const a=S;S={...m,em:recebido};return mudou(a)}
 if(m.t==='tp'){eu_.x=m.x;eu_.y=m.y;eu_.e=m.e;for(const k in outros)delete outros[k];return}
 if(m.t==='p'){if(m.e===eu_.e)for(const [i,x,y,d,mv] of m.l){const o=outros[i]??={x,y};o.ax=x;o.ay=y;o.d=d;o.m=mv;if(Math.hypot(o.x-x,o.y-y)>260){o.x=x;o.y=y}}return}
 if(m.t==='av')return aviso(m.m);
 if(m.t==='quebrou'){fechaMissao();toca.morte();try{navigator.vibrate?.([120,60,200])}catch{}const q=quem(m.por);morte={por:q,ate:performance.now()+3800};return pintaMorte()}}
const manda=m=>{if(P)P.msg(P.ps.find(p=>p.i===eu?.i),m);else if(conn?.open)conn.send(m)};
const faz=(a,x={})=>manda({t:'do',a,...x});
function anfitriao(){P=new Partida((i,m)=>{m=JSON.stringify(m);if(i===0)queueMicrotask(()=>P&&receber(JSON.parse(m)));else{const c=conns.get(i);if(c?.open)c.send(JSON.parse(m))}});P.entra(nome,tok);
 let u=performance.now();relogio=setInterval(()=>{const n=performance.now();P.tick(Math.min(1.5,(n-u)/1e3));u=n;for(const [i,c] of conns)if(n-c.visto>9e3){conns.delete(i);const p=P.ps.find(q=>q.i===i);if(p)P.sai(p);c.close()}},33);acorda()}
function criaSala(n=0){saindo=false;carrega('Abrindo a box...');codigo=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVXZ'[Math.floor(Math.random()*22)]).join('');
 const p=peer=new Peer(PRE+codigo,opts());let abriu=false;const lim=setTimeout(()=>{if(!abriu&&peer===p){sair();aviso('Não deu para abrir a sala. Confere a internet e tenta de novo.')}},15e3);
 p.on('open',()=>{clearTimeout(lim);if(!abriu&&peer===p){abriu=true;anfitriao()}});p.on('disconnected',()=>{if(!saindo&&peer===p)setTimeout(()=>{try{!p.destroyed&&p.disconnected&&p.reconnect()}catch{}},1500)});
 p.on('error',e=>{if(abriu||peer!==p)return;clearTimeout(lim);if(e.type==='unavailable-id'&&n<4){p.destroy();return criaSala(n+1)}sair();aviso('Não deu para abrir a sala. Confere a internet e tenta de novo.')});
 p.on('connection',c=>{let eu2=null;c.visto=performance.now();c.on('data',m=>{c.visto=performance.now();if(!P||!m||typeof m!=='object')return;
   if(m.t==='hi'){const j=typeof m.tok==='string'&&P.ps.find(q=>q.tok===m.tok);if(j){const v=conns.get(j.i);conns.set(j.i,c);if(v&&v!==c)v.close()}
    else conns.set(P.prox,c);const id=j?j.i:P.prox,r=P.entra(m.nome,String(m.tok),false);if(typeof r==='string'){conns.delete(id);c.send({t:'nao',m:r});setTimeout(()=>c.close(),800)}else eu2=r}
   else if(eu2&&conns.get(eu2.i)===c)P.msg(eu2,m)});
  c.on('close',()=>{if(eu2&&P&&conns.get(eu2.i)===c){conns.delete(eu2.i);P.sai(eu2)}})})}
function entraSala(cod,volta){saindo=false;codigo=cod;if(!volta)carrega('Procurando a sala '+cod+'...');peer?.destroy();const p=peer=new Peer(opts());let ok=false;
 const falha=m=>{if(peer!==p||ok||saindo)return;clearTimeout(lim);if(volta&&++tentando<12)return void setTimeout(()=>{if(!saindo&&peer===p)entraSala(cod,true)},2500);sair();aviso(m)};
 const lim=setTimeout(()=>falha('Não deu para conectar nessa sala. Tenta todo mundo no mesmo Wi-Fi.'),14e3);
 p.on('error',e=>falha(e.type==='peer-unavailable'?'Não achei a sala '+cod+'. Confere o código.':'Sem conexão com o servidor das salas. Tenta de novo.'));
 p.on('open',()=>{if(peer!==p||conn&&conn.p===p)return;const c=conn=p.connect(PRE+cod,{reliable:true,serialization:'json'});c.p=p;
  c.on('open',()=>{ok=true;clearTimeout(lim);tentando=0;recebido=performance.now();c.send({t:'hi',nome,tok});acorda()});c.on('data',m=>{if(conn===c)receber(m)});
  c.on('close',()=>{if(!saindo&&conn===c&&peer===p&&S)caiu()})})}
function caiu(){conn=null;aviso('A conexão caiu. Voltando para a sala...');tentando=0;entraSala(codigo,true)}
setInterval(()=>{if(!P&&conn?.open&&S&&!saindo){manda({t:'oi'});if(performance.now()-recebido>8e3)caiu()}},1500);
function sair(){saindo=true;clearInterval(relogio);P=null;const cs=[...conns.values()],pv=peer;peer=null;cs.forEach(c=>c.open&&c.send({t:'nao',m:'Quem criou a sala encerrou a partida.'}));conns.clear();setTimeout(()=>{cs.forEach(c=>c.close());pv?.destroy()},400);conn?.close();conn=null;S=null;eu=null;morte=null;codigo='';fechaMissao();hud.hidden=true;inicio();try{trava?.release()}catch{}}
// ---------- telas ----------
const botao=(id,t,c='')=>`<button id="${id}" class="${c}">${t}</button>`;
function abre(cls,html,ev={}){ui.innerHTML=`<section class="${cls}">${html}</section>`;ui.scrollTop=0;for(const k in ev){const e=$('#'+k);if(e)e.onclick=ev[k]}}
const carrega=m=>abre('aqua',`<div style="margin:auto"><h2>${esc(m)}</h2></div>${botao('volta','Cancelar')}`,{volta:sair});
function cena(){const c=$('.cena');if(!c)return;const w=c.clientWidth,h=c.clientHeight,k=Math.min(devicePixelRatio||1,2),g=c.getContext('2d');c.width=w*k;c.height=h*k;g.scale(k,k);g.fillStyle='#4a2a63';g.fillRect(0,0,w,h);for(let y=0;y<h*.62;y+=26)for(let x=-(y/26%2)*30;x<w;x+=60)rr(g,x+2,y+2,56,22,3,'#54316f');
 const ch=h*.74;g.fillStyle='#2b1240';g.fillRect(0,ch,w,h);g.fillStyle=ROSA;g.fillRect(0,ch-9,w,9);const m=w/2;for(const x of [m-190,m,m+190])rr(g,x-6,14,12,ch-14,2,'#e8e8ee');rr(g,m-196,20,392,9,3,'#e8e8ee');rr(g,m-196,h*.3,392,7,3,'#c9ccd6');
 g.save();g.translate(m-150,ch-32);g.scale(1.1,1.1);EQP.anilhas(g,50,50);g.restore();kettle(g,m+155,h*.88,1.7,SOL);halter(g,m-160,h*.93,1.6);
 const e=h/150;macaco(g,m-88*e*.8,h*.86,CORES[1],{esc:e*1.05,dir:1,t:0});macaco(g,m+88*e*.8,h*.86,CORES[7],{esc:e*1.05,dir:-1,t:0});macaco(g,m,h*.95,CORES[5],{esc:e*1.4,dir:1,t:0,cara:'mau'})}
function inicio(){const cod=(new URLSearchParams(location.search).get('s')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);hud.hidden=true;
 abre('aqua',`<canvas class="cena"></canvas><div><h1>Fura-WOD</h1><p>Tem um impostor na box. Façam o treino e descubram quem é antes que ele quebre todo mundo.</p></div>
 <label>Seu nome<input id="nome" maxlength="12" autocomplete="off" placeholder="Como a galera te chama" value="${esc(nome)}"></label>
 ${ONLINE?`<div class="lin"><input id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="Código da sala" aria-label="Código da sala" value="${esc(cod)}">${botao('entra','Entrar',cod?'hot':'')}</div>${botao('cria','Criar sala','go')}`:`<p>Aqui dá para treinar com os bots. Para jogar com a galera, cada um no seu celular, abre <a href="${SITE}">a versão aberta</a>.</p>`}
 ${botao('solo','Treinar com bots')}
 <details><summary>Como joga</summary><p><b>Galera:</b> faça as missões do treino espalhadas pela box. Fechou todas, a galera ganha.</p><p><b>Fura-WOD:</b> finja que treina, quebre os outros quando ninguém estiver olhando, apague a luz e dispare o cronômetro. Os dutos levam de uma sala à outra.</p><p>Achou alguém quebrado? Toque em <b>No rep!</b> e todo mundo vota em quem sai. O sino no salão também chama reunião, uma vez por pessoa. Quem perder paga um mico.</p><p>De 4 a 10 jogadores, e os bots completam a sala. Quem está quebrado fica quieto!</p></details>
 <footer>Feito pela <b>HY System</b><br>© 2026 HY System. Todos os direitos reservados.</footer>`,
 {entra(){const c=$('#cod').value.toUpperCase().trim();if(!pegaNome())return;if(!/^[A-Z]{4}$/.test(c))return aviso('O código tem 4 letras.');entraSala(c)},cria(){if(pegaNome())criaSala()},solo(){if(!pegaNome('Atleta'))return;codigo='';saindo=false;anfitriao();for(let i=0;i<5;i++)P.addBot()}});cena()}
function pegaNome(pad){const v=$('#nome').value.trim()||pad;if(!v){aviso('Põe o seu nome primeiro.');$('#nome').focus();return false}nome=v;guarda('nome',v);return true}
const link=()=>location.origin+location.pathname+'?s='+codigo;
function salaTela(){hud.hidden=true;const h=!!P,n=S.ps.length;let qr='';if(codigo){const q=qrcode(0,'M');q.addData(link());q.make();qr=q.createSvgTag({scalable:true,margin:0})}
 abre('sun',`${codigo?`<div class="conv"><div><p>Código da sala</p><div class="cod">${codigo}</div></div><div class="qr" role="img" aria-label="QR code com o link da sala">${qr}</div></div>${botao('chama','Mandar o link para a galera')}`:'<h2>Treino com bots</h2>'}
 <p><b>${n} de 10 na box</b>${n<4?'. Precisa de pelo menos 4, e os bots completam.':n>8?'. Vão ser 2 impostores.':'. Vai ser 1 impostor.'}</p>
 <div class="gente">${S.ps.map(p=>`<div>${foto(p.c)}${esc(p.n)}${p.bot?' (bot)':p.i===eu?.i?' (você)':''}</div>`).join('')}</div>
 ${h?`<div class="duo">${botao('menos','Tirar bot')}${botao('mais','Pôr bot')}</div>${botao('vai','Começar o WOD','go')}${codigo?'<p>Deixa este celular com a tela ligada e o jogo aberto, porque a sala roda nele.</p>':''}`:'<p>Esperando quem criou a sala começar.</p>'}${botao('sai','Sair da sala')}`,
 {chama:async()=>{const d={title:'Fura-WOD',text:'Entra na minha sala do Fura-WOD: '+codigo,url:link()};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(link());aviso('Link copiado.')}}catch(e){if(e.name!=='AbortError')aviso('Manda este código: '+codigo)}},menos:()=>P.tiraBot(),mais:()=>P.addBot(),vai:()=>P.comeca(),sai:sair});if(h){$('#vai').disabled=n<4;$('#mais').disabled=n>9;$('#menos').disabled=!S.ps.some(p=>p.bot)}}
let morte=null,papelT=0;const quem=i=>S?.ps.find(p=>p.i===i);
function pintaMorte(){if(!morte)return;abre('veu',`<h2>Quebraram você!</h2><div class="gente" style="grid-template-columns:1fr 1fr"><div>${foto(morte.por?.c??0,{cara:'mau'})}${esc(morte.por?.n||'')}</div><div>${foto(quem(eu.i).c,{morto:true})}Você</div></div><p>Fica quieto e não conta para ninguém. Você ainda pode terminar as suas missões como fantasma.</p>`);setTimeout(()=>{if(morte){morte=null;if(S?.f==='jogo')ui.innerHTML=''}},3900)}
function mudou(a){if(!eu)return;const f=S.f;if(a?.f!==f){fechaMissao();mapaOn=false}
 if(f==='lobby')return salaTela();
 if(f==='jogo'){hud.hidden=false;if(a?.f==='lobby'||(!a&&!morte)){const c=eu.furas.filter(i=>i!==eu.i).map(quem);abre(eu.fura?'veu':'veu',`<h2>${eu.fura?'Você é o Fura-WOD':'Você é da galera'}</h2><div style="width:170px">${foto(quem(eu.i).c,eu.fura?{cara:'mau'}:{}).replace('<img','<img style="width:170px"')}</div><p>${eu.fura?'Finja que treina e quebre todo mundo sem ninguém ver.'+(c.length?' Seu parceiro é '+esc(c.map(p=>p.n).join(' e '))+'.':''):'Faça as suas missões e desconfie de quem não sua.'}</p>`);toca.ok();clearTimeout(papelT);papelT=setTimeout(()=>{if(S?.f==='jogo'&&!morte)ui.innerHTML=''},4200)}else if(a.f!=='jogo'&&!morte)ui.innerHTML='';
  if(S.sab&&!a?.sab)toca.sab();if(missao&&CONS[missao.k]&&S.sab?.k!==missao.k)fechaMissao();return pintaHud()}
 hud.hidden=true;clearTimeout(papelT);morte=null;
 if(f==='reu'){if(a?.f!=='reu'){escolha=null;toca.sino();abreReu()}return pintaReu(a?.f==='reu'?a:null)}
 if(f==='fora'&&a?.f!=='fora')return foraTela();if(f==='fim'&&a?.f!=='fim')return fimTela()}
let escolha=null;
function abreReu(){const r=S.reu,p=quem(r.por),v=r.corpo!=null&&quem(r.corpo);abre('sun',`<div><h2>${v?'No rep!':'Reunião no sino!'}</h2><p>${v?`${esc(p.n)} achou ${esc(v.n)} no chão. Lugar: ${esc(r.sala)}.`:`${esc(p.n)} chamou todo mundo.`} <b id="rt"></b></p></div><div class="votos"></div><div class="duo" id="bv">${botao('pula','Pular voto')}${botao('vota','Votar','go')}</div><p id="vs"></p><div class="papo" aria-live="polite"></div><div class="lin" id="pc"><input id="msg" maxlength="90" autocomplete="off" placeholder="Escreva para a galera" aria-label="Mensagem">${botao('env','Enviar')}</div>`,
 {pula:()=>faz('voto',{v:-1}),vota:()=>{if(escolha!=null)faz('voto',{v:escolha})},env:falar});$('#msg').onkeydown=e=>{if(e.key==='Enter')falar()}}
const falar=()=>{const i=$('#msg');if(i.value.trim())faz('chat',{m:i.value});i.value=''};
function pintaReu(){const r=S.reu,votei=r.ja.includes(eu.i),pode=eu.vivo&&!votei;$('.votos').innerHTML=S.ps.map(p=>`<button data-i="${p.i}" class="${p.v?'':'m'}" aria-pressed="${escolha===p.i}" ${p.v&&pode&&p.i!==eu.i?'':'disabled'} style="${p.v?'opacity:1':''}">${foto(p.c,p.v?{}:{morto:true})}<span>${esc(p.n)}<small>${!p.v?'fora':r.ja.includes(p.i)?'já votou':p.i===eu.i?'você':eu.furas.includes(p.i)?'Fura-WOD':''}</small></span></button>`).join('');
 document.querySelectorAll('.votos button').forEach(b=>b.onclick=()=>{escolha=+b.dataset.i;pintaReu()});$('#bv').hidden=!pode;$('#vota').disabled=escolha==null;if(escolha!=null)$('#vota').textContent='Votar em '+quem(escolha).n;$('#pc').hidden=!eu.vivo;$('#vs').hidden=pode;$('#vs').textContent=!eu.vivo?'Você está fora, então só assiste. Boca fechada!':'Voto feito. Esperando a galera.';
 const c=$('.papo'),h=r.chat.map(([i,m])=>`<p><b style="color:${escuro(CORES[quem(i)?.c??0],.62)}">${esc(quem(i)?.n||'?')}:</b> ${esc(m)}</p>`).join('')||'<p>Quem foi? Discutam aí!</p>';if(c.dataset.n!==String(r.chat.length)){c.dataset.n=r.chat.length;c.innerHTML=h;c.scrollTop=1e6}}
function foraTela(){const r=S.fora,p=r.id!=null&&quem(r.id),L={};r.votos.forEach(([a,b])=>(L[b]??=[]).push(quem(a)?.n));
 abre('veu',`${p?`<div style="width:150px">${foto(p.c,r.era?{cara:'mau'}:{}).replace('<img','<img style="width:150px"')}</div><h2>${esc(p.n)} foi expulso da box</h2><p class="big" style="font-size:24px">${r.era?'Era o Fura-WOD!':'Não era o Fura-WOD.'}</p>`:`<h2>${r.empate?'Deu empate':'Ninguém foi expulso'}</h2><p>O Fura-WOD continua entre vocês.</p>`}<div class="micos">${Object.entries(L).map(([i,n])=>`<p><b>${+i<0?'Pularam':'Em '+esc(quem(+i)?.n)}:</b> ${esc(n.join(', '))}</p>`).join('')}</div>`);r.era?toca.ok():nota(200,.5,.06,'triangle',110)}
function fimTela(){const r=S.fim,g=(r.v==='fura')===eu.fura,meu=r.micos.find(m=>m[0]===eu.i),o=r.micos.filter(m=>m[0]!==eu.i);g?toca.ok():toca.morte();
 abre(g?'aqua':'pink',`<div><h2>${r.v==='fura'?'O Fura-WOD ganhou':'A galera ganhou'}</h2><p>${esc(r.porque)}</p></div><div class="gente" style="grid-template-columns:repeat(${r.furas.length},110px);justify-content:center">${r.furas.map(quem).filter(Boolean).map(p=>`<div>${foto(p.c,{cara:'mau'})}${esc(p.n)}<br>era o Fura-WOD</div>`).join('')}</div>
 ${meu?`<div class="mico"><p>Você perdeu. O seu mico é:</p><p class="big">${esc(meu[1])}</p></div>`:'<div class="mico"><p class="big">Você se livrou do mico!</p></div>'}${o.length?`<div class="micos">${o.map(([i,m])=>`<p><b>${esc(quem(i)?.n||'?')}:</b> ${esc(m)}</p>`).join('')}</div>`:''}
 ${P?botao('denovo','Jogar de novo','go'):'<p>Quem criou a sala pode começar outra.</p>'}${botao('sai','Sair da sala')}`,{denovo:()=>P.lobby(),sai:sair})}
// ---------- missão aberta ----------
let missao=null;const mc=$('#missao canvas'),mg=mc.getContext('2d');
function abreMissao(k){const c=!!CONS[k],o=CONS[k]||EST[k],M=MISSOES[k];missao={k,t:0,fim:0};const este=missao;missao.j=M.f(()=>{if(este.fim)return;este.fim=.75;toca.ok()},som);missao.manda=()=>faz(c?'conserta':'tar',{k});$('#missao b').textContent=o.n;$('#missao p').textContent=M.h;$('#missao').hidden=false;para()}
function fechaMissao(){missao=null;$('#missao').hidden=true}$('#fecham').onclick=fechaMissao;
const pos=e=>{const r=mc.getBoundingClientRect();return[(e.clientX-r.left)/r.width*320,(e.clientY-r.top)/r.height*320]};
mc.onpointerdown=e=>{e.preventDefault();try{mc.setPointerCapture(e.pointerId)}catch{}if(missao&&!missao.fim)missao.j.p?.(...pos(e))};mc.onpointermove=e=>{if(missao&&!missao.fim)missao.j.m?.(...pos(e))};mc.onpointerup=mc.onpointercancel=()=>{if(missao&&!missao.fim)missao.j.s?.()};
function pintaMissao(dt){const m=missao,k=Math.min(devicePixelRatio||1,2),w=Math.round(mc.clientWidth*k);if(mc.width!==w){mc.width=mc.height=w}mg.setTransform(w/320,0,0,w/320,0,0);m.t+=dt;m.j.d(mg,m.t,m.fim?0:dt);if(m.fim){mg.fillStyle='#2fd0c8dd';mg.fillRect(0,0,320,320);txt(mg,'Feito!',160,160,64);m.fim-=dt;if(m.fim<=0){m.manda();if(missao===m)fechaMissao()}}}
// ---------- controles ----------
const eu_={x:0,y:0,d:1,m:0,e:-1},outros={},tecla={};let dedo=null,mapaOn=false,listaOn=true;const para=()=>{dedo=null;for(const k in tecla)delete tecla[k]};
tela.onpointerdown=e=>{if(S?.f!=='jogo')return;if(mapaOn){mapaOn=false;return}if(dedo)return;dedo={id:e.pointerId,x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY};try{tela.setPointerCapture(e.pointerId)}catch{}};
tela.onpointermove=e=>{if(dedo?.id===e.pointerId){dedo.a=e.clientX;dedo.b=e.clientY;const d=Math.hypot(dedo.a-dedo.x,dedo.b-dedo.y);if(d>60){dedo.x+=(dedo.a-dedo.x)*(1-60/d);dedo.y+=(dedo.b-dedo.y)*(1-60/d)}}};
tela.onpointerup=tela.onpointercancel=e=>{if(dedo?.id===e.pointerId)dedo=null};
addEventListener('keydown',e=>{if(/INPUT/.test(document.activeElement?.tagName))return;const k=e.key.toLowerCase();if(k==='escape')return fechaMissao();if(S?.f!=='jogo')return;if(/^arrow/.test(k)||' '===k)e.preventDefault();tecla[k]=1;if(!e.repeat){const b=$('#acoes [data-k="'+k+'"]');if(b&&!b.disabled)b.click()}});addEventListener('keyup',e=>delete tecla[e.key.toLowerCase()]);addEventListener('blur',para);
addEventListener('contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
$('#bmapa').onclick=()=>{mapaOn=!mapaOn};$('#lista').onclick=()=>{listaOn=!listaOn;pintaHud()};
$('#bmenu').onclick=()=>{const f=()=>{ui.innerHTML=''};abre('veu',`<h2>Menu</h2>${botao('segue','Voltar ao jogo')}${botao('ms',mudo?'Ligar o som':'Desligar o som')}${botao('sai',P&&codigo?'Sair e encerrar a sala':'Sair da partida','hot')}`,{segue:f,ms(){mudo=!mudo;guarda('mudo',mudo?'1':'0');f()},sai:sair})};
const salaEst=o=>salaDe({x:o.cx,y:o.cy});
function pintaHud(){if(!S||!eu||S.f!=='jogo')return;$('#wod i').style.width=S.prog*100+'%';const f=eu.fura,l=$('#lista'),n=eu.tar.filter(k=>!eu.feitas.includes(k)).length;l.className=f?'f':'';
 l.innerHTML=!listaOn?`<b>Missões${f?' de mentira':': faltam '+n}</b>`:`<span><b>${f?'Finja que está fazendo':eu.vivo?'Suas missões':'Missões do fantasma'}</b></span>`+eu.tar.map(k=>`<span class="${eu.feitas.includes(k)?'ok':''}">${EST[k].n} (${salaEst(EST[k])})</span>`).join('')}
let assin='';function botoes(){const n=performance.now(),b=[],f=eu.fura,v=eu.vivo,seg=t=>Math.ceil((t-n)/1e3);
 const c=S.sab&&perto(eu_,CONS[S.sab.k])<USO&&(v||!f)?S.sab.k:null,t=!f&&eu.tar.filter(k=>!eu.feitas.includes(k)).find(k=>perto(eu_,EST[k])<USO),s=v&&eu.sino&&S.sab?.k!=='crono'&&perto(eu_,SINO)<USO;
 b.push(['usa',c?'Consertar':t?'Treinar':s?'Tocar o sino':'Usar',!(c||t||s),'us','e',()=>c||t?abreMissao(c||t):faz('sino')]);
 if(v){const co=S.corpos.some(q=>dist(q,eu_)<ALCANCE&&ve(eu_,q,ALCANCE+1));b.push(['rep','No rep!',!co,'rep','r',()=>faz('acusa')]);
  if(f){const al=S.ps.filter(p=>p.v&&!eu.furas.includes(p.i)&&outros[p.i]&&dist(outros[p.i],eu_)<ALCANCE&&ve(eu_,outros[p.i],ALCANCE+1)).sort((p,q)=>dist(outros[p.i],eu_)-dist(outros[q.i],eu_))[0],r=seg(eu.pronto);b.push(['qb',r>0?'Quebrar '+r:'Quebrar',r>0||!al,'hot','q',()=>faz('quebra',{v:al.i})]);
   const d=DUTOS.find(d=>dist(d,eu_)<60),sr=seg(eu.sabPronto);if(d)b.push(['dt','Duto',false,'','f',()=>{const q=DUTOS[d.p];eu_.x=q.x;eu_.y=q.y;nota(120,.25,.05,'triangle',300)}]);else b.push(['sb',S.sab?'Sabotado':sr>0?'Sabotar '+sr:'Sabotar',!!S.sab||sr>0,'hot','x',menuSab])}}
 const a=JSON.stringify(b.map(x=>x.slice(0,4)));const el=$('#acoes');if(a!==assin){assin=a;const velho=[...el.children];if(velho.length===b.length&&velho.every((e,i)=>e.dataset.id===b[i][0]))b.forEach((x,i)=>{velho[i].textContent=x[1];velho[i].disabled=x[2]});else el.innerHTML=b.map(x=>`<button data-id="${x[0]}" data-k="${x[4]}" class="${x[3]}" ${x[2]?'disabled':''}>${x[1]}</button>`).join('')}
 b.forEach((x,i)=>{el.children[i].onclick=x[5]})}
function menuSab(){para();const f=k=>()=>{faz('sab',{k});ui.innerHTML=''};abre('veu',`<h2>Sabotar a box</h2>${botao('s1','Apagar a luz','hot')}<p>A galera quase não enxerga até alguém religar no Depósito.</p>${botao('s2','Disparar o cronômetro','hot')}<p>Têm 45 segundos para parar na Recepção, ou você ganha.</p>${botao('s3','Cancelar')}`,{s1:f('luz'),s2:f('crono'),s3:()=>{ui.innerHTML=''}})}
// ---------- desenho ----------
let mapa=null,fog=document.createElement('canvas'),fg=fog.getContext('2d'),W=0,H=0,K=1,ult=performance.now(),envT=0,visao=VE_GALERA;
const mede=()=>{K=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;tela.width=W*K;tela.height=H*K;fog.width=Math.ceil(W/2);fog.height=Math.ceil(H/2);cena()};addEventListener('resize',mede);
const seta=(c,ang,cor,s)=>{const r=Math.min(W,H)*.33,x=W/2+Math.cos(ang)*r,y=H/2+Math.sin(ang)*r;c.save();c.translate(x,y);c.rotate(ang);c.beginPath();c.moveTo(16,0);c.lineTo(-9,-12);c.lineTo(-4,0);c.lineTo(-9,12);c.closePath();c.fillStyle=cor;c.fill();c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();c.restore();if(s)txt(c,s,x-Math.cos(ang)*30,y-Math.sin(ang)*26,14,'#fff','center','Nunito,sans-serif')};
function quadro(n){const dt=Math.min(.05,(n-ult)/1e3);ult=n;requestAnimationFrame(quadro);if(!S||!eu||S.f!=='jogo'){if(S?.f==='reu'){const t=$('#rt'),s=Math.max(0,Math.ceil(S.reu.r-(performance.now()-S.em)/1e3));if(t)t.textContent=s+' s'}return}
 mapa??=pintaMapa(1.25);const t=n/1e3,mau=eu.fura,bloq=missao||ui.firstChild;let dx=0,dy=0;
 if(!bloq){if(dedo){dx=dedo.a-dedo.x;dy=dedo.b-dedo.y;const d=Math.hypot(dx,dy);if(d<9)dx=dy=0;else{const f=Math.min(1,d/38)/d;dx*=f;dy*=f}}else{dx=(tecla.d||tecla.arrowright?1:0)-(tecla.a||tecla.arrowleft?1:0);dy=(tecla.s||tecla.arrowdown?1:0)-(tecla.w||tecla.arrowup?1:0);const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d}}
 const me=eu_.m;eu_.m=dx||dy?1:0;if(dx)eu_.d=dx>0?1:-1;if(eu_.m){const v=VEL*dt;if(eu.vivo)anda(eu_,dx*v,dy*v);else{eu_.x=Math.max(60,Math.min(MW*T-60,eu_.x+dx*v*1.25));eu_.y=Math.max(60,Math.min(MH*T-60,eu_.y+dy*v*1.25))}}
 envT+=dt;if(envT>(eu_.m||me?.07:.7)){envT=0;manda({t:'p',x:Math.round(eu_.x),y:Math.round(eu_.y),d:eu_.d,m:eu_.m,e:eu_.e});if(!S||S.f!=='jogo')return}
 for(const i in outros){const o=outros[i],k=Math.min(1,dt*13);o.x+=(o.ax-o.x)*k;o.y+=(o.ay-o.y)*k}
 if(missao){pintaMissao(dt);if(missao){const o=CONS[missao.k]||EST[missao.k];if(perto(eu_,o)>USO+30)fechaMissao()}}
 const z=Math.max(.55,Math.min(1.35,Math.min(W,H)/600)),ox=W/2-eu_.x*z,oy=H/2-(eu_.y-20)*z,c=cx,alvoV=!eu.vivo?900:mau?VE_FURA:S.sab?.k==='luz'?VE_ESCURO:VE_GALERA;visao+=(alvoV-visao)*Math.min(1,dt*4);
 c.setTransform(K,0,0,K,0,0);c.fillStyle='#1d0a2c';c.fillRect(0,0,W,H);c.drawImage(mapa,ox,oy,MW*T*z,MH*T*z);c.save();c.translate(ox,oy);c.scale(z,z);
 for(const k of eu.tar)if(!eu.feitas.includes(k)&&!mau){const o=EST[k],y=o.y*T-26+Math.sin(t*4)*5;bola(c,o.cx,y,15,SOL);txt(c,'!',o.cx,y+1,22)}
 if(S.sab){const o=CONS[S.sab.k],y=o.y*T-26+Math.sin(t*8)*5;bola(c,o.cx,y,16,'#d3123c');txt(c,'!',o.cx,y+1,22,'#fff')}
 const des=[];for(const q of S.corpos)if(!eu.vivo||ve(eu_,q,visao))des.push({y:q.y,f:()=>macaco(c,q.x,q.y,CORES[quem(q.i)?.c??0],{morto:true})});
 for(const p of S.ps){const e=p.i===eu.i,o=e?eu_:outros[p.i];if(!o)continue;if(!e&&!p.v&&eu.vivo)continue;if(!e&&eu.vivo&&!ve(eu_,o,visao))continue;des.push({y:o.y,f:()=>{macaco(c,o.x,o.y,CORES[p.c],{dir:o.d,anda:o.m,t:t+p.i,fantasma:!p.v});c.font='800 17px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle='#1d0a2ccc';c.strokeText(p.n,o.x,o.y-76);c.fillStyle=eu.furas.includes(p.i)&&eu.fura?'#ff8fb3':'#fff';c.fillText(p.n,o.x,o.y-76)}})}
 des.sort((a,b)=>a.y-b.y).forEach(d=>d.f());c.restore();
 // sombra do que não dá para ver
 if(eu.vivo){const s=.5;fg.setTransform(1,0,0,1,0,0);fg.globalCompositeOperation='source-over';fg.clearRect(0,0,fog.width,fog.height);fg.fillStyle='rgba(20,7,32,.8)';fg.fillRect(0,0,fog.width,fog.height);fg.setTransform(s*z,0,0,s*z,ox*s,oy*s);const g=fg.createRadialGradient(eu_.x,eu_.y,visao*.55,eu_.x,eu_.y,visao+40);g.addColorStop(0,'#000');g.addColorStop(.75,'#000e');g.addColorStop(1,'#0000');fg.globalCompositeOperation='destination-out';fg.fillStyle=g;fg.beginPath();for(let i=0;i<360;i++){const a=i/180*Math.PI,r=raio(eu_.x,eu_.y,a,visao)+44;fg.lineTo(eu_.x+Math.cos(a)*r,eu_.y+Math.sin(a)*r)}fg.fill();c.drawImage(fog,0,0,W,H)}
 // setas para o que fazer
 const fora=o=>{const x=o.cx*z+ox,y=o.cy*z+oy;return x<20||y<60||x>W-20||y>H-20},ang=o=>Math.atan2(o.cy-eu_.y,o.cx-eu_.x);
 if(!mau){const f=eu.tar.filter(k=>!eu.feitas.includes(k)).map(k=>EST[k]).sort((a,b)=>Math.hypot(a.cx-eu_.x,a.cy-eu_.y)-Math.hypot(b.cx-eu_.x,b.cy-eu_.y))[0];if(f&&fora(f))seta(c,ang(f),SOL)}if(S.sab&&fora(CONS[S.sab.k]))seta(c,ang(CONS[S.sab.k]),'#ff3b5c');
 const al=$('#alerta');if(S.sab){const r=Math.max(0,Math.ceil(S.sab.r-(performance.now()-S.em)/1e3)),m=S.sab.k==='luz'?'Apagaram a luz! Religue no Depósito':`Cronômetro disparado! Pare na Recepção: ${r} s`;if(al.textContent!==m)al.textContent=m;al.hidden=false}else al.hidden=true;
 if(dedo){bola(c,dedo.x,dedo.y,46,'#fff3');bola(c,dedo.a,dedo.b,24,'#fffb')}
 if(mapaOn){const e=Math.min((W-30)/(MW*T),(H-150)/(MH*T)),x=(W-MW*T*e)/2,y=(H-MH*T*e)/2;c.fillStyle='#1d0a2cdd';c.fillRect(0,0,W,H);c.drawImage(mapa,x,y,MW*T*e,MH*T*e);for(const s of SALAS)txt(c,s.n,x+(s.x+s.w/2)*T*e,y+(s.y+s.h/2)*T*e,Math.max(12,Math.min(20,W/38)),'#fff');for(const k of eu.tar)if(!eu.feitas.includes(k))bola(c,x+EST[k].cx*e,y+EST[k].cy*e,6,SOL);if(S.sab)bola(c,x+CONS[S.sab.k].cx*e,y+CONS[S.sab.k].cy*e,8,'#ff3b5c');bola(c,x+eu_.x*e,y+eu_.y*e,7,'#fff');bola(c,x+eu_.x*e,y+eu_.y*e,5,CORES[quem(eu.i).c]);txt(c,'Toque para fechar',W/2,Math.min(H-24,y+MH*T*e+28),18,'#fff')}
 botoes()}
inicio();mede();document.fonts?.load('20px "Lilita One"').then(()=>{mapa=null}).catch(()=>{});requestAnimationFrame(quadro);
if('serviceWorker' in navigator&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
if(/[?&]teste\b/.test(location.search))window.FW={get P(){return P},get S(){return S},get eu(){return eu},eu_,outros,abreMissao,get missao(){return missao}};
}
