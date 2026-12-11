var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile menu (Escape closes and returns focus)
var burger=document.getElementById('burger'),links=document.getElementById('navLinks');
if(burger){
  burger.addEventListener('click',function(){var o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Close menu':'Open menu');});
  links.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){links.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Open menu');});});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&links.classList.contains('open')){links.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Open menu');burger.focus();}});
}

// Nav shadow on scroll + parallax band
var nav=document.getElementById('nav'),pbg=document.getElementById('parallaxBg'),ticking=false;
function onScroll(){
  if(nav)nav.classList.toggle('scrolled',window.scrollY>40);
  if(!reduce&&pbg){var r=pbg.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){pbg.style.transform='translate3d(0,'+((r.top-innerHeight/2)*-0.16)+'px,0)';}}
  ticking=false;
}
window.addEventListener('scroll',function(){if(!ticking){requestAnimationFrame(onScroll);ticking=true;}},{passive:true});
onScroll();

// Hero Ken Burns crossfade with pause/play
var hero=document.querySelector('.hero'),slides=document.querySelectorAll('#heroSlides img'),dots=document.querySelectorAll('#dots span'),toggle=document.getElementById('slideToggle'),cur=0,timer=null,paused=false;
function next(){
  slides[cur].classList.remove('active');if(dots[cur])dots[cur].classList.remove('on');
  cur=(cur+1)%slides.length;
  void slides[cur].offsetWidth;
  slides[cur].classList.add('active');if(dots[cur])dots[cur].classList.add('on');
}
function start(){if(!timer&&slides.length>1)timer=setInterval(next,6000);}
function stop(){clearInterval(timer);timer=null;}
function setPaused(p){
  paused=p;if(hero)hero.classList.toggle('paused',p);
  if(toggle){toggle.setAttribute('aria-pressed',p);toggle.setAttribute('aria-label',p?'Play slideshow':'Pause slideshow');}
  if(p)stop();else start();
}
if(slides.length){
  if(reduce)setPaused(true);else start();
  if(toggle)toggle.addEventListener('click',function(){setPaused(!paused);});
}

// Count-up
function countUp(el){
  var end=+el.getAttribute('data-count');
  if(reduce){el.textContent=end;return;}
  var t0=null;
  function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1500,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);}
  el.textContent='0';requestAnimationFrame(step);
}

// Scroll reveals, staggered within each parent
var targets=document.querySelectorAll('.reveal,.wipe,.wipe-up');
if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target,sibs=Array.prototype.filter.call(el.parentElement.children,function(c){return c.matches('.reveal,.wipe,.wipe-up');});
      var d=(Math.max(0,sibs.indexOf(el))*0.1)+'s',img=el.querySelector(':scope>img');
      if(img){img.style.transitionDelay=d+',0s';img.addEventListener('transitionend',function(){img.style.transitionDelay='';},{once:true});}
      else{el.style.transitionDelay=d;}
      el.classList.add('in');
      el.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(el);
    });
  },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  targets.forEach(function(el){io.observe(el);});
}else{
  targets.forEach(function(el){el.classList.add('in');});
}

// Click-to-play Facebook videos (iframe only loads when tapped)
document.querySelectorAll('.video-cover').forEach(function(btn){
  btn.addEventListener('click',function(){
    var f=document.createElement('iframe');
    f.src='https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(btn.getAttribute('data-video'))+'&show_text=false&width=360&autoplay=true';
    f.title=btn.getAttribute('data-title');
    f.setAttribute('allow','autoplay; encrypted-media; picture-in-picture; web-share');
    f.setAttribute('allowfullscreen','');
    f.setAttribute('scrolling','no');
    btn.replaceWith(f);
  });
});

// Email links (address built in JS so it isn't sitting in the page for spam bots)
var EMAIL='justin.hawkless'+'@'+'hotmail.com';
document.querySelectorAll('a[data-mail]').forEach(function(a){a.href='mailto:'+EMAIL+'?subject='+(a.getAttribute('data-su')||'')+'&body='+(a.getAttribute('data-body')||'');});
var et=document.getElementById('emailText');if(et){et.textContent=EMAIL;et.href='mailto:'+EMAIL;}

// Photo gallery lightbox (arrows, swipe, Escape to close)
(function(){
  var lb=document.getElementById('lightbox');if(!lb)return;
  var items=[].slice.call(document.querySelectorAll('#gallery .g-item')),img=document.getElementById('lbImg'),cap=document.getElementById('lbCap'),i=0,last=null,x0=null;
  function show(n){i=(n+items.length)%items.length;var b=items[i],t=b.querySelector('img');img.src=b.getAttribute('data-full');img.alt=t.alt;cap.textContent=t.alt+' ('+(i+1)+' of '+items.length+')';}
  function open(n){last=document.activeElement;show(n);lb.hidden=false;document.body.classList.add('lb-open');lb.querySelector('.lb-close').focus();}
  function close(){lb.hidden=true;document.body.classList.remove('lb-open');img.removeAttribute('src');if(last)last.focus();}
  items.forEach(function(b,n){b.addEventListener('click',function(){open(n);});});
  lb.querySelector('.lb-close').addEventListener('click',close);
  lb.querySelector('.lb-prev').addEventListener('click',function(){show(i-1);});
  lb.querySelector('.lb-next').addEventListener('click',function(){show(i+1);});
  lb.addEventListener('click',function(e){if(e.target===lb)close();});
  document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(i-1);else if(e.key==='ArrowRight')show(i+1);else if(e.key==='Tab'){var f=[].slice.call(lb.querySelectorAll('button')),k=f.indexOf(document.activeElement);if(e.shiftKey&&k<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&k===f.length-1){e.preventDefault();f[0].focus();}}});
  lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
  lb.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)show(dx<0?i+1:i-1);x0=null;});
})();

var yr=document.getElementById('year');if(yr)yr.textContent=new Date().getFullYear();
