// DUNIA — interactions, carousels, animation and privacy choices
const toggle=document.querySelector('.menu-toggle');
const links=document.querySelector('.nav-links');
if(toggle&&links){toggle.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));}
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
const revealItems=document.querySelectorAll('.expertise-card,.audience-list>div,.news-card,.faq-list details,.community-panel,.method-visual,.method-carousel,.platform-card,.project-card');
if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12});revealItems.forEach((item,i)=>{item.classList.add('reveal');item.style.transitionDelay=(i%4)*65+'ms';observer.observe(item);});}else revealItems.forEach(item=>item.classList.add('is-visible'));
const header=document.querySelector('.header');const updateHeader=()=>header&&header.classList.toggle('scrolled',window.scrollY>20);window.addEventListener('scroll',updateHeader,{passive:true});updateHeader();
document.querySelectorAll('.faq-list details').forEach(detail=>detail.addEventListener('toggle',()=>{if(detail.open)document.querySelectorAll('.faq-list details').forEach(other=>{if(other!==detail)other.open=false;});}));
const hero=document.querySelector('.hero'),heroArt=document.querySelector('.hero-art');
if(hero&&heroArt&&window.matchMedia('(hover:hover) and (pointer:fine)').matches&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;heroArt.style.transform=`translate(${x*8}px,${y*6}px)`;});hero.addEventListener('pointerleave',()=>heroArt.style.transform='');}

// Native-scroll carousels: buttons scroll exactly one card and touch/trackpad remain enabled.
function setupCarousel(trackSelector,prevSelector,nextSelector,countSelector){
 const track=document.querySelector(trackSelector),prev=document.querySelector(prevSelector),next=document.querySelector(nextSelector);
 if(!track||!prev||!next)return;
 const cards=[...track.children],counter=track.parentElement.querySelector(countSelector),bar=track.parentElement.querySelector('.carousel-progress>span');
 const step=()=>{const card=cards[0];return card?card.getBoundingClientRect().width+parseFloat(getComputedStyle(track).gap||0):track.clientWidth;};
 const active=()=>Math.min(cards.length-1,Math.max(0,Math.round(track.scrollLeft/step())));
 const update=()=>{const i=active();if(counter)counter.textContent=`${String(i+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`;if(bar)bar.style.width=`${((i+1)/cards.length)*100}%`;prev.disabled=i===0;next.disabled=i===cards.length-1;};
 prev.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:'smooth'}));
 next.addEventListener('click',()=>track.scrollBy({left:step(),behavior:'smooth'}));
 track.addEventListener('scroll',()=>requestAnimationFrame(update),{passive:true});
 window.addEventListener('resize',update);update();
}
setupCarousel('.platform-track','[data-platform-prev]','[data-platform-next]','.carousel-count');
setupCarousel('.project-track','[data-project-prev]','[data-project-next]','.carousel-count');

// Six-step story carousel.
const methodSlides=[...document.querySelectorAll('.method-slide')],methodCounter=document.querySelector('.method-carousel .carousel-count'),methodBar=document.querySelector('.method-carousel .carousel-progress>span'),methodImage=document.querySelector('#method-visual-image');
let methodIndex=0;
function showMethod(index){if(!methodSlides.length)return;methodIndex=(index+methodSlides.length)%methodSlides.length;methodSlides.forEach((slide,i)=>{slide.classList.toggle('is-active',i===methodIndex);slide.setAttribute('aria-hidden',String(i!==methodIndex));});const active=methodSlides[methodIndex];if(methodImage&&active.dataset.image){methodImage.src=active.dataset.image;methodImage.alt=active.dataset.imageAlt||'';}if(methodCounter)methodCounter.textContent=`${String(methodIndex+1).padStart(2,'0')} / ${String(methodSlides.length).padStart(2,'0')}`;if(methodBar)methodBar.style.width=`${((methodIndex+1)/methodSlides.length)*100}%`;}
document.querySelector('[data-method-prev]')?.addEventListener('click',()=>showMethod(methodIndex-1));
document.querySelector('[data-method-next]')?.addEventListener('click',()=>showMethod(methodIndex+1));
showMethod(0);

// Consentement : seul le choix est mémorisé. Aucun outil facultatif n'est chargé dans cette version.
const CONSENT_KEY='dunia-cookie-preferences-v1';
const banner=document.getElementById('cookie-banner'),modal=document.getElementById('cookie-modal'),analytics=document.getElementById('analytics-consent');
const readConsent=()=>{try{return JSON.parse(localStorage.getItem(CONSENT_KEY)||'null')}catch{return null}};
if(banner&&!readConsent())banner.hidden=false;
const openSettings=()=>{if(!modal)return;const c=readConsent();if(analytics)analytics.checked=!!(c&&c.analytics);modal.hidden=false;};
const closeSettings=()=>{if(modal)modal.hidden=true;};
document.querySelectorAll('[data-cookie-settings]').forEach(b=>b.addEventListener('click',openSettings));
document.querySelectorAll('[data-cookie-close]').forEach(b=>b.addEventListener('click',closeSettings));
document.querySelectorAll('[data-cookie-choice]').forEach(b=>b.addEventListener('click',()=>{
 const allowAnalytics=false; // Aucun outil de mesure d’audience n’est installé sur cette version.
 const prefs={necessary:true,analytics:allowAnalytics,savedAt:new Date().toISOString()};
 try{localStorage.setItem(CONSENT_KEY,JSON.stringify(prefs));}catch{}
 if(banner)banner.hidden=true;closeSettings();
}));
if(modal)modal.addEventListener('click',e=>{if(e.target===modal)closeSettings();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSettings();});

