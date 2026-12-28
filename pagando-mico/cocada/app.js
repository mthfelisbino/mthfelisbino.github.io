// Telas do Cocada. A sala, a conexão e as telas comuns ficam em ../sala/sala.js; o desenho, em desenho.js.
// Cada um anda na hora no próprio celular e avisa os outros; os cocos levam a hora de estourar, então todo mundo vê igual.
let M=null,rodM=0,seqM=0,dif=null,melhor=1e9,pingT=0,dir=0,mandado={d:-1,t:0},nCoco=0,gotas=[],voa=[],treme_=0,ultimo=0,raf=0,musT=0,avisado=0;
const agoraL=()=>Date.now()/1e3,tempo=()=>agoraL()+(P?-P.base:dif??0),quemE=i=>S.ps.find(p=>p.i===i)||S.bots.find(b=>b.i===i)||{n:'?',c:0},EU=()=>M?.pl[eu];
const pinga=()=>faz('ping',{c:agoraL()});
setInterval(()=>{if(P||!S||!conn?.open)return;const n=performance.now();if(n-pingT>(melhor<1e9&&S.f==='lobby'?4000:melhor<1e9?2500:400)){pingT=n;pinga()}},200);
function recebe(m){
 if(m.t==='pong'){const v=agoraL()-m.c;if(v<0)return;if(v<melhor*1.15){melhor=Math.min(melhor,v);dif=m.h+v/2-agoraL()}return}
 if(!M||!S)return;
 if(m.t==='m'){const j=M.pl[m.i];if(!j||m.i===eu||m.k<(j.k||0)-.02)return;j.k=m.k;const vx=j.x+(j.ex||0),vy=j.y+(j.ey||0);j.x=m.x;j.y=m.y;j.d=m.d;j.o=m.o;M.anda(j,m.d,j.v*Math.max(0,Math.min(.5,tempo()-m.k)),tempo());j.ex=vx-j.x;j.ey=vy-j.y;if(Math.abs(j.ex)+Math.abs(j.ey)>2.5)j.ex=j.ey=0;return}
 if(m.t==='ev'){if(m.q!=null){if(m.q>seqM+1)faz('estado');seqM=Math.max(seqM,m.q)}evento(m.e)}}
function evento(e){const t=tempo();
 if(e.k==='coco'){const c=M.cocos.find(c=>c.id===e.c.id);if(c){c.te=e.c.te;c.pre=0}else if(e.c.te>t-.4){M.cocos.push(e.c);nota(190,.09,.07,'sine',120)}}
 else if(e.k==='nega')M.cocos=M.cocos.filter(c=>c.id!==e.id);
 else if(e.k==='pegou'){delete M.itens[e.c];const j=M.pl[e.i];if(j)Object.assign(j,e.st);if(e.pim){M.pim=e.pim;if(e.i!==eu&&EU()?.vivo){grita('Pimenta!','controle trocado');treme([60,40,60])}}
  if(e.i===eu){[660,880,1180].forEach((f,k)=>nota(f,.09,.1,'triangle',f,k*.06));voa.push({n:e.c,t,x:{coco:'+1 coco',forca:'água mais longe',tenis:'mais rápido',casco:'casco!',pimenta:'pimenta neles!'}[e.it]})}}
 else if(e.k==='esc'){const j=M.pl[e.i];if(j){j.esc=0;j.inv=Math.max(j.inv||0,t+1.3)}nota(300,.2,.12,'square',180)}
 else if(e.k==='caiu')caiu_(e.i,e.por)}
function caiu_(i,por){const j=M.pl[i];if(!j||j.foi)return;j.vivo=false;j.foi=tempo();if(i===eu){toca.ruim();treme([80,40,160]);treme_=.5}else nota(500,.35,.1,'triangle',120);
 const a=i===eu?'Você':quemE(i).n,b=por==null?'':por===i?'no próprio coco':'de '+(por===eu?'você':quemE(por).n);conta(por==null?`${a} ${j.v&&M.cel[M.em(j)]===MAR?'foi com a maré':'saiu da ilha'}`:`${a} levou cocada ${b}`)}
