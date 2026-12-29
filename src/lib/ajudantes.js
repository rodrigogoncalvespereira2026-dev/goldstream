/* Ajudantes GoldStream: as notas, o Fones e a Pilha que passeiam pela app.
   As respostas estão em AJUDA. Quem os liga à app é components/Ajudantes.tsx. */

const AJUDA = {
 nota:{nome:"Nota",ola:"Olá! Sou a Nota. Mostro-te como isto funciona 🎵",faq:[
  ["Como começo?","Toca numa música do Início, ou procura em Buscar."],
  ["Onde estão as músicas curtidas?","No separador Curtidas, em baixo."],
  ["Quem são vocês?","A Nota explica a app, o Fones ajuda a procurar, a Pilha ajuda quando algo falha e as irmãs fazem a festa."]]},
 fones:{nome:"Fones",ola:"Yo! Sou o Fones. Procuras alguma música? 🎧",faq:[
  ["Como procuro uma música?","Vai a Buscar e escreve o nome da música ou do artista."],
  ["Posso procurar a falar?","Sim, se aparecer o microfone na pesquisa: toca nele e diz o nome."],
  ["Não encontro a música","Experimenta só uma parte do nome, ou procura pelo artista."]]},
 pilha:{nome:"Pilha",ola:"Bzzz! Sou a Pilha. Algo não funciona? ⚡",faq:[
  ["A música não toca","Vê se tens internet e o volume ligado. Depois fecha e abre a app."],
  ["A app está lenta","Toca em 💤 para nós sossegarmos. O servidor também pode demorar um pouco a acordar."]]},
 re:{nome:"Ré",ola:"Olá! Eu sou a Ré, a irmã semínima. Vamos dançar!",faq:[]},
 mi:{nome:"Mi",ola:"Sou a Mi, a irmã semicolcheia. Sou a mais rápida!",faq:[]},
 fa:{nome:"Fá",ola:"Eu sou a Fá, a irmã mínima. Gosto de músicas calminhas.",faq:[]},
 gemeas:{nome:"Gémeas",ola:"Somos as gémeas! Onde há festa, estamos lá!",faq:[]}
};
/* voz de cada um: [tom, velocidade] */
const VOZ={nota:[1.5,1.05],fones:[.8,1],pilha:[1.2,1.25],re:[1.7,1],mi:[1.9,1.3],fa:[1.1,.85],gemeas:[1.6,1.1]};
const olhos=(y,x1,x2)=>[x1,x2].map(x=>`<g class="olho"><ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="#fff"/><g class="iris"><circle cx="${x}" cy="${y+1}" r="5" fill="#1b1430"/><circle cx="${x+2}" cy="${y-2}" r="1.8" fill="#fff"/></g></g>`).join('');
const cara=(y,x1,x2)=>olhos(y,x1,x2)+
 `<ellipse cx="${x1-7}" cy="${y+14}" rx="5" ry="3" fill="#ff6f91" opacity=".6"/><ellipse cx="${x2+7}" cy="${y+14}" rx="5" ry="3" fill="#ff6f91" opacity=".6"/>
 <path class="sorriso" d="M${(x1+x2)/2-8} ${y+15}q8 9 16 0" fill="none" stroke="#1b1430" stroke-width="3" stroke-linecap="round"/>
 <ellipse class="boca" cx="${(x1+x2)/2}" cy="${y+18}" rx="6" ry="6" fill="#5a1630"/>`;