// DUNIA expertise carousel: guided by the animated robot, with touch, arrows and auto-advance.
(()=>{
 const track=document.querySelector('.ecosystem-track');
 if(!track)return;
 const cards=[...track.children],prev=document.querySelector('[data-ecosystem-prev]'),next=document.querySelector('[data-ecosystem-next]');
 const dots=[...document.querySelectorAll('[data-ecosystem-dot]')],counter=document.querySelector('.ecosystem-counter');
 let index=0,timer=null;
 const step=()=>cards[0].getBoundingClientRect().width+parseFloat(getComputedStyle(track).gap||0);
 function go(i){index=(i+cards.length)%cards.length;track.scrollTo({left:index*step(),behavior:'smooth'});update();}
 function update(){if(counter)counter.textContent=`${String(index+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`;dots.forEach((d,i)=>d.classList.toggle('is-active',i===index));}
 prev?.addEventListener('click',()=>go(index-1));next?.addEventListener('click',()=>go(index+1));
 dots.forEach((d,i)=>d.addEventListener('click',()=>go(i)));
 track.addEventListener('scroll',()=>{const i=Math.round(track.scrollLeft/step());if(i!==index){index=Math.max(0,Math.min(cards.length-1,i));update();}},{passive:true});
 const stop=()=>{if(timer)clearInterval(timer);timer=null;};
 const start=()=>{stop();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>go(index+1),4800);};
 track.addEventListener('mouseenter',stop);track.addEventListener('mouseleave',start);track.addEventListener('touchstart',stop,{passive:true});track.addEventListener('touchend',start,{passive:true});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());window.addEventListener('resize',()=>track.scrollTo({left:index*step(),behavior:'auto'}));
 update();start();
})();



// Route all primary calls-to-action to the dedicated contact page.
document.addEventListener('click',e=>{
 const card=e.target.closest('.partner-click');
 if(card&&!e.target.closest('a,button')){window.location.href=card.dataset.detail;return;}
 const link=e.target.closest('a[href="#contact"],a.nav-cta');
 if(!link)return;
 e.preventDefault();
 const source=(link.textContent||'Demande depuis le site DUNIA').replace(/\s+/g,' ').trim();
 window.location.href='contact.html?source='+encodeURIComponent(source);
});