const conta=x=>{const f=$('#feed');if(!f)return;f.textContent=x;f.classList.add('on');clearTimeout(conta.t);conta.t=setTimeout(()=>f.classList.remove('on'),2200)};
const grita=(t,s='')=>{const g=$('#grande');if(!g)return;g.innerHTML=`<b class="bum">${esc(t)}</b>${s?`<span>${esc(s)}</span>`:''}`;clearTimeout(grita.t);grita.t=setTimeout(()=>{if(S?.f==='jogo')g.innerHTML=''},1100)};
// estado inteiro que chega do dono: começa a ilha ou acerta o que faltou
function acerta(){if(!S.m)return;seqM=Math.max(S.rod===rodM?seqM:0,S.q);if(dif==null&&!P)dif=S.T-agoraL();
 const n=new Mundo(S.m),t=tempo();n.ao=ao;if(S.rod===rodM&&M){const e=EU(),v=n.pl[eu];if(e&&v){Object.assign(v,{x:e.x,y:e.y,d:e.d,o:e.o,inv:e.inv});if(!e.vivo)v.vivo=false}
   for(const i in n.pl)if(M.pl[i]){n.pl[i].foi=M.pl[i].foi;n.pl[i].inv=M.pl[i].inv}n.cocos.push(...M.cocos.filter(c=>c.pre&&t-c.pre<1.5&&!n.cocos.some(x=>x.id===c.id)))}
 else{rodM=S.rod;gotas=[];voa=[];dir=0;mandado={d:-1,t:0};avisado=0;n.avanca(t);n.agua=[]}
 for(const i in n.pl)if(!n.pl[i].vivo)n.pl[i].foi??=0;M=n}
function ao(k,e){const t=tempo();if(k==='bum'){if(t-e.c.te>.8)return;estrondo();treme_=Math.max(treme_,.16);const x=e.c.c%W,y=Math.floor(e.c.c/W);for(let k=0;k<9;k++)gotas.push({x:x+.5,y:y+.5,a:Math.random()*4-2,b:-1.5-Math.random()*3,t,c:k%3?'#87532a':'#fffaf0'});
  for(const n of e.quebra)for(let k=0;k<5;k++)gotas.push({x:n%W+.5,y:Math.floor(n/W)+.5,a:Math.random()*3-1.5,b:-1-Math.random()*2.5,t,c:{praia:'#d08d47',selva:'#3aa554',box:'#e6bf87'}[M.ilha]})}
 else if(k==='mare'){nota(140,.7,.12,'sawtooth',60);treme(60)}}