const pes=c=>`<ellipse cx="46" cy="109" rx="10" ry="5" fill="${c}"/><ellipse cx="74" cy="109" rx="10" ry="5" fill="${c}"/>`;
const bracos=c=>`<path class="bE" d="M28 76q-16 4-16 18" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path class="bD" d="M92 76q16 4 16 18" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`;
const luvas=(c,xe,xd,y)=>`<g class="bE"><path d="M${xe} ${y}q-16 0-17 17" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="${xe-17}" cy="${y+19}" r="6" fill="#fff"/></g><g class="bD"><path d="M${xd} ${y}q16 0 17 17" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="${xd+17}" cy="${y+19}" r="6" fill="#fff"/></g>`;
const pernas=(c,x,y)=>[[x-11,'pE'],[x+11,'pD']].map(([p,k])=>`<g class="${k}"><path d="M${p} ${y}v13" stroke="${c}" stroke-width="5" stroke-linecap="round"/><ellipse cx="${p}" cy="${y+15}" rx="8" ry="4.5" fill="${c}"/></g>`).join('');
const brilho=(id,a,b)=>`<defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>`;
const cabeca=(id,x,y,oca)=>`<ellipse cx="${x}" cy="${y}" rx="33" ry="25" transform="rotate(-20 ${x} ${y})" fill="url(#${id})"/><ellipse cx="${x-12}" cy="${y-15}" rx="9" ry="4" transform="rotate(-25 ${x-12} ${y-15})" fill="#fff" opacity=".5"/>`;
const rosto=(x,y)=>`<g transform="translate(${x} ${y}) scale(.85) translate(-60 -70)">${cara(70,49,71)}</g>`;
function nota(id,tipo,a,b){
 const haste=`<rect x="79" y="12" width="8" height="86" rx="4" fill="${b}"/>`;
 const band=y=>`<path d="M85 ${y}c2 16 30 18 27 46-1 8-4 12-6 14 6-28-10-32-21-37z" fill="${b}"/>`;
 const extra={seminima:'',colcheia:band(12),semicolcheia:band(12)+band(30),minima:''}[tipo];
 return brilho(id,a,b)+pernas(b,56,119)+haste+extra+cabeca(id,56,98)+(tipo=='minima'?`<ellipse cx="56" cy="98" rx="26" ry="18" transform="rotate(-20 56 98)" fill="#fff" opacity=".85"/>`:'')+luvas(b,27,84,100)+rosto(56,95);
}
const gemeas=(id,a,b)=>brilho(id,a,b)+pernas(b,28,119)+pernas(b,92,111)+
 `<rect x="45" y="30" width="7" height="72" fill="${b}"/><rect x="109" y="14" width="7" height="80" fill="${b}"/><path d="M45 30L116 12v16L45 46z" fill="${b}"/>`+
 `<g transform="translate(28 101) scale(.8) translate(-28 -101)">${cabeca(id,28,101)}</g><g transform="translate(92 93) scale(.8) translate(-92 -93)">${cabeca(id,92,93)}</g>`+luvas(b,8,112,103)+rosto(28,99)+rosto(92,91);