/* Carrousel de couverture de la formation Poso ya Bokeli */
document.querySelectorAll('.impact-cover-carousel').forEach((carousel)=>{
  let photos=[]; try{photos=JSON.parse(carousel.dataset.coverPhotos||'[]')}catch(e){}
  const image=carousel.querySelector('.visual-photo');
  const counter=carousel.querySelector('.cover-counter');
  if(!image||photos.length<2)return;
  let index=0;
  const show=(next)=>{index=(next+photos.length)%photos.length;image.style.opacity='0.35';const preload=new Image();preload.onload=()=>{image.src=photos[index];image.style.opacity='1';};preload.onerror=()=>{image.style.opacity='1';};preload.src=photos[index];if(counter)counter.textContent=String(index+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');};
  carousel.querySelector('.cover-prev')?.addEventListener('click',(e)=>{e.preventDefault();e.stopPropagation();show(index-1)});
  carousel.querySelector('.cover-next')?.addEventListener('click',(e)=>{e.preventDefault();e.stopPropagation();show(index+1)});
});

// Carrousel infini automatique : mouvement continu, sans flèches ni arrêt au survol.
(()=> {
 const viewport=document.querySelector('.current-project-grid');
 if(!viewport)return;
 const originals=[...viewport.querySelectorAll(':scope > .current-project')];
 if(originals.length<2)return;
 const track=document.createElement('div');
 track.className='current-project-track';
 originals.forEach(card=>track.appendChild(card));
 originals.forEach(card=>{
   const clone=card.cloneNode(true);
   clone.classList.add('is-clone');
   clone.setAttribute('aria-hidden','true');
   clone.querySelectorAll('a,button,input,select,textarea').forEach(el=>el.setAttribute('tabindex','-1'));
   track.appendChild(clone);
 });
 viewport.appendChild(track);
 viewport.setAttribute('aria-label','Défilement continu des projets en cours');
 let offset=0,last=0,groupWidth=0,frame=0;
 const speed=34; // pixels par seconde
 const measure=()=>{
   const first=track.querySelector('.current-project');
   if(!first)return;
   const gap=parseFloat(getComputedStyle(track).gap)||0;
   groupWidth=originals.reduce((sum,card)=>sum+card.getBoundingClientRect().width,0)+gap*(originals.length-1);
   if(groupWidth>0){offset=offset%groupWidth;track.style.transform='translate3d('+(-offset)+'px,0,0)';}
 };
 const animate=(time)=>{
   if(!last)last=time;
   const delta=Math.min((time-last)/1000,.05);
   last=time;
   if(!document.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&groupWidth>0){
     offset=(offset+speed*delta)%groupWidth;
     track.style.transform='translate3d('+(-offset)+'px,0,0)';
   }
   frame=requestAnimationFrame(animate);
 };
 measure();
 window.addEventListener('resize',measure);
 document.addEventListener('visibilitychange',()=>{last=0;});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame=requestAnimationFrame(animate);
})();

// Filtres interactifs des prochaines formations.
(()=>{
 const section=document.querySelector('#formations-a-venir');
 if(!section)return;
 const buttons=[...section.querySelectorAll('.training-filter')];
 const cards=[...section.querySelectorAll('.training-card[data-status]')];
 const empty=section.querySelector('.training-empty');
 const track=section.querySelector('.training-carousel-track');
 const prev=section.querySelector('.training-carousel-prev');
 const next=section.querySelector('.training-carousel-next');
 const scrollOne=direction=>{
   const card=track?.querySelector('.training-card:not([hidden])');
   if(!track||!card)return;
   const gap=parseFloat(getComputedStyle(track).columnGap)||16;
   track.scrollBy({left:direction*(card.getBoundingClientRect().width+gap),behavior:'smooth'});
 };
 prev?.addEventListener('click',()=>scrollOne(-1));
 next?.addEventListener('click',()=>scrollOne(1));
 buttons.forEach(button=>button.addEventListener('click',()=>{
   const filter=button.dataset.filter;
   buttons.forEach(item=>{const active=item===button;item.classList.toggle('is-active',active);item.setAttribute('aria-pressed',String(active));});
   let visible=0;
   cards.forEach(card=>{const show=filter==='tous'||card.dataset.status===filter;card.hidden=!show;if(show)visible++;});
   if(empty)empty.hidden=visible!==0;
   if(track)track.scrollTo({left:0,behavior:'smooth'});
   if(prev)prev.disabled=filter==='encours';
   if(next)next.disabled=filter==='encours';
 }));
})();


// Carrousel éditorial de la section « Le numérique prend forme ».
(()=>{
 const track=document.querySelector('#news-track');
 if(!track)return;
 const cards=[...track.querySelectorAll('.news-card')];
 const current=document.querySelector('[data-news-current]');
 const progress=document.querySelector('[data-news-progress]');
 const prev=document.querySelector('[data-news-prev]');
 const next=document.querySelector('[data-news-next]');
 let index=0;
 const update=()=>{
   const step=cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0);
   index=Math.max(0,Math.min(cards.length-1,Math.round(track.scrollLeft/step)));
   if(current)current.textContent=String(index+1).padStart(2,'0');
   if(progress)progress.style.width=`${((index+1)/cards.length)*100}%`;
   if(prev)prev.disabled=index===0;
   if(next)next.disabled=index===cards.length-1;
 };
 const go=delta=>{const target=Math.max(0,Math.min(cards.length-1,index+delta));track.scrollTo({left:cards[target].offsetLeft-track.offsetLeft,behavior:'smooth'});};
 prev?.addEventListener('click',()=>go(-1));
 next?.addEventListener('click',()=>go(1));
 track.addEventListener('scroll',()=>{window.requestAnimationFrame(update)},{passive:true});
 window.addEventListener('resize',update);
 update();
})();


// Visionneuse de l’affiche de formation avec bouton de fermeture.
(()=>{
 const link=document.querySelector('.training-poster-link');
 if(!link)return;
 const modal=document.createElement('div');
 modal.className='training-poster-modal';
 modal.setAttribute('role','dialog');
 modal.setAttribute('aria-modal','true');
 modal.setAttribute('aria-label','Affiche de la formation en intelligence artificielle');
 modal.hidden=true;
 modal.innerHTML='<button class="training-poster-close" type="button" aria-label="Fermer l’affiche">×</button><img class="training-poster-full" alt="Affiche complète de la formation en intelligence artificielle">';
 document.body.appendChild(modal);
 const image=modal.querySelector('img');
 const close=()=>{modal.hidden=true;document.body.classList.remove('poster-modal-open');link.focus();};
 link.addEventListener('click',event=>{event.preventDefault();image.src=link.href;modal.hidden=false;document.body.classList.add('poster-modal-open');modal.querySelector('button').focus();});
 modal.querySelector('button').addEventListener('click',close);
 modal.addEventListener('click',event=>{if(event.target===modal)close();});
 document.addEventListener('keydown',event=>{if(!modal.hidden&&event.key==='Escape')close();});
})();
