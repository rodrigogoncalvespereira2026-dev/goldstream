/* Ajudantes GoldStream: Nota, Fones e Pilha.
   Usar: carregar este ficheiro com uma tag script, mesmo antes do fim do body.
   Ajusta o texto em AJUDA e a altura em FUNDO (px acima do fundo, p.ex. por causa do leitor). */
(function(){
const FUNDO = 90;
const TOPO = 82;
const AJUDA = {
 nota:{nome:"Nota",ola:"Olá! Sou a Nota. Mostro-te como isto funciona 🎵",faq:[
  ["Como começo?","Escolhe uma música e toca nela. Depois é só ouvir!"],
  ["Quem são vocês?","A Nota explica a app (e traz as irmãs para a festa), o Fones ajuda a procurar e o Pilha ajuda quando algo falha."]]},
 fones:{nome:"Fones",ola:"Yo! Sou o Fones. Procuras alguma música? 🎧",faq:[
  ["Como procuro uma música?","Escreve o nome da música ou do artista na pesquisa."],
  ["Não encontro a música","Experimenta só uma parte do nome, ou procura pelo artista."]]},
 pilha:{nome:"Pilha",ola:"Bzzz! Sou o Pilha. Algo não funciona? ⚡",faq:[
  ["A música não toca","Vê se tens internet e o volume ligado. Depois atualiza a página."],
  ["A app está lenta","Pode estar a acordar o servidor. Espera um minuto e tenta outra vez."]]},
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
const host=document.createElement('div');document.body.appendChild(host);
const R=host.attachShadow({mode:'open'});
R.innerHTML=`<style>
.m{position:fixed;left:0;top:0;width:76px;height:89px;border:0;background:none;padding:0;cursor:pointer;z-index:9999;will-change:transform;-webkit-tap-highlight-color:transparent;touch-action:none}
.m[hidden]{display:none}
:host(.em-chat) .m:not(.na-pagina){display:none}
:host(.em-chat) .m.na-pagina{pointer-events:none}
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
.n{position:fixed;font-size:20px;pointer-events:none;z-index:9998;animation:sobe 1.4s forwards}
@keyframes sobe{to{transform:translateY(-70px) rotate(40deg);opacity:0}}
.cabo{transform-box:fill-box;transform-origin:0 0;animation:cabo .9s ease-in-out infinite alternate}@keyframes cabo{to{transform:rotate(16deg)}}
.carga rect{animation:carga 1.8s infinite}.carga rect:nth-child(2){animation-delay:.3s}.carga rect:nth-child(3){animation-delay:.6s}@keyframes carga{0%,20%{opacity:.15}40%,100%{opacity:1}}
.raio{transform-box:fill-box;transform-origin:center;animation:raio 1.3s infinite}@keyframes raio{0%,60%,100%{opacity:0;transform:scale(.6)}70%,90%{opacity:1;transform:scale(1.1)}80%{opacity:.3}}
.b{position:fixed;left:12px;right:12px;max-width:320px;margin:auto;bottom:${FUNDO}px;background:#fff;color:#1b1430;border-radius:18px;padding:14px;font:15px/1.4 system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px #0008;z-index:10000}
.b[hidden]{display:none}.b b{display:block}
.b button{display:block;width:100%;margin-top:8px;padding:9px;border:0;border-radius:10px;background:#eee8ff;color:#1b1430;font:inherit;text-align:left}
.b .conv{max-height:150px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin:8px 0 2px;text-align:left}
.b .msg{padding:7px 9px;border-radius:10px;font-size:13.5px;line-height:1.35;max-width:88%}
.b .msg.a{align-self:flex-start;background:#f1ecff}
.b .msg.u{align-self:flex-end;background:#ffe6a3}
.b .p{display:flex;gap:6px;margin-top:8px}
.b .p input{flex:1;min-width:0;padding:8px 9px;border:1px solid #d9d2ee;border-radius:10px;font:inherit;font-size:13px}
.b .p button{width:auto;margin:0;padding:8px 12px;border-radius:10px;background:#ffc933;font-weight:700;text-align:center}
.b .x{position:absolute;top:4px;right:6px;width:30px;margin:0;background:none;text-align:center}
.b .ctrl{display:flex;gap:8px;justify-content:center;margin-top:8px}
.b .ctrl button{width:auto;margin:0;padding:6px 12px;border-radius:999px;background:#eee8ff;font-size:16px;text-align:center}
</style><div class="b" hidden></div>`;
const balao=R.querySelector('.b'),bichos={};
const CHAVE='sonora:ajudantes-ativos';let ativos=false;try{ativos=localStorage.getItem(CHAVE)==='1'}catch{}
let aberto=null,tocar=false,festaAte=0,quieto=matchMedia('(prefers-reduced-motion: reduce)').matches,tFala,emFesta=false,aCorrer=false;
const W=()=>document.documentElement.clientWidth,H=()=>innerHeight;
const azar=(a,b)=>a+Math.random()*(b-a);
/* Os ajudantes ficam fora da topbar, da barra de baixo e da barra lateral: a navegação fica livre. */
let ladoEsq=0;
const medirLado=()=>{const s=document.querySelector('.sidebar'); if(!s)return; const r=s.getBoundingClientRect(); ladoEsq=r.width>0?Math.max(0,r.right):0};
medirLado();setInterval(medirLado,700);window.addEventListener('resize',medirLado);
const dentroX=x=>Math.max(ladoEsq+14,Math.min(x,W()-90)),dentroY=y=>Math.max(TOPO,Math.min(y,H()-112));
/* Na página do chat o mascote fica fixo em cima, ao centro. */
const centroTopo=()=>({x:dentroX((W()-76)/2),y:TOPO+4});
const destino=()=>({x:azar(ladoEsq,Math.max(ladoEsq+10,W()-76)),y:azar(TOPO,Math.max(TOPO+20,H()-89-FUNDO))});
Object.keys(DESENHO).forEach((id,i)=>{
 const el=document.createElement('button');el.className='m';el.setAttribute('aria-label','Ajudante '+(AJUDA[id]?AJUDA[id].nome:'nota '+id));
 el.innerHTML=`<svg viewBox="0 0 120 140">${DESENHO[id]}</svg>`;
 const p=destino(),o={id,el,i,svg:el.firstChild,x:p.x,y:p.y,ato:'parado',t0:0,dur:500,de:p,para:p,arrasto:false,moveu:false,offX:0,offY:0,m0x:0,m0y:0};
 el.onclick=()=>{if(o.moveu){o.moveu=false;return}abrir(id)};
 el.addEventListener('pointerdown',e=>{
  if(!ativos)return;
  const r=el.getBoundingClientRect();
  o.arrasto=true;o.moveu=false;o.offX=e.clientX-r.left;o.offY=e.clientY-r.top;o.m0x=e.clientX;o.m0y=e.clientY;
  el.classList.remove('anda','festeja');
  try{el.setPointerCapture(e.pointerId)}catch{}
 });
 el.addEventListener('pointermove',e=>{
  if(!o.arrasto)return;
  if(Math.hypot(e.clientX-o.m0x,e.clientY-o.m0y)>6)o.moveu=true;
  if(o.moveu){o.x=dentroX(e.clientX-o.offX);o.y=dentroY(e.clientY-o.offY);el.style.transform=`translate(${o.x}px,${o.y}px)`}
 });
 const soltar=e=>{
  if(!o.arrasto)return;
  o.arrasto=false;
  try{el.releasePointerCapture(e.pointerId)}catch{}
  el.style.transform=`translate(${o.x}px,${o.y}px)`;
 };
 el.addEventListener('pointerup',soltar);
 el.addEventListener('pointercancel',soltar);
 R.appendChild(el);bichos[id]=o;
 (function pisca(){setTimeout(()=>{el.classList.add('pisca');setTimeout(()=>el.classList.remove('pisca'),130);pisca()},azar(2000,5000))})();
});
const lista=()=>Object.values(bichos);
function faz(o,ato,dur,para){o.ato=ato;o.t0=performance.now();o.dur=dur;o.de={x:o.x,y:o.y};o.para=para||o.de;
 o.el.classList.toggle('anda',ato=='andar'||ato=='roda');o.el.classList.toggle('festeja',tocar&&['dancar','saltar','mortal','piao','ciranda'].includes(ato))}
function escolhe(o){
 // Sem música só andam e saltam; a dança fica para quando há uma faixa a tocar.
 const a = tocar
  ? ['andar','andar','saltar','saltar','rodopiar','mortal','dancar','piao','roda'][Math.random()*9|0]
  : ['andar','andar','andar','parado'][Math.random()*4|0];
 const d=destino();
 if(a=='andar'){faz(o,a,Math.max(900,Math.hypot(d.x-o.x,d.y-o.y)*7),d)}
 else if(a=='parado')faz(o,a,azar(1500,3000));
 else if(a=='saltar'||a=='mortal')faz(o,a,1100,d);
 else if(a=='roda')faz(o,a,1800,{x:d.x,y:o.y});
 else faz(o,a,azar(1200,2200));
}
function particula(o){const n=document.createElement('span');n.className='n';n.textContent=o.id=='pilha'?'⚡':o.id=='fones'?['🎶',')))'][Math.random()*2|0]:['♪','♫','♬','✨'][Math.random()*4|0];n.style.color=`hsl(${azar(0,360)} 90% 70%)`;n.style.left=o.x+azar(10,60)+'px';n.style.top=o.y+'px';R.appendChild(n);setTimeout(()=>n.remove(),1400)}
function passo(t){
 if(!ativos&&idPagina===null){aCorrer=false;return}
 const festa=!quieto&&tocar;
 if(festa!=emFesta){emFesta=festa;lista().forEach(o=>o.el.classList.toggle('canta',festa))}
 const roda=festa&&(t%12000)>7000, vis=lista().filter(o=>!o.el.hidden);
 vis.forEach((o,i)=>{
  if(o.arrasto){o.el.style.transform=`translate(${o.x}px,${o.y}px)`;return}
  let p=Math.min(1,(t-o.t0)/o.dur),rot=0,sx=1,sy=1,dy=0;
  if(o.id===aberto){const alvo={x:W()/2-38,y:Math.max(0,balao.offsetTop-92)};o.x+=(alvo.x-o.x)*.12;o.y+=(alvo.y-o.y)*.12;dy=Math.sin(t/250)*4}
  else if(idPagina!==null&&o.id===idPagina){const c=centroTopo();o.x+=(c.x-o.x)*.15;o.y+=(c.y-o.y)*.15;if(!quieto)dy=Math.sin(t/300)*3}
  else if(quieto){o.x+=(dentroX((o.i%4)*(W()-92)/3+8)-o.x)*.08;o.y+=(H()-89-FUNDO-55-Math.floor(o.i/4)*92-o.y)*.08}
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
  if(!quieto&&Math.random()<(festa?.03:o.ato=='piao'?.05:.002))particula(o);
 });
 requestAnimationFrame(passo);
}
let som=true,fala=null,conversa=[];const voz='speechSynthesis' in window;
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
/* Base de ajuda: o ajudante percebe o problema pelas palavras e responde. */
const RESPOSTAS=[
 {t:['nao toca','sem som','nao ouve','nao ouco','nao consigo ouvir','silencio','sem audio','volume','mudo'],r:'Vê se tens internet e o volume ligado. Depois vai a Definições → App → "Recarregar conteúdo". Se continuar, fecha e abre a app outra vez.'},
 {t:['lenta','lento','nao abre','nao carrega','preso','presa','engasga','bloqueia','demora'],r:'Pode estar a acordar o servidor. Espera um minuto e tenta outra vez. Se continuar, recarrega o conteúdo em Definições → App.'},
 {t:['erro','falha','falhou','avaria','nao funciona','bug','quebrou','deu erro'],r:'Diz-me o que estavas a fazer e a mensagem que apareceu. Entretanto podes tentar recarregar o conteúdo em Definições → App.'},
 {t:['atualizar','atualizacao','instalar','instalacao','apk','download','baixar','descarregar','versao'],r:'Vai a Definições → App → "Verificar atualização". Se a atualização automática não funcionar, usa "Baixar o APK" e instala o ficheiro no telemóvel.'},
 {t:['conta','entrar','login','email','password','palavra passe','sessao','terminar sessao','sair'],r:'Confirma o email e a palavra-passe e tenta entrar outra vez. Se a conta continuar a falhar, fecha e abre a app. Podes terminar a sessão em Definições → A tua conta.'},
 {t:['pagina','site','ecra','tela','branco','preto','nao aparece','nao vejo nada'],r:'Recarrega a página. Se o ecrã ficar em branco ou preto, espera um pouco e tenta outra vez; o servidor pode estar a acordar.'},
 {t:['auriculares','altifalante','som no telemovel','sem som no computador','silenciado'],r:'Vê o volume do telemóvel e se há auriculares ligados. No navegador, confirma também se o separador não está em silêncio.'},
 {t:['parou','salta','corta','pausa','para no meio','salta de musica','musica para'],r:'Se a música parar ou saltar, verifica a internet e tenta recarregar o conteúdo em Definições → App. Com pouca rede, espera um pouco e volta a tentar.'},
 {t:['procurar','pesquisar','buscar','pesquisa','encontrar','nome da musica','nome do artista'],r:'Escreve o nome da música ou do artista no campo de procura, no topo. Os resultados aparecem à medida que escreves.'},
 {t:['nao encontro','nao acho','nao aparece','sem resultado','nao existe','sem sucesso'],r:'Experimenta escrever só uma parte do nome ou procurar pelo artista. Também podes colar um link do YouTube ou do TikTok em Definições → Reprodução → Tocar por link.'},
 {t:['voz','falar','microfone','ditar','dizer o nome'],r:'Toca no microfone dentro do campo de procura e diz o nome da música. A app escreve o que ouvires e procura.'},
 {t:['link','youtube','tiktok','colar','url'],r:'Vai a Definições → Reprodução → Tocar por link. Cola um link do YouTube ou do TikTok e a música começa a tocar.'},
 {t:['pesquisa nao','resultados','pesquisa lenta'],r:'Vê se tens internet e escreve pelo menos duas letras. Se a pesquisa continuar vazia, tenta recarregar a página.'},
 {t:['artista','album','albuns','biblioteca','catalogo'],r:'Podes chegar aos artistas e álbuns pela pesquisa e pela Biblioteca. Na pesquisa, escreve o nome do artista ou do álbum.'},
 {t:['genero','generos','estilos','synthwave'],r:'Os géneros que escolheres ficam em "Os teus géneros", na página inicial. Toca num deles para ouvires músicas desse estilo.'},
 {t:['como comeco','como uso','como funciona','primeira vez','comecar'],r:'Escolhe uma música na página inicial e toca nela. A barra de baixo leva-te a Início, Buscar, Biblioteca, Curtidas e Definições.'},
 {t:['quem sao','ajudantes','ajudante','irmas'],r:'Somos os ajudantes da goldenstream: a Nota explica a app, o Fones ajuda a procurar e o Pilha ajuda quando algo falha. As irmãs Ré, Mi, Fá e as Gémeas juntam-se à festa.'},
 {t:['playlist','playlists','lista de musicas'],r:'Abre a Biblioteca e usa o botão para criar uma playlist. Depois podes acrescentar músicas a essa playlist.'},
 {t:['curtir','curtidas','coracao','favorito','favoritos'],r:'Toca no coração de uma música para a guardares em Curtidas. Fica na barra de baixo e na tua Biblioteca.'},
 {t:['fundo','tema','cores','aparencia','transparente','cenario'],r:'Em Definições → Aparência podes mudar o fundo, as cores do tema e ligar o fundo transparente no player.'},
 {t:['definicoes','opcoes','configuracao','ajustes','menu'],r:'Abre as Definições na barra de baixo. Lá encontras conta, aparência, reprodução, privacidade, atualizações e os ajudantes.'}
];
function responder(id,texto){
 const t=texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 let melhor=null,pontos=0;
 RESPOSTAS.forEach(item=>{let p=0;item.t.forEach(term=>{const n=term.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(t.includes(n))p+=n.includes(' ')?2:1});if(p>pontos){pontos=p;melhor=item.r}});
 if(melhor)return melhor;
 return 'Não tenho a certeza de ter percebido. Podes explicar de outra forma? Também podes tocar numa das perguntas aqui em baixo.';
}
function pinta(){
 if(!aberto)return;
 const a=AJUDA[aberto];
 balao.hidden=false;
 balao.innerHTML='<button class="x" aria-label="Fechar">✕</button><b></b><div class="conv" aria-live="polite"></div><div class="sug"></div><form class="p"><input type="text" placeholder="Escreve o teu problema…" aria-label="Escrever a pergunta" autocomplete="off"><button type="submit">Enviar</button></form><div class="ctrl"><button type="button" class="som" aria-label="Ligar ou desligar as vozes"></button><button type="button" class="sossegar" aria-label="Sossegar ou acordar os ajudantes"></button></div>';
 balao.querySelector('b').textContent=a.nome;balao.querySelector('.x').onclick=fechar;
 const conv=balao.querySelector('.conv');
 conversa.forEach(m=>{const d=document.createElement('div');d.className='msg '+m.de;d.textContent=m.texto;conv.appendChild(d)});
 conv.scrollTop=conv.scrollHeight;
 const form=balao.querySelector('.p');
 form.onsubmit=e=>{e.preventDefault();const inp=form.querySelector('input');const q=inp.value.trim();if(!q)return;inp.value='';perguntar(aberto,q)};
 const sug=balao.querySelector('.sug');
 (a.faq||[]).forEach(([p])=>{const q=document.createElement('button');q.type='button';q.textContent=p;q.onclick=()=>perguntar(aberto,p);sug.appendChild(q)});
 const bSom=balao.querySelector('.som'),bQuieto=balao.querySelector('.sossegar');
 bSom.textContent=som?'🔊':'🔇';bQuieto.textContent=quieto?'🎉':'💤';
 bSom.onclick=alternarSom;bQuieto.onclick=alternarQuieto;
}
function perguntar(id,texto){
 if(!aberto)return;
 conversa.push({de:'u',texto});
 const r=responder(id,texto);
 conversa.push({de:'a',texto:r});
 pinta();falar(id,r);
}
function dizer(id,texto){
 if(!ativos)return;
 aberto=id;conversa=[{de:'a',texto}];
 lista().forEach(o=>o.el.classList.remove('fala'));
 pinta();falar(id,texto);
}
function abrir(id){if(!ativos)return;dizer(id,AJUDA[id].ola)}
function fechar(){balao.hidden=true;if(aberto)faz(bichos[aberto],tocar?'saltar':'parado',1000,tocar?destino():undefined);aberto=null;conversa=[];calar();lista().forEach(o=>o.el.classList.remove('fala'))}
function alternarSom(){som=!som;if(!som)calar();const b=balao.querySelector('.som');if(b)b.textContent=som?'🔊':'🔇'}
function alternarQuieto(){quieto=!quieto;fechar();lista().forEach(o=>{o.el.classList.remove('anda','festeja');faz(o,'parado',300)})}
function musica(on){tocar=on;lista().forEach(o=>o.el.classList.toggle('canta',false));if(!on)lista().forEach(o=>{if(o.ato!='parado'&&o.ato!='andar')faz(o,'parado',200)})}
function festa(){if(quieto)alternarQuieto();festaAte=performance.now()+20000}
function arranca(){if(aCorrer||(!ativos&&idPagina===null))return;aCorrer=true;requestAnimationFrame(passo)}
function aplicarEstado(){
 lista().forEach(o=>{o.el.hidden=!ativos});
 if(!ativos)fechar();
 aplicarPagina(true);
 if(ativos||idPagina!==null)arranca();
}
function mostrar(){ativos=true;try{localStorage.setItem(CHAVE,'1')}catch{}aplicarEstado()}
function esconder(){ativos=false;try{localStorage.setItem(CHAVE,'0')}catch{}fechar();aplicarEstado()}
window.addEventListener('storage',e=>{if(e.key===CHAVE){const v=e.newValue==='1';if(v!==ativos){ativos=v;if(!ativos)fechar();aplicarEstado()}}});
/* Nas páginas dos chats aparece só o ajudante dessa página, como mascote. */
let idPagina=null;
const idNaPagina=()=>{const p=document.querySelector('.ajudante-page[data-ajudante]'); return p?p.getAttribute('data-ajudante'):null};
function aplicarPagina(forcar){
 const id=idNaPagina();
 if(!forcar&&id===idPagina&&host.classList.contains('em-chat')===(id!==null))return;
 const mudou=id!==idPagina;
 idPagina=id;
 host.classList.toggle('em-chat',id!==null);
 document.documentElement.classList.toggle('com-mascote',id!==null);
 if(mudou&&aberto)fechar();
 lista().forEach(o=>{
  const naPagina=id!==null&&o.id===id;
  const jaEstava=o.el.classList.contains('na-pagina');
  o.el.classList.toggle('na-pagina',naPagina);
  o.el.hidden=naPagina?false:(!ativos||id!==null);
  if(naPagina){o.el.tabIndex=-1;o.el.setAttribute('aria-hidden','true')}
  else{o.el.removeAttribute('tabindex');o.el.removeAttribute('aria-hidden')}
  if(naPagina&&!jaEstava){
   const c=centroTopo();o.x=c.x;o.y=c.y;
   o.el.style.transform=`translate(${o.x}px,${o.y}px)`;
   o.ato='parado';o.t0=performance.now();o.dur=300;o.de={x:o.x,y:o.y};o.para=o.de;
   o.el.classList.remove('anda','festeja');
  }
 });
 if(ativos||idPagina!==null)arranca();
}
const observerChat=new MutationObserver(()=>aplicarPagina());
observerChat.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-ajudante']});
aplicarEstado();
document.addEventListener('play',()=>musica(true),true);
['pause','ended'].forEach(ev=>document.addEventListener(ev,()=>musica(false),true));
/* Os bonecos não intercetam cliques: se o clique cair num botão, campo ou chat,
   passa sempre. Só abre um ajudante quando o clique é numa zona livre por cima dele. */
document.addEventListener('click',(e)=>{
 if(!ativos)return;
 const caminho=e.composedPath?e.composedPath():[];
 if(caminho.some(n=>n instanceof Element&&(n.classList.contains('b')||n.classList.contains('m'))))return;
 const alvo=e.target instanceof Element?e.target:null;
 if(alvo&&alvo.closest('button,a,input,textarea,select,label,[role="button"],[role="link"],[role="slider"],[role="textbox"],summary,[contenteditable="true"],.ajudante-page,.ajudante-chat'))return;
 for(const o of Object.values(bichos)){
  const r=o.el.getBoundingClientRect();
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){e.preventDefault();e.stopPropagation();abrir(o.id);break}
 }
},true);
window.Ajudantes={musica,abrir,festa,mostrar,esconder,ativos:()=>ativos,erro(){dizer('pilha',"Ups! Algo falhou. Queres ajuda?",AJUDA.pilha.faq)}};
})();