const DESENHO={
 nota:nota('g0','colcheia','#ffe27a','#d98e00'),
 re:nota('g1','seminima','#ff9ecb','#c2367a'),
 mi:nota('g2','semicolcheia','#8fe3ff','#1479c9'),
 fa:nota('g3','minima','#b9f27c','#3f9420'),
 gemeas:gemeas('g4','#d9a8ff','#7b2fc4'),
 fones:`<defs><radialGradient id="f1" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#c9b2ff"/><stop offset="1" stop-color="#5a32c4"/></radialGradient><linearGradient id="f2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4fb"/><stop offset=".5" stop-color="#9a9ab5"/><stop offset="1" stop-color="#e2e2ee"/></linearGradient></defs>`+
  pernas('#4527a0',52,119)+
  `<ellipse cx="96" cy="66" rx="17" ry="25" fill="#3b2285"/><ellipse cx="91" cy="66" rx="10" ry="22" fill="#241845"/>
  <path d="M34 66C28-4 106-6 100 46" fill="none" stroke="#3b2285" stroke-width="15" stroke-linecap="round"/><path d="M34 66C28-4 106-6 100 46" fill="none" stroke="url(#f2)" stroke-width="5" stroke-linecap="round"/><path d="M48 19q18-13 36-2" fill="none" stroke="#241845" stroke-width="13" stroke-linecap="round"/>
  <path class="cabo" d="M84 108q24 2 18 16t10 12" fill="none" stroke="#b9a5ff" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse cx="65" cy="84" rx="31" ry="36" fill="#241845"/><ellipse cx="55" cy="84" rx="34" ry="37" fill="url(#f1)"/><ellipse cx="55" cy="84" rx="28" ry="31" fill="none" stroke="url(#f2)" stroke-width="3"/><ellipse cx="42" cy="62" rx="10" ry="5" transform="rotate(-35 42 62)" fill="#fff" opacity=".55"/>`+
  luvas('#5a32c4',25,87,92)+rosto(55,80),
 pilha:`<defs><linearGradient id="p1"><stop offset="0" stop-color="#00695c"/><stop offset=".3" stop-color="#6dffe4"/><stop offset=".65" stop-color="#14c4a5"/><stop offset="1" stop-color="#00594e"/></linearGradient><linearGradient id="p2"><stop offset="0" stop-color="#8a5208"/><stop offset=".3" stop-color="#ffe7a8"/><stop offset=".65" stop-color="#e09a2b"/><stop offset="1" stop-color="#7a4706"/></linearGradient><linearGradient id="p3"><stop offset="0" stop-color="#6b7880"/><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#66737b"/></linearGradient><clipPath id="p4"><rect x="30" y="20" width="60" height="96" rx="11"/></clipPath></defs>`+
  pernas('#00695c',60,116)+
  `<rect x="49" y="8" width="22" height="15" rx="4" fill="url(#p3)"/><ellipse cx="60" cy="9" rx="11" ry="3.5" fill="#eef3f5"/>
  <g clip-path="url(#p4)"><rect x="30" y="20" width="60" height="96" fill="url(#p1)"/><rect x="30" y="20" width="60" height="25" fill="url(#p2)"/><rect x="30" y="45" width="60" height="3" fill="url(#p3)"/><rect x="30" y="110" width="60" height="6" fill="url(#p3)"/><rect x="38" y="20" width="6" height="96" fill="#fff" opacity=".3"/></g>
  <path d="M60 26v14M53 33h14" stroke="#5a3400" stroke-width="4" stroke-linecap="round"/>
  <rect x="42" y="91" width="36" height="16" rx="4" fill="#06352f"/><g class="carga" fill="#b6ff5c"><rect x="45" y="94" width="8" height="10" rx="2"/><rect x="56" y="94" width="8" height="10" rx="2"/><rect x="67" y="94" width="8" height="10" rx="2"/></g>
  <path class="raio" d="M103 14L89 36h9l-5 18 19-26h-10l7-14z" fill="#ffe14d" stroke="#e09a00" stroke-width="2" stroke-linejoin="round"/>`+
  luvas('#00897b',31,89,76)+rosto(60,66)
};
function lerQuieto(){
 try{const v=localStorage.getItem('ajudantes-quietos');if(v)return v==='1'}catch{}
 return matchMedia('(prefers-reduced-motion: reduce)').matches
}
export function iniciarAjudantes(){
let vivo=true,quadro=0;
const host=document.createElement('div');host.id='ajudantes';
const leve=document.documentElement.classList.contains('is-webview');document.body.appendChild(host);
const R=host.attachShadow({mode:'open'});
R.innerHTML=`<style>
:host{--chao:calc(var(--player-h,0px) + var(--mobile-nav-h,0px) + 10px)}
.m{position:fixed;left:0;top:0;width:76px;height:89px;border:0;background:none;padding:0;cursor:pointer;z-index:80;will-change:transform;-webkit-tap-highlight-color:transparent;touch-action:none}
.m[hidden]{display:none}
.m svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 6px 5px #0006)}
.olho{transform-box:fill-box;transform-origin:center}.pisca .olho{transform:scaleY(.1)}
.boca{display:none}.fala .boca,.canta .boca{display:block;transform-box:fill-box;transform-origin:center;animation:fala .22s infinite alternate}.fala .sorriso,.canta .sorriso{display:none}
.bE,.bD,.pE,.pD{transform-box:fill-box}.bE{transform-origin:100% 0}.bD{transform-origin:0 0}.pE,.pD{transform-origin:50% 0}
.anda .pE{animation:perna .25s infinite alternate}.anda .pD{animation:perna .25s infinite alternate-reverse}
.anda .bE,.anda .bD{animation:balanca .25s infinite alternate}
.festeja .bE{animation:braco .35s infinite alternate}.festeja .bD{animation:braco2 .35s infinite alternate}
.festeja .pE{animation:perna .2s infinite alternate}
@keyframes perna{from{transform:rotate(30deg)}to{transform:rotate(-30deg)}}
@keyframes balanca{from{transform:rotate(-25deg)}to{transform:rotate(25deg)}}
@keyframes braco{to{transform:rotate(130deg)}}@keyframes braco2{to{transform:rotate(-130deg)}}
@keyframes fala{from{transform:scaleY(.3)}}
.n{position:fixed;font-size:20px;pointer-events:none;z-index:79;animation:sobe 1.4s forwards}
@keyframes sobe{to{transform:translateY(-70px) rotate(40deg);opacity:0}}
.cabo{transform-box:fill-box;transform-origin:0 0;animation:cabo .9s ease-in-out infinite alternate}@keyframes cabo{to{transform:rotate(16deg)}}
.carga rect{animation:carga 1.8s infinite}.carga rect:nth-child(2){animation-delay:.3s}.carga rect:nth-child(3){animation-delay:.6s}@keyframes carga{0%,20%{opacity:.15}40%,100%{opacity:1}}
.raio{transform-box:fill-box;transform-origin:center;animation:raio 1.3s infinite}@keyframes raio{0%,60%,100%{opacity:0;transform:scale(.6)}70%,90%{opacity:1;transform:scale(1.1)}80%{opacity:.3}}
.b{position:fixed;left:12px;right:12px;max-width:320px;margin:auto;bottom:var(--chao);background:#fff;color:#1b1430;border-radius:18px;padding:14px;font:15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px #0008;z-index:81}
.b[hidden]{display:none}.b b{display:block}
.b button{display:block;width:100%;margin-top:8px;padding:9px;border:0;border-radius:10px;background:#eee8ff;color:#1b1430;font:inherit;text-align:left}
.b .x{position:absolute;top:4px;right:6px;width:30px;margin:0;background:none;text-align:center}
.z{position:fixed;left:10px;bottom:var(--chao);width:44px;height:44px;border-radius:50%;border:0;background:#fffd;font-size:20px;z-index:80}.z.s{left:62px}.z[hidden]{display:none}
${leve?'.m svg{filter:none}':''}
</style><div class="b" hidden></div><button class="z s" aria-label="Ligar ou desligar as vozes">🔊</button><button class="z" aria-label="Sossegar ou acordar os ajudantes">💤</button>`;
const FUNDO=()=>{const r=R.querySelector('.z').getBoundingClientRect();return Math.max(10,innerHeight-r.bottom)};
const balao=R.querySelector('.b'),z=R.querySelector('.z:not(.s)'),bs=R.querySelector('.s'),bichos={};
let aberto=null,tocar=false,festaAte=0,quieto=lerQuieto(),tFala,emFesta=false;
const W=()=>document.documentElement.clientWidth,H=()=>innerHeight;
const azar=(a,b)=>a+Math.random()*(b-a);
const dentroX=x=>Math.max(14,Math.min(x,W()-90)),dentroY=y=>Math.max(28,Math.min(y,H()-112));
const destino=()=>({x:azar(0,W()-76),y:azar(10,Math.max(20,H()-89-FUNDO()))});
Object.keys(DESENHO).forEach((id,i)=>{
 const el=document.createElement('button');el.className='m';el.setAttribute('aria-label','Ajudante '+(AJUDA[id]?AJUDA[id].nome:'nota '+id));
 el.innerHTML=`<svg viewBox="0 0 120 140">${DESENHO[id]}</svg>`;
 const p=destino(),o={id,el,i,svg:el.firstChild,x:p.x,y:p.y,ato:'parado',t0:0,dur:500,de:p,para:p};
  el.onclick=()=>abrir(id);R.appendChild(el);bichos[id]=o;
 (function pisca(){if(vivo)setTimeout(()=>{el.classList.add('pisca');setTimeout(()=>el.classList.remove('pisca'),130);pisca()},azar(2000,5000))})();
});
const lista=()=>Object.values(bichos);
function faz(o,ato,dur,para){o.ato=ato;o.t0=performance.now();o.dur=dur;o.de={x:o.x,y:o.y};o.para=para||o.de;
 o.el.classList.toggle('anda',ato=='andar'||ato=='roda');o.el.classList.toggle('festeja',['dancar','saltar','mortal','piao','ciranda'].includes(ato))}
function escolhe(o){
 const a=['andar','andar','saltar','saltar','rodopiar','mortal','dancar','piao','roda'][Math.random()*(tocar?9:9)|0];
 const d=destino();
 if(a=='andar'){faz(o,a,Math.max(900,Math.hypot(d.x-o.x,d.y-o.y)*7),d)}
 else if(a=='saltar'||a=='mortal')faz(o,a,1100,d);
 else if(a=='roda')faz(o,a,1800,{x:d.x,y:o.y});
 else faz(o,a,azar(1200,2200));
}
function particula(o){const n=document.createElement('span');n.className='n';n.textContent=o.id=='pilha'?'⚡':o.id=='fones'?['🎶',')))'][Math.random()*2|0]:['♪','♫','♬','✨'][Math.random()*4|0];n.style.color=`hsl(${azar(0,360)} 90% 70%)`;n.style.left=o.x+azar(10,60)+'px';n.style.top=o.y+'px';R.appendChild(n);setTimeout(()=>n.remove(),1400)}
function passo(t){
 const festa=!quieto&&(tocar||t<festaAte);
 if(festa!=emFesta){emFesta=festa;lista().forEach(o=>o.el.classList.toggle('canta',festa))}
 const roda=festa&&(t%12000)>7000, vis=lista().filter(o=>!o.el.hidden);
 vis.forEach((o,i)=>{
  let p=Math.min(1,(t-o.t0)/o.dur),rot=0,sx=1,sy=1,dy=0;
  if(o.id===aberto){const alvo={x:W()/2-38,y:Math.max(0,balao.offsetTop-92)};o.x+=(alvo.x-o.x)*.12;o.y+=(alvo.y-o.y)*.12;dy=Math.sin(t/250)*4}
  else if(quieto){o.x+=(dentroX((o.i%4)*(W()-92)/3+8)-o.x)*.08;o.y+=(H()-89-FUNDO()-55-Math.floor(o.i/4)*92-o.y)*.08}
  else if(roda){const ang=t/700+i*2*Math.PI/vis.length,r=Math.min(W(),H())*.32;o.x+=(W()/2-38+Math.cos(ang)*r-o.x)*.08;o.y+=(H()*.45+Math.sin(ang)*r-o.y)*.08;rot=Math.sin(t/150+i)*15;dy=-Math.abs(Math.sin(t/200+i))*20;if(o.ato!='ciranda')faz(o,'ciranda',300)}
  else{
   const s=p<.5?2*p*p:1-(-2*p+2)**2/2;
   o.x=o.de.x+(o.para.x-o.de.x)*s;o.y=o.de.y+(o.para.y-o.de.y)*s;
   if(o.ato=='andar'){dy=-Math.abs(Math.sin(t/110))*9;rot=Math.sin(t/110)*8}
   if(o.ato=='saltar'){dy=-Math.sin(p*Math.PI)*110;const e=p<.12||p>.88;sx=e?1.2:.92;sy=e?.8:1.1}
   if(o.ato=='mortal'){dy=-Math.sin(p*Math.PI)*130;rot=s*360}
   if(o.ato=='rodopiar')sx=Math.cos(p*Math.PI*6);
   if(o.ato=='piao'){rot=s*1080;dy=-Math.sin(p*Math.PI)*40}
   if(o.ato=='roda')rot=s*720*(o.para.x>o.de.x?1:-1);
   if(o.ato=='dancar'){rot=Math.sin(t/140)*25;dy=-Math.abs(Math.sin(t/140))*24;sy=1+Math.sin(t/70)*.08}
   if(p>=1)escolhe(o);
  }
  o.x=dentroX(o.x);o.y=dentroY(o.y);
  o.el.style.transform=`translate(${o.x}px,${dentroY(o.y+dy)}px)`;
  o.svg.style.transform=`rotate(${rot}deg) scale(${sx},${sy})`;
  if(!quieto&&Math.random()<(leve?.3:1)*(festa?.03:o.ato=='piao'?.05:.002))particula(o);
 });
 if(vivo)quadro=requestAnimationFrame(passo);
}
let som=true,fala=null;const voz='speechSynthesis' in window;
if(voz)speechSynthesis.getVoices();
function calar(){fala=null;if(voz)speechSynthesis.cancel()}
function falar(id,texto){
 calar();if(!voz||!som)return;
 const u=new SpeechSynthesisUtterance(texto.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,''));
 const v=speechSynthesis.getVoices(),pt=v.find(x=>/pt[-_]PT/i.test(x.lang))||v.find(x=>/^pt/i.test(x.lang));
 if(pt)u.voice=pt;u.lang=pt?pt.lang:'pt-PT';[u.pitch,u.rate]=VOZ[id];
 const el=bichos[id].el;
 u.onstart=()=>{if(fala===u)el.classList.add('fala')};
 u.onend=u.onerror=()=>{if(fala===u){fala=null;el.classList.remove('fala')}};
 fala=u;speechSynthesis.speak(u);
}
/* os olhos seguem o dedo */
function olhar(e){for(const o of lista()){const r=o.el.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,d=Math.hypot(dx,dy)||1;
 o.el.querySelectorAll('.iris').forEach(i=>i.style.transform=`translate(${dx/d*3}px,${dy/d*3}px)`)}}
