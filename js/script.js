document.addEventListener("DOMContentLoaded", () => {
  const cfg = weddingConfig;
  document.documentElement.dataset.theme = cfg.theme;

  document.querySelectorAll("[data-groom]").forEach(el => el.textContent = cfg.groom);
  document.querySelectorAll("[data-bride]").forEach(el => el.textContent = cfg.bride);
  document.querySelectorAll("[data-date]").forEach(el => el.textContent = cfg.weddingDateDisplay);
  const set = (selector, value) => document.querySelectorAll(selector).forEach(el => el.textContent = value);
  set("[data-ceremony-venue]", cfg.ceremony.venue); set("[data-ceremony-time]", cfg.ceremony.time);
  set("[data-ceremony-address]", cfg.ceremony.address); set("[data-reception-venue]", cfg.reception.venue);
  set("[data-reception-time]", cfg.reception.time); set("[data-reception-address]", cfg.reception.address);

  const opening = document.getElementById("opening");
  if (!cfg.enableInvitationOpening) opening.remove();
  else document.getElementById("enterInvitation").addEventListener("click", () => {
    opening.classList.add("hidden"); document.body.classList.remove("locked");
  });
  document.body.classList.toggle("locked", cfg.enableInvitationOpening);

  // Menu
  const toggle = document.getElementById("menuToggle"), nav = document.getElementById("nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open"); toggle.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

  // Hero slider
  const slides = [...document.querySelectorAll(".hero-slide")], dots = document.getElementById("slideDots");
  let currentSlide = 0;
  slides.forEach((_, i) => { const b=document.createElement("button"); b.setAttribute("aria-label",`Slide ${i+1}`); b.addEventListener("click",()=>showSlide(i)); dots.appendChild(b); });
  function showSlide(i){ currentSlide=(i+slides.length)%slides.length; slides.forEach((s,n)=>s.classList.toggle("active",n===currentSlide)); [...dots.children].forEach((d,n)=>d.classList.toggle("active",n===currentSlide)); }
  showSlide(0); setInterval(()=>showSlide(currentSlide+1),6000);

  // Countdown
  const target = new Date(cfg.weddingDate).getTime();
  function countdown(){
    let diff = target - Date.now();
    if(diff <= 0){ document.getElementById("countdown").innerHTML='<div class="countdown-done">Chegou o nosso grande dia! ❤️</div>'; return; }
    const d=Math.floor(diff/86400000); diff%=86400000; const h=Math.floor(diff/3600000); diff%=3600000;
    const m=Math.floor(diff/60000); const s=Math.floor((diff%60000)/1000);
    document.getElementById("days").textContent=String(d).padStart(2,"0"); document.getElementById("hours").textContent=String(h).padStart(2,"0");
    document.getElementById("minutes").textContent=String(m).padStart(2,"0"); document.getElementById("seconds").textContent=String(s).padStart(2,"0");
  }
  countdown(); setInterval(countdown,1000);

  // Reveal on scroll
  const observer = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add("visible"); observer.unobserve(e.target); }}), {threshold:.12});
  document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));

  // Lightbox
  const galleryImages=[...document.querySelectorAll(".gallery-item img")].map(i=>i.src);
  const lightbox=document.getElementById("lightbox"), lbImg=document.getElementById("lightboxImage"), lbCounter=document.getElementById("lightboxCounter"); let lbIndex=0;
  function openLb(i){lbIndex=i;lbImg.src=galleryImages[i];lbCounter.textContent=`${i+1} / ${galleryImages.length}`;lightbox.classList.add("open");lightbox.setAttribute("aria-hidden","false");}
  function closeLb(){lightbox.classList.remove("open");lightbox.setAttribute("aria-hidden","true");}
  function moveLb(n){openLb((lbIndex+n+galleryImages.length)%galleryImages.length);}
  document.querySelectorAll(".gallery-item").forEach(b=>b.addEventListener("click",()=>openLb(+b.dataset.index)));
  document.getElementById("lightboxClose").onclick=closeLb; document.getElementById("lightboxPrev").onclick=()=>moveLb(-1); document.getElementById("lightboxNext").onclick=()=>moveLb(1);
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeLb(); if(e.key==="ArrowLeft")moveLb(-1); if(e.key==="ArrowRight")moveLb(1);});

  // Music
  const music=document.getElementById("weddingMusic"), musicBtn=document.getElementById("musicBtn");
  musicBtn.addEventListener("click",async()=>{ if(music.paused){await music.play();musicBtn.classList.add("playing");}else{music.pause();musicBtn.classList.remove("playing");} });

  // Top button
  const topBtn=document.getElementById("topBtn");
  window.addEventListener("scroll",()=>{document.getElementById("header").classList.toggle("scrolled",scrollY>50);topBtn.classList.toggle("show",scrollY>500);});
  topBtn.onclick=()=>scrollTo({top:0,behavior:"smooth"});

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach(btn=>btn.addEventListener("click",async()=>{await navigator.clipboard.writeText(btn.dataset.copy);const old=btn.textContent;btn.textContent="Copiado!";setTimeout(()=>btn.textContent=old,1600);}));

  // RSVP WhatsApp
  document.getElementById("rsvpForm").addEventListener("submit",e=>{
    e.preventDefault();
    const name=document.getElementById("guestName").value.trim(), phone=document.getElementById("guestPhone").value.trim();
    const count=document.getElementById("guestCount").value, attendance=document.getElementById("attendance").value;
    const food=document.getElementById("food").value.trim()||"Nenhuma", msg=document.getElementById("guestMessage").value.trim()||"—";
    const text=`Olá! Sou ${name} e gostaria de confirmar minha presença no casamento de ${cfg.groom} & ${cfg.bride}.%0A%0APresença: ${attendance}%0ANúmero de convidados: ${count}%0AWhatsApp: ${phone||"—"}%0ARestrição alimentar: ${food}%0AMensagem: ${msg}`;
    window.open(`https://wa.me/${cfg.whatsappNumber}?text=${text}`,"_blank");
  });

  // Guestbook localStorage
  const messagesEl=document.getElementById("messages");
  function renderMessages(){const list=JSON.parse(localStorage.getItem("weddingMessages")||"[]");messagesEl.innerHTML=list.map(x=>`<article class="message-card"><strong>${escapeHtml(x.name)}</strong><small>${x.date}</small><p>${escapeHtml(x.text)}</p></article>`).join("");}
  function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));}
  document.getElementById("messageForm").addEventListener("submit",e=>{e.preventDefault();const list=JSON.parse(localStorage.getItem("weddingMessages")||"[]");list.unshift({name:document.getElementById("messageName").value.trim(),text:document.getElementById("messageText").value.trim(),date:new Date().toLocaleDateString("pt-PT")});localStorage.setItem("weddingMessages",JSON.stringify(list.slice(0,30)));e.target.reset();renderMessages();});
  renderMessages();

  // Sharing
  document.getElementById("copyLink").onclick=async()=>{await navigator.clipboard.writeText(location.href);alert("Link copiado!");};
  document.getElementById("shareWhatsapp").onclick=()=>{const text=`💍 Você está convidado para celebrar conosco o casamento de ${cfg.groom} & ${cfg.bride}! ❤️\n\n📅 ${cfg.weddingDateDisplay}\n\n${location.href}`;window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,"_blank");};
  if(window.QRCode) new QRCode(document.getElementById("qrcode"),{text:location.href,width:150,height:150});

  // Calendar
  function eventDates(){const start=new Date(cfg.weddingDate), end=new Date(start.getTime()+4*3600000);const fmt=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");return [fmt(start),fmt(end)];}
  document.getElementById("googleCalendar").onclick=()=>{const [start,end]=eventDates();const u=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(cfg.groom+" & "+cfg.bride+" — Nosso Casamento")}&dates=${start}/${end}&location=${encodeURIComponent(cfg.reception.venue+", "+cfg.reception.address)}&details=${encodeURIComponent("Celebramos juntos o início de uma nova história.")}`;window.open(u,"_blank");};
  document.getElementById("downloadIcs").onclick=()=>{const [start,end]=eventDates();const ics=`BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART:${start}\nDTEND:${end}\nSUMMARY:${cfg.groom} & ${cfg.bride} — Nosso Casamento\nLOCATION:${cfg.reception.venue}, ${cfg.reception.address}\nDESCRIPTION:Celebramos juntos o início de uma nova história.\nEND:VEVENT\nEND:VCALENDAR`;const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="wedding.ics";a.click();URL.revokeObjectURL(a.href);};

  // Header brand
  document.querySelector(".brand").textContent=`${cfg.groom.charAt(0)} & ${cfg.bride.charAt(0)}`;
});