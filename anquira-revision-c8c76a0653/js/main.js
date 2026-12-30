(function(){
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const hdr=$('#hdr'), toastEl=$('#toast'), prog=$('#prog'); let tt;
  function toast(m){if(!toastEl)return;toastEl.innerHTML=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),4200)}
  window.__toast=toast;
  function track(ev){try{const p=location.pathname.split('/').pop()||'index.html';
    if(window.goatcounter&&goatcounter.count)goatcounter.count({path:'evento/'+ev,title:ev+' · '+p,event:true});
    if(window.umami&&umami.track)umami.track(ev,{pagina:p});
    if(window.plausible)plausible(ev,{props:{pagina:p}});}catch(_){}}

  // Encabezado, barra de progreso y parallax
  const bandbg=$('#bandbg');
  function onScroll(){
    hdr.classList.toggle('solid',scrollY>40);
    const mx=document.documentElement.scrollHeight-innerHeight;
    if(prog)prog.style.transform='scaleX('+(mx>0?scrollY/mx:0)+')';
    if(bandbg){const r=bandbg.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)bandbg.style.transform='translateY('+(r.top*-0.12)+'px)'}
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  // Aparecer al hacer scroll
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  $$('.rv').forEach(el=>io.observe(el));

  // Titular palabra por palabra
  $$('.w>i').forEach((w,i)=>w.style.animationDelay=(.15+i*.11)+'s');

  // Menú móvil
  const menu=$('#menu'), burger=$('#burger');
  function setMenu(o){menu.classList.toggle('open',o);burger.classList.toggle('x',o);burger.setAttribute('aria-expanded',o)}
  if(burger)burger.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus()}});
  $$('.menu a').forEach(a=>a.addEventListener('click',()=>burger&&setMenu(false)));

  // Botones magnéticos
  if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){$$('.btn-gold,.btn-ink').forEach(b=>{b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18)+'px,'+((e.clientY-r.top-r.height/2)*.3)+'px)'});b.addEventListener('mouseleave',()=>b.style.transform='')})}

  // Acordeones
  $$('.faq button').forEach(b=>b.addEventListener('click',()=>b.parentElement.classList.toggle('open')));

  // WhatsApp, teléfono y correo: en la versión de trabajo aún no hay datos reales
  document.addEventListener('click',e=>{
    const w=e.target.closest('.js-wa');
    const B=document.body.dataset;
    if(w){e.preventDefault();track(w.id==='ok-wa'?'clic-whatsapp-tras-formulario':'clic-whatsapp');const msg=w.dataset.msg||'Hola, me gustaría agendar una consulta.';
      if(B.wa){window.open('https://wa.me/'+B.wa+'?text='+encodeURIComponent(msg),'_blank','noopener');return}
      toast('<b>Botón de WhatsApp</b><br>Al publicar, abre el WhatsApp del despacho con este mensaje ya escrito:<br><i>«'+msg.replace(/</g,'&lt;')+'»</i>');return}
    const m=e.target.closest('.js-mail');
    if(m){e.preventDefault();track('clic-correo');if(B.mail){location.href='mailto:'+B.mail;return}toast('<b>Correo</b><br>Al publicar, abre un correo nuevo para el despacho.');return}
    const t=e.target.closest('.js-tel');
    if(t){e.preventDefault();track('clic-llamada');if(B.tel){location.href='tel:'+B.tel;return}toast('<b>Teléfono</b><br>Falta el número del despacho.')}
  });

  // Orientador
  const data={
    penal:{area:'Defensa penal',href:'penal.html',text:'Lo más importante es no declarar sin asesoría. Revisamos la carpeta y le decimos cómo proteger sus derechos.',m:'tengo una situación penal (citatorio, denuncia o detención)'},
    victima:{neutral:1,area:'Atención a víctimas',href:'victimas.html',text:'Le ayudamos a presentar la denuncia, a pedir medidas de protección si hay violencia de género y a dar seguimiento para buscar la reparación del daño.',m:'fui víctima de un delito y quiero denunciar'},
    familiar:{area:'Derecho familiar',href:'familiar.html',text:'Analizamos su situación y le proponemos el camino más sereno: acuerdo cuando se puede, juicio cuando es necesario.',m:'tengo un asunto familiar (divorcio, pensión o custodia)'},
    servidor:{area:'Representación de servidores públicos',href:'servidores-publicos.html',text:'Revisamos el expediente del procedimiento o la investigación y le decimos cómo proteger su cargo y sus derechos desde ahora.',m:'soy servidor público y tengo una investigación o procedimiento'}
  };
  const urg={hoy:'Es urgente, necesito ayuda hoy.',semana:'Me gustaría atenderlo en los próximos días.',info:'Por ahora solo quiero información.'};
  let pick={};
  function go(n){$$('.q').forEach(q=>q.classList.toggle('on',q.dataset.q==n));$$('#dots span').forEach((d,i)=>d.classList.toggle('on',i<n))}
  $$('.opt[data-a]').forEach(b=>b.addEventListener('click',()=>{pick.a=b.dataset.a;go(2)}));
  $$('.opt[data-u]').forEach(b=>b.addEventListener('click',()=>{
    pick.u=b.dataset.u;const d=data[pick.a];
    $('#r-area').textContent=d.area;$('#r-text').textContent=d.text;$('#r-more').href=d.href;
    $('#r-title').textContent=pick.u==='hoy'?'Escríbanos de inmediato':'Le recomendamos';
    const msg=d.neutral?'Hola, quisiera agendar una consulta.':'Hola, '+d.m+'. '+urg[pick.u];
    $('#r-msg').textContent=msg;$('#r-btn').dataset.msg=msg;go(3);
  }));
  const rs=$('#restart');if(rs)rs.addEventListener('click',e=>{e.preventDefault();pick={};go(1)});

  // Formulario: envía al servicio configurado en <body data-form>; sin él (versión de trabajo) solo simula
  const form=$('#form');
  if(form){
    const send=$('#send');
    form.addEventListener('submit',e=>{e.preventDefault();
      if(!$('#f1').value.trim()||!$('#f2').value.trim()){toast('Escriba su nombre y teléfono para que podamos contactarle.');return}
      if($('#f2').value.replace(/\D/g,'').length<10){toast('Escriba un teléfono de 10 dígitos.');return}
      const mail=$('#f6');if(mail&&mail.value&&!/^\S+@\S+\.\S+$/.test(mail.value)){toast('Revise su correo o déjelo vacío.');return}
      if(!$('#f5').checked){toast('Para enviar, acepte el aviso de privacidad.');return}
      const fd=new FormData(form);if(fd.get('botcheck'))return;
      fd.append('pagina',location.pathname.split('/').pop()||'index.html');
      const wa=$('#ok-wa');if(wa)wa.dataset.msg='Hola, soy '+$('#f1').value.trim()+'. Les acabo de dejar mis datos en su página.';
      const done=()=>{$('#ok').classList.add('on');track('formulario-enviado')};
      const ep=document.body.dataset.form;
      if(!ep){if(document.body.classList.contains('prueba')){toast('<b>Versión de prueba</b><br>El formulario se activa al publicar. Esta solicitud no se envió.');return}done();toast('<b>Versión de trabajo</b><br>Al publicar, esta solicitud llegará al correo del despacho.');return}
      send.disabled=true;const txt=send.textContent;send.textContent='Enviando…';
      fetch(ep,{method:'POST',body:fd,headers:{Accept:'application/json'}})
        .then(r=>{if(!r.ok)throw new Error(r.status);done()})
        .catch(()=>toast('No pudimos enviar su solicitud. Por favor escríbanos por WhatsApp.'))
        .finally(()=>{send.disabled=false;send.textContent=txt});
    });
    $('#again').addEventListener('click',()=>{form.reset();$('#ok').classList.remove('on')});
  }

  // Artículos: índice activo y copiar enlace
  const tocL=$$('.toc a');
  if(tocL.length&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)tocL.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+en.target.id))}),{rootMargin:'-30% 0px -60% 0px'});
    $$('.art section[id]').forEach(s=>io.observe(s));
  }
  const cp=$('#copy');
  if(cp)cp.addEventListener('click',()=>{const u=location.href.split('#')[0];
    (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('Enlace copiado.'),()=>toast(u))});

  // Preguntas frecuentes: filtro y búsqueda
  const chips=$$('.chips button'), q=$('#q');
  function filt(){
    const cat=($('.chips button.on')||{}).dataset?.c||'todas', term=(q&&q.value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    let shown=0;
    $$('.faq-group').forEach(g=>{let any=0;
      g.querySelectorAll('.faq').forEach(f=>{const c=f.cloneNode(true);c.querySelectorAll('.rev').forEach(x=>x.remove());const txt=c.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const ok=(cat==='todas'||g.dataset.c===cat)&&(!term||txt.includes(term));f.style.display=ok?'':'none';if(ok){any++;shown++}});
      g.style.display=any?'':'none'});
    const em=$('#empty');if(em)em.style.display=shown?'none':'block';
  }
  chips.forEach(c=>c.addEventListener('click',()=>{chips.forEach(x=>x.classList.toggle('on',x===c));filt()}));
  if(q)q.addEventListener('input',filt);

  // Salida rápida (víctimas)
  const qx=$('#quick-exit');
  if(qx){const go=()=>location.replace('https://www.google.com/');qx.addEventListener('click',go);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!(document.getElementById('menu')||{classList:{contains:()=>0}}).classList.contains('open'))go()})}
  // Preseleccionar asunto (?asunto=victimas)
  const qs=new URLSearchParams(location.search).get('asunto');
  if(qs==='victimas'&&$('#f3'))$('#f3').value='Atención a víctimas';

  // Barra de trabajo: ver limpio
  const eye=$('#eye');
  if(eye)eye.addEventListener('click',()=>{document.body.classList.toggle('hide-ej');eye.textContent=document.body.classList.contains('hide-ej')?'Ver marcas':'Ver limpio'});
})();