let ruido;function estrondo(){if(mudo||!ac)return;try{if(!ruido){ruido=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime;s.buffer=ruido;f.type='lowpass';f.frequency.setValueAtTime(2600,n);f.frequency.exponentialRampToValueAtTime(260,n+.35);g.gain.value=.3;s.connect(f).connect(g).connect(ac.destination);s.start()}catch{}nota(120,.25,.2,'sine',45)}
// batuque próprio, sorteado a cada compasso numa escala de cinco notas; acelera quando a maré vem
const ESC5=[262,294,330,392,440,523,587];let compasso=0,grau=3;
function musica(t){if(mudo||!ac||t<M.t0)return;const p=M.anel||t>M.t0+ANEIS[0]-6?.15:.2;if(t-musT<p)return;musT=t-musT>1?t:musT+p;const b=compasso++%8;if(b===0||b===5)nota(98,.12,.07,'sine',62);if(b===4)nota(196,.05,.03,'square',150);if(b%2===0||Math.random()<.25){grau=Math.max(0,Math.min(6,grau+Math.floor(Math.random()*5)-2));nota(ESC5[grau],.12,.022,'triangle')}}
// ---------- comandos ----------
function poeCoco(jogar){const j=EU(),t=tempo();if(!j?.vivo||S.f!=='jogo'||t<M.t0)return;const aqui=M.em(j),c=jogar?M.mira(j,j.o,t):aqui;if(c<0)return;
 if(M.meus(eu)>=j.q||M.cel[c]!==LIVRE||M.cocos.some(x=>x.c===c))return nota(150,.05,.05,'square');
 const x={id:eu+'_'+rodM+'_'+nCoco++,c,te:t+FUSO,r:j.r,q:eu,pre:t};if(jogar){x.de=aqui;x.tv=t+VOO}M.cocos.push(x);nota(jogar?300:190,.12,.1,'sine',jogar?620:120);treme(15);avisaPos(t,true);faz('coco',{id:x.id,c,te:x.te,...(jogar?{de:aqui,tv:x.tv}:{})})}
const avisaPos=(t,ja)=>{const j=EU();if(ja||mandado.d!==j.d||t-mandado.t>(j.d?.25:1)){mandado={d:j.d,t};faz('m',{x:+j.x.toFixed(3),y:+j.y.toFixed(3),d:j.d,o:j.o,k:+t.toFixed(3)})}};
const TEC={ArrowUp:1,w:1,ArrowRight:2,d:2,ArrowDown:3,s:3,ArrowLeft:4,a:4};let presas=[];
const tecla=e=>e.key.length===1?e.key.toLowerCase():e.key;
addEventListener('keydown',e=>{if(tela!=='arena'||e.repeat&&!TEC[tecla(e)])return;const d=TEC[tecla(e)];if(d){e.preventDefault();if(!presas.includes(d))presas.push(d);dir=presas.at(-1)}else if(e.key===' '||e.key==='Enter'){e.preventDefault();poeCoco()}else if(e.key==='Shift'||tecla(e)==='e')poeCoco(true)});
addEventListener('keyup',e=>{const d=TEC[tecla(e)];if(d){presas=presas.filter(x=>x!==d);dir=presas.at(-1)||0}});addEventListener('blur',()=>{presas=[];dir=0});
function ligaControle(){const z=$('#dpad'),b=$('#base'),k=$('#pino');let id=null,cx=0,cy=0;const R=()=>b.offsetWidth*.5;
 const larga=()=>{id=null;dir=0;b.style.transform=k.style.transform='';b.classList.remove('on')};
 z.onpointerdown=e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;try{z.setPointerCapture(id)}catch{}const r=b.getBoundingClientRect();cx=e.clientX;cy=e.clientY;b.style.transform=`translate(${cx-r.left-r.width/2}px,${cy-r.top-r.height/2}px)`;b.classList.add('on')};
 z.onpointermove=e=>{if(e.pointerId!==id)return;let x=e.clientX-cx,y=e.clientY-cy;const m=Math.hypot(x,y),r=R();if(m>r){const f=(m-r)/m;cx+=x*f;cy+=y*f;x-=x*f;y-=y*f;const o=b.getBoundingClientRect(),q=new DOMMatrix(getComputedStyle(b).transform);b.style.transform=`translate(${q.e+cx-o.left-o.width/2}px,${q.f+cy-o.top-o.height/2}px)`}
  k.style.transform=`translate(${x*.6}px,${y*.6}px)`;if(m<9)return void(dir=0);const h=Math.abs(x),v=Math.abs(y),era=dir===2||dir===4;// folga para a direção não ficar trocando na diagonal
  dir=(h>v*(dir&&!era?1.25:dir?.8:1))?(x>0?2:4):y>0?3:1};
 z.onpointerup=z.onpointercancel=e=>{if(e.pointerId===id)larga()};
 for(const [q,f] of [['#bcoco',()=>poeCoco()],['#bjoga',()=>poeCoco(true)]]){const e=$(q);e.onpointerdown=x=>{x.preventDefault();e.classList.add('ap');f()};e.onpointerup=e.onpointercancel=e.onpointerleave=()=>e.classList.remove('ap');e.oncontextmenu=x=>x.preventDefault()}}