addEventListener('pointermove',olhar,{passive:true});addEventListener('pointerdown',olhar,{passive:true});
function dizer(id,texto,faq){
 aberto=id;balao.hidden=false;balao.innerHTML='<button class="x" aria-label="Fechar">✕</button><b></b><span></span>';
 balao.querySelector('b').textContent=AJUDA[id].nome;balao.querySelector('.x').onclick=fechar;
 const s=balao.querySelector('span'),el=bichos[id].el;let n=0;
 clearInterval(tFala);lista().forEach(o=>o.el.classList.remove('fala'));el.classList.add('fala');
 tFala=setInterval(()=>{const l=Array.from(texto);s.textContent=l.slice(0,++n).join('');if(n>=l.length){clearInterval(tFala);if(!fala)el.classList.remove('fala')}},28);
 falar(id,texto);
 (faq||[]).forEach(([p,r])=>{const q=document.createElement('button');q.textContent=p;q.onclick=()=>dizer(id,r,faq);balao.appendChild(q)});
}
function abrir(id){dizer(id,AJUDA[id].ola,AJUDA[id].faq)}
function fechar(){balao.hidden=true;if(aberto)faz(bichos[aberto],'saltar',1000,destino());aberto=null;calar();clearInterval(tFala);lista().forEach(o=>o.el.classList.remove('fala'))}
bs.onclick=()=>{som=!som;bs.textContent=som?'🔊':'🔇';if(!som)calar()};
z.onclick=()=>{quieto=!quieto;try{localStorage.setItem('ajudantes-quietos',quieto?'1':'0')}catch{}z.textContent=quieto?'🎉':'💤';fechar();lista().forEach(o=>{o.el.classList.remove('anda','festeja');faz(o,'parado',300)})};
if(quieto)z.textContent='🎉';
if(!voz)bs.hidden=true;
function musica(on){tocar=on}
function festa(){if(quieto)z.onclick();festaAte=performance.now()+20000}
quadro=requestAnimationFrame(passo);
return {
 musica,
 erro(){dizer('pilha',"Ups! Ficaste sem internet?",AJUDA.pilha.faq)},
 parar(){vivo=false;cancelAnimationFrame(quadro);clearInterval(tFala);calar();removeEventListener('pointermove',olhar);removeEventListener('pointerdown',olhar);host.remove()}
};
}
