// Telas do Stop. A sala, a conexão e as telas comuns ficam em ../sala/sala.js.
let resp=[],rodResp=0;
let envT=0;const envia=()=>{clearTimeout(envT);envT=0;faz('resp',{rod:rodResp,v:resp})},enviaJa=()=>{envT||=setTimeout(envia,200)};
let meus=[];
Object.assign(JOGO,{mudou,ocupado:()=>tela==='topicos',limpa(){clearTimeout(envT);envT=0;resp=[];rodResp=0},
 eu(m){if(m.rod!==rodResp){rodResp=m.rod;const r=le(guarda('resp'));resp=r?.cod===codigo&&r.rod===m.rod?r.v:[...m.resp];if(r&&resp===r.v)envia()}else if(resp.some(Boolean))envia()},
 sala:h=>`<div class="card"><h3 id="tt"></h3><div class="tags" id="tags"></div>${h?`<div class="duo">${botao('esc','Escolher')}${botao('sort','Sortear')}</div>`:''}</div>
  ${h?`<div class="card"><h3>Rodadas</h3>${segs('tot',[[3,3],[5,5],[8,8]])}<h3>Tempo de cada letra</h3>${segs('seg',[[60,'60 s'],[90,'90 s'],[120,'120 s']])}<h3>Teclado</h3>${segs('tec',[['jogo','Do jogo'],['cel','Do celular']])}<p><small>O do jogo não sugere palavra para ninguém.</small></p></div>`:'<p id="cf"></p>'}`,
 ligaSala(h){if(!h)return;ligaSegs(['tot','seg','tec']);$('#esc').onclick=topicosTela;$('#sort').onclick=()=>{const g=Object.values(TOPICOS);conf({tops:mistura([...mistura(g[0]).slice(0,4),...mistura([...g[1],...g[2]]).slice(0,2)])})}},
 pintaSala(h){poe('#tt',S.tops.length+' tópicos');poe('#tags',S.tops.map(t=>`<span>${esc(t)}</span>`).join(''));poe('#cf',`${S.tot} rodadas de até ${S.seg} segundos.`);if(h)pintaSegs(['tot','seg','tec'])},
 trava:()=>S.tops.length<MIN_TOP});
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
function mudou(a){const f=S.f;
 if(f==='parou'&&a?.f==='jogo'){envia();toca.stop()}
 if(f==='letra'){if(a?.f!=='letra'||a.rod!==S.rod)letraTela();return}
 if(f==='jogo'||f==='parou')return jogoTela();
 if(f==='confere')return confTela();if(f==='placar')return placarTela();if(f==='fim')return fimTela()}
abreApp();