// ---------- tela da ilha ----------
function placarA(){const n=[...S.ps.filter(p=>S.m?.pl[p.i]),...S.bots];return n.map(p=>{const v=S.vit[p.i]||0,j=M?.pl[p.i];return `<div class="${j&&!j.vivo?'fora':''} ${p.i===eu?'eu':''}"><span>${ape(p.c,j&&!j.vivo?'oh':'ok')}</span><b>${p.i===eu?'Você':esc(p.n)}</b><i>${'●'.repeat(v)}${'○'.repeat(Math.max(0,S.tot-v))}</i></div>`}).join('')}
function arenaTela(){if(tela!=='arena'){tela='arena';abre('ilha',`<div class="topo"><div class="time" id="time"></div><button id="menu" aria-label="Opções">☰</button></div><div class="palco" id="palco"><canvas id="cv"></canvas><div id="feed"></div><div id="grande"></div></div><p id="obs"></p>
  <div class="ctl"><div id="dpad"><div id="base"><div id="pino"></div></div></div><button id="bjoga" aria-label="Jogar o coco para a frente"><span>Jogar</span></button><button id="bcoco" aria-label="Deixar um coco"><span>Coco</span></button></div>`,{menu});ligaControle();const cv=$('#cv');X=cv.getContext('2d');medeA();
  new ResizeObserver(medeA).observe($('#palco'));cancelAnimationFrame(raf);ultimo=performance.now();raf=requestAnimationFrame(quadro)}
 poe('#time',placarA());poe('#obs',!M?.pl[eu]?'Você entra na próxima rodada.':'');
 const g=$('#grande');if(S.f==='placar'&&S.res){const v=S.res.v;g.innerHTML=S.res.volta?'<b>Voltando...</b>':v==null?'<b class="bum">Empate!</b><span>ninguém ficou de pé</span>':`<div class="pula">${ape(quemE(v).c,'ha')}</div><b class="bum">${v===eu?'Você venceu!':esc(quemE(v).n)+' venceu!'}</b>`;clearTimeout(grita.t);if(avisado!=='p'+S.rod){avisado='p'+S.rod;v===eu?toca.ok():nota(330,.2,.08)}}}
function medeA(){const p=$('#palco'),c=$('#cv');if(!p||!c)return;const w=p.clientWidth,h=p.clientHeight,q=Math.min(2,devicePixelRatio||1);G=Math.floor(Math.min(w/(W+.5),h/(H+.9))*q);c.width=Math.round(w*q);c.height=Math.round(h*q);c.style.width=w+'px';c.style.height=h+'px'}
function quadro(ag){if(tela!=='arena'||!S||!M)return;raf=requestAnimationFrame(quadro);const dt=Math.min(.1,(ag-ultimo)/1e3);ultimo=ag;const t=tempo(),e=EU(),joga=S.f==='jogo'&&t>=M.t0;
 for(const i in M.pl)M.pl[i].tonto=M.pim&&M.pim.i!==+i&&t<M.pim.ate;
 if(e?.vivo&&joga){const d=e.tonto&&dir?[0,3,4,1,2][dir]:dir;e.d=d;if(d)e.o=d;M.anda(e,d,e.v*dt,t);avisaPos(t)}else if(e)e.d=0;
 for(const i in M.pl)if(+i!==eu){const j=M.pl[i];if(j.vivo&&joga)M.anda(j,j.d,j.v*dt*(+i>100?.92:1),t);const f=Math.exp(-dt*11);j.ex=(j.ex||0)*f;j.ey=(j.ey||0)*f}
 M.avanca(t);
 if(e?.vivo&&joga){const n=M.em(e),it=M.itens[n];if(it&&!(it.pg>t-1.5)&&t>it.t+.12){it.pg=t;faz('pega',{c:n})}
  const a=M.molhou(e,t);if(M.cel[n]===MAR){faz('caiu');caiu_(eu)}else if(a&&!(e.inv>t)){if(e.esc){e.esc=0;e.inv=t+1.5;faz('esc');treme(60)}else{faz('caiu',{por:a.q});caiu_(eu,a.q)}}}
 if(S.f==='jogo'){const f=Math.ceil(M.t0-t);if(f>0&&f<=3&&avisado!==f){avisado=f;grita(String(f));nota(440,.12,.1)}else if(f<=0&&f>-1&&avisado!=='v'){avisado='v';grita('Vai!');nota(880,.3,.12)}
  const m=M.anel<ANEIS.length?M.t0+ANEIS[M.anel]-t:9e9;if(m<4&&avisado!=='m'+M.anel){avisado='m'+M.anel;grita(M.anel?'Mais maré!':'A maré subiu!','corre para o meio');[196,185,175].forEach((f,k)=>nota(f,.2,.1,'square',f,k*.22))}musica(t)}
 desenha(t,dt)}
