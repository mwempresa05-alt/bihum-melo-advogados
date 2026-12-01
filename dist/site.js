const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion:reduce)'), menu=$('#menu'), burger=$('.burger');
function toggleMenu(open){menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');burger.textContent=open?'×':'☰'}
burger.onclick=()=>toggleMenu(!menu.classList.contains('open'));
menu.onclick=()=>toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){toggleMenu(false);burger.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggleMenu(false)});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}}),{threshold:.08});
all('.reveal').forEach(el=>observer.observe(el));
const sections=all('#menu a').map(a=>$(a.hash));
let scheduled=false;
function scrollUpdate(){scheduled=false;const y=window.scrollY;$('.progress').style.transform='scaleX('+ y/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')';const active=sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.45).pop()||sections[0];all('#menu a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+active.id);if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});$('.float').classList.toggle('show',y>$('.hero').offsetHeight&&$('#contatos-oficiais').getBoundingClientRect().top>innerHeight*.7);if(!reduced.matches&&innerWidth>940&&y<900)$('.heroimg').style.transform='translateY('+Math.min(30,y*.06)+'px)'}
function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollUpdate)}}
addEventListener('scroll',queue,{passive:true});scrollUpdate();
const track=$('.track'),cards=all('.card');
function metrics(){const step=cards[1].offsetLeft-cards[0].offsetLeft;return {step,first:Math.round(track.scrollLeft/step),count:Math.max(1,Math.round(track.clientWidth/step))}}
function updateDots(first,count){
  const holder=$('.page-dots'), pages=Math.ceil(cards.length/count);
  if(holder.children.length!==pages){
    holder.replaceChildren();
    for(let i=0;i<pages;i++){
      const dot=document.createElement('button');dot.setAttribute('aria-label','Página '+(i+1)+' de '+pages);
      dot.onclick=()=>track.scrollTo({left:i*count*metrics().step,behavior:reduced.matches?'instant':'smooth'});holder.append(dot);
    }
  }
  Array.from(holder.children).forEach((dot,i)=>dot.setAttribute('aria-current',String(i===Math.ceil(first/count))));
}
function position(){let {first,count}=metrics();const last=track.scrollLeft+track.clientWidth>=track.scrollWidth-3;if(last)first=Math.max(0,cards.length-count);updateDots(first,count);$('#position').value=(first+1)+(count>1?' – '+Math.min(first+count,cards.length):'')+' de '+cards.length;$('#prev').disabled=track.scrollLeft<3;$('#next').disabled=last;cards.forEach((c,i)=>{c.classList.toggle('neighbor',count===3&&i!==first+1);c.style.setProperty('--tilt',i<=first?'2deg':'-2deg')})}
function slide(dir){const {step,count,first}=metrics();track.scrollTo({left:(first+dir*count)*step,behavior:reduced.matches?'instant':'smooth'})}
$('#prev').onclick=()=>slide(-1);$('#next').onclick=()=>slide(1);
track.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();slide(e.key==='ArrowRight'?1:-1)}};
track.addEventListener('scroll',position,{passive:true});addEventListener('resize',()=>{position();queue();if(innerWidth>940)toggleMenu(false)});position();
all('.profctrl button').forEach((b,i)=>b.onclick=()=>$('.profiles').scrollTo({left:i*$('.profiles').scrollWidth,behavior:reduced.matches?'instant':'smooth'}));
const dlg=$('dialog');dlg.setAttribute('aria-labelledby','modalTitle');
all('.more').forEach(b=>b.onclick=()=>{$('#modalTitle').textContent=b.dataset.title;$('#modalText').textContent=b.dataset.detail;dlg.showModal()});$('.dismiss').onclick=()=>dlg.close();dlg.querySelector('a').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
// Profile links follow the visible contact layout at each viewport size.
function updateContactLinks(){
  const mobile=matchMedia('(max-width:760px)').matches;
  for(const person of ['sandra','maria']){
    const panel=document.querySelector('.contact[id="'+person+'"],.contact[data-person="'+person+'"]');
    const phone=document.querySelector('.phone-'+person);
    panel.dataset.person=person;
    (mobile?panel:phone).removeAttribute('id');
    (mobile?phone:panel).id=person;
  }
}
updateContactLinks();
matchMedia('(max-width:760px)').addEventListener('change',updateContactLinks);
const valuesStrip=$('.ethics'), valuesButton=$('.pause-values'), autoButton=$('.auto-pause');
function setPauseLabel(button,paused,name){
  button.textContent=paused?'▷':'Ⅱ';
  button.setAttribute('aria-label',(paused?'Retomar ':'Pausar ')+name);
}
valuesButton.onclick=()=>setPauseLabel(valuesButton,valuesStrip.classList.toggle('paused'),'faixa de valores');
let manualPause=false, trackVisible=false, timer;
function scheduleSlide(){
  clearTimeout(timer);
  if(manualPause||!trackVisible||reduced.matches||document.hidden||dlg.open)return;
  timer=setTimeout(()=>{
    if(!track.contains(document.activeElement)&&!(matchMedia('(hover:hover)').matches&&track.matches(':hover'))){
      if($('#next').disabled)track.scrollTo({left:0,behavior:'smooth'});else slide(1);
    }
    scheduleSlide();
  },6000);
}
autoButton.onclick=()=>{manualPause=!manualPause;setPauseLabel(autoButton,manualPause,'carrossel');scheduleSlide()};
new IntersectionObserver(([entry])=>{trackVisible=entry.isIntersecting;scheduleSlide()},{threshold:0.45}).observe(track);
track.addEventListener('scroll',scheduleSlide,{passive:true});
document.addEventListener('visibilitychange',scheduleSlide);
reduced.addEventListener('change',scheduleSlide);
new MutationObserver(scheduleSlide).observe(dlg,{attributes:true,attributeFilter:['open']});
