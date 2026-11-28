(function(){
  // Name letters: one orchestrated entrance
  var nameEl=document.getElementById('name'),txt='M. Taha Khan';
  txt.split('').forEach(function(c,i){
    var s=document.createElement('span');
    s.className='ch'+(c===' '?' sp':'');
    s.textContent=c===' '?'\u00a0':c;
    s.style.animationDelay=(0.25+i*0.07)+'s';
    s.setAttribute('aria-hidden','true');
    nameEl.appendChild(s);
  });

  // Typing effect
  var words=['clean websites','smooth animations','responsive layouts','ideas that work'],wi=0,ci=0,del=false,t=document.getElementById('typed');
  function type(){
    var w=words[wi];
    t.textContent=w.slice(0,ci);
    if(!del&&ci===w.length){del=true;return setTimeout(type,1400)}
    if(del&&ci===0){del=false;wi=(wi+1)%words.length}
    ci+=del?-1:1;
    setTimeout(type,del?40:80);
  }
  setTimeout(type,1800);

  // Cursor glow
  var g=document.getElementById('glow');
  window.addEventListener('pointermove',function(e){g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'});

  // Nav
  var nav=document.getElementById('nav'),menu=document.getElementById('menu');
  window.addEventListener('scroll',function(){nav.classList.toggle('scrolled',window.scrollY>20)});
  var bg=document.getElementById('burger');
  bg.setAttribute('aria-expanded','false');
  bg.addEventListener('click',function(){bg.setAttribute('aria-expanded',menu.classList.toggle('open'))});
  menu.addEventListener('click',function(e){if(e.target.tagName==='A')menu.classList.remove('open')});

  // Reveal, skill bars, counters
  function count(el){
    var end=+el.dataset.count,n=0,step=Math.max(1,Math.round(end/40));
    var iv=setInterval(function(){n=Math.min(end,n+step);el.textContent=n+(end===100?'%':'+');if(n>=end)clearInterval(iv)},35);
  }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target;el.classList.add('in');
      el.querySelectorAll('.bar i').forEach(function(b){b.style.width=b.dataset.w+'%'});
      el.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(el);
    });
  },{threshold:.15});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});

  // Active nav link
  var links=document.querySelectorAll('#menu a'),secs=document.querySelectorAll('section');
  var so=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(e.isIntersecting){links.forEach(function(l){l.classList.toggle('active',l.getAttribute('href')==='#'+e.target.id)})}
    });
  },{rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(function(s){so.observe(s)});

  // Card tilt
  document.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse')return;
      var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.transform='perspective(700px) rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) translateY(-4px)';
    });
    c.addEventListener('pointerleave',function(){c.style.transform=''});
  });

  // Project images and links (saved in this browser)
  function sget(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function sset(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  document.querySelectorAll('.card[data-id]').forEach(function(c){
    var id=c.dataset.id,box=c.querySelector('.thumb'),inp=box.querySelector('input'),a=c.querySelector('.more'),btn=c.querySelector('.setlink'),li=c.querySelector('.linkin');
    function show(src){var im=box.querySelector('img');if(!im){im=document.createElement('img');im.alt=c.querySelector('h3').textContent;box.appendChild(im)}im.src=src;box.classList.add('has')}
    function setLink(v){v=v.trim();if(!v)return;if(!/^https?:\/\//i.test(v))v='https://'+v;a.href=v;sset('link-'+id,v)}
    var si=sget('img-'+id);if(si)show(si);
    var sl=sget('link-'+id);if(sl){a.href=sl;li.value=sl}
    inp.addEventListener('change',function(){
      var f=inp.files[0];if(!f)return;
      var img=new Image(),url=URL.createObjectURL(f);
      img.onload=function(){var w=Math.min(800,img.width),h=Math.round(img.height*w/img.width),cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,0,0,w,h);var d=cv.toDataURL('image/jpeg',.8);show(d);sset('img-'+id,d);URL.revokeObjectURL(url)};
      img.src=url;
    });
    btn.addEventListener('click',function(){li.hidden=!li.hidden;if(!li.hidden)li.focus()});
    li.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();setLink(li.value);li.hidden=true}});
    li.addEventListener('change',function(){setLink(li.value)});
  });

  // Contact form (demo)
  document.getElementById('form').addEventListener('submit',function(e){
    e.preventDefault();
    var n=document.getElementById('fname').value.trim(),m=document.getElementById('femail').value.trim(),b=document.getElementById('fmsg').value.trim(),out=document.getElementById('msg');
    if(!n||!/^\S+@\S+\.\S+$/.test(m)||!b){out.textContent='Please enter your name, a valid email and a message.';return}
    out.textContent='Thanks, '+n+'. Your message is ready to send.';
    this.reset();
  });

  document.getElementById('yr').textContent=new Date().getFullYear();
})();