function desenha(t,dt){const cw=X.canvas.width,ch=X.canvas.height,T=TEMA[M.ilha],g=G;treme_=Math.max(0,treme_-dt);const k=treme_*g*.35;mar(T,cw,ch,t);
 const ox=Math.round((cw-W*g)/2+(Math.random()-.5)*k),oy=Math.round((ch-H*g)/2+g*.18+(Math.random()-.5)*k),px=n=>ox+(n%W)*g,py=n=>oy+Math.floor(n/W)*g;
 // ilha: beirada e chão só onde a maré não chegou
 const r=M.anel;if(r<5){const w=(W-2*r)*g,h=(H-2*r)*g;caixa(ox+r*g-.12*g,oy+r*g-.1*g,w+.24*g,h+.34*g,.3*g,'#ffffff66');caixa(ox+r*g-.06*g,oy+r*g-.05*g,w+.12*g,h+.2*g,.24*g,T.borda)}
 const alerta=r<ANEIS.length&&M.t0+ANEIS[r]-t<4;
 for(let n=0;n<W*H;n++)if(M.cel[n]!==MAR){chao(T,n,px(n),py(n),g,M.ilha);if(alerta&&anel(n)===r){X.globalAlpha=.25+.25*Math.sin(t*9);X.fillStyle=T.mar;X.fillRect(px(n),py(n),g+.6,g+.6);X.globalAlpha=1}}
 for(const n in M.itens)if(!(M.itens[n].pg>t-1.5))item(M.itens[n].k,px(+n)+g/2,py(+n)+g/2,g*.82,t);
 for(const c of M.cocos)if(!(c.tv>t))coco(px(c.c)+g/2,py(c.c)+g/2,g,c.te-t);
 for(const a of M.agua){const q=(t-a.t)/AGUA;if(q>=0&&q<1)agua(a,q,ox,oy,g)}
 // de cima para baixo, para quem está na frente cobrir quem está atrás
 const vs=Object.keys(M.pl).map(i=>[+i,M.pl[i]]).filter(([,j])=>j.vivo).map(([i,j])=>({i,j,x:j.x+(j.ex||0),y:j.y+(j.ey||0)})).sort((a,b)=>a.y-b.y);let q=0;
 for(let y=0;y<H;y++){for(let x=0;x<W;x++){const n=cel(x,y),c=M.cel[n];if(c===PEDRA||c===CAIXA)PECA[M.ilha][c-1](px(n),py(n),g)}while(q<vs.length&&vs[q].y<y+.5||y===H-1&&q<vs.length){const v=vs[q++];macaco(v.j,quemE(v.i).c,ox+(v.x+.5)*g,oy+(v.y+.45)*g,g,t,v.i===eu)}}
 for(const c of M.cocos)if(c.tv>t){const f=1-(c.tv-t)/VOO,a=c.de,x=(a%W)+((c.c%W)-(a%W))*f,y=Math.floor(a/W)+(Math.floor(c.c/W)-Math.floor(a/W))*f;oval(ox+(x+.5)*g,oy+(y+.8)*g,.2*g,.07*g,'#0003');coco(ox+(x+.5)*g,oy+(y+.5-Math.sin(f*Math.PI)*1.3)*g,g,99,1+Math.sin(f*Math.PI)*.25)}
 // quem levou cocada sai rodando pelo alto
 for(const i in M.pl){const j=M.pl[i],f=j.foi?(t-j.foi)/1.1:9;if(f<1){const im=cabeca(quemE(+i).c,'oh'),w=g*(1+f*.8);X.save();X.globalAlpha=1-f*f;X.translate(ox+(j.x+.5)*g,oy+(j.y+.3-Math.sin(f*2.2)*2.2)*g);X.rotate(f*9);if(im.complete&&im.naturalWidth)X.drawImage(im,-w/2,-w/2,w,w*1.037);X.restore()}}
 gotas=gotas.filter(p=>t-p.t<.6);for(const p of gotas){const f=t-p.t;bola(ox+(p.x+p.a*f)*g,oy+(p.y+p.b*f+6*f*f)*g,.075*g*(1-f),p.c)}
 voa=voa.filter(v=>t-v.t<1.1);X.textAlign='center';X.textBaseline='middle';X.font=`400 ${.46*g}px "Lilita One",sans-serif`;for(const v of voa){const y=py(v.n)-(t-v.t)*g*.8,l=X.measureText(v.x).width/2+4,x=Math.max(l,Math.min(cw-l,px(v.n)+g/2));X.strokeStyle='#2f0f45';X.lineWidth=.14*g;X.strokeText(v.x,x,y);X.fillStyle='#fff';X.fillText(v.x,x,y)}
 // plaquinha com o nome, só no começo
 if(t<M.t0+1.5){X.font=`400 ${.34*g}px "Lilita One",sans-serif`;for(const v of vs){const s=v.i===eu?'Você':quemE(v.i).n,x=Math.max(X.measureText(s).width/2+6,Math.min(cw-X.measureText(s).width/2-6,ox+(v.x+.5)*g)),y=oy+(v.y+1.18)*g;X.strokeStyle='#2f0f45';X.lineWidth=.13*g;X.strokeText(s,x,y);X.fillStyle=v.i===eu?'#ffcf1a':'#fff';X.fillText(s,x,y)}}
 const p=$('#time');if(p)[...p.children].forEach((d,k)=>{const l=[...S.ps.filter(p=>S.m?.pl[p.i]),...S.bots][k],f=l&&!M.pl[l.i]?.vivo;if(d.classList.contains('fora')!==!!f)poe('#time',placarA())})}
function menu(){const d=document.createElement('div');d.className='folha';d.innerHTML=`<div class="card"><h3>Primeiro a ${S.tot} vitórias</h3>${botao('som2',mudo?'Ligar som':'Desligar som')}${P?botao('lob','Encerrar esta partida'):''}${botao('sai','Sair da sala')}${botao('fe','Voltar para o jogo','go')}</div>`;document.body.append(d);const f=()=>d.remove();d.onclick=e=>{if(e.target===d||e.target.id==='fe')f()};
 $('#som2').onclick=()=>{mudo=!mudo;guarda('mudo',mudo?'1':'0');$('#som2').textContent=mudo?'Ligar som':'Desligar som'};saida();const s=$('#sai'),v=s.onclick;s.onclick=()=>{const ja=s.dataset.sure;v();if(ja)f()};if(P)$('#lob').onclick=()=>{f();P.lobby()}}
function fimTela(){if(tela==='fim')return;tela='fim';$('.folha')?.remove();const r=S.res,g=quemE(r.g),p=r.perde.includes(eu),l=[...S.ps,...S.bots].filter(q=>S.vit[q.i]!=null).sort((a,b)=>S.vit[b.i]-S.vit[a.i]);p?toca.ruim():toca.ok();
 abre(p?'pink':'sun',`<div class="macs" style="max-width:150px">${ape(g.c,'ha')}</div><h2>${r.g===eu?'Você':esc(g.n)} mandou na ilha!</h2>${r.mico?cartaMico(p?(r.perde.length>1?'Mico em conjunto, vocês pagam juntos:':'O mico é seu:'):`Mico para ${nomes(r.perde)}:`,r.mico):'<div class="card"><p>Ninguém paga mico desta vez.</p></div>'}
 <ol class="rank">${l.map(q=>`<li class="${q.i===eu?'eu':''} ${q.off?'off':''}"><span class="m">${ape(q.c,'ok')}</span><span>${q.i===eu?'Você':esc(q.n)}</span><b>${S.vit[q.i]} ${S.vit[q.i]===1?'vitória':'vitórias'}</b></li>`).join('')}</ol>
 ${P?botao('lob','Voltar para a sala'):''}${botao('sai','Sair da sala')}<div class="pe">${botao('prox','Outra partida','go')}</div>`,{prox:()=>faz('prox'),lob:()=>P.lobby()});saida()}
Object.assign(JOGO,{recebe,limpa(){M=null;rodM=0;seqM=0;dif=null;melhor=1e9;dir=0;$('.folha')?.remove()},
 sala:h=>h?`<div class="card"><h3>Robôs</h3>${segs('robos',[[0,'Sem'],[1,1],[2,2],[3,3]])}<h3>Quantas vitórias para ganhar</h3>${segs('tot',[[2,2],[3,3],[5,5]])}<h3>Ilha</h3>${segs('arena',[['sorteio','Todas'],['praia','Praia'],['selva','Selva'],['box','Box']])}</div>`:'<p id="cf"></p>',
 ligaSala(h){$('.folha')?.remove();M=null;rodM=0;if(h)ligaSegs(['robos','tot','arena'])},
 pintaSala(h){if(h)pintaSegs(['robos','tot','arena']);else poe('#cf',`Ganha quem fizer ${S.tot} vitórias.${S.robos?` Com até ${S.robos} ${S.robos>1?'robôs':'robô'}.`:''}`)},
 mudou(){if(S.f==='fim')return fimTela();acerta();arenaTela()}});
document.fonts?.load('20px "Lilita One"');abreApp();
