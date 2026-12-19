(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("interactive");
  const cfg = window.PORTFOLIO_SETTINGS || {};
  const themes = ["ember", "storm", "void", "verdant"];
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const pointerMedia = matchMedia("(hover: hover) and (pointer: fine)");
  const get = key => {try { return localStorage.getItem(key); } catch (_) { return null; }};
  const save = (key, value) => {try { localStorage.setItem(key, value); } catch (_) {}};
  const themeButtons = [...document.querySelectorAll("[data-theme-choice]")];
  const themeStatus = document.getElementById("theme-status");
  const motionBtn = document.getElementById("motion-toggle");
  let manuallyPaused = get("portfolio-motion") === "paused";
  const paused = () => manuallyPaused || media.matches;
  let redraw = () => {};

  function setTheme(theme, announce = false) {
    if (!themes.includes(theme)) theme = "ember";
    root.dataset.theme = theme;
    themeButtons.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.themeChoice === theme)));
    if (announce) {
      save("portfolio-theme", theme);
      themeStatus.textContent = theme[0].toUpperCase() + theme.slice(1) + " theme selected";
    }
    redraw();
  }
  const previousTheme = get("portfolio-theme");
  setTheme(themes.includes(previousTheme) ? previousTheme : "ember");
  themeButtons.forEach(btn => btn.addEventListener("click", () => setTheme(btn.dataset.themeChoice, true)));

  function syncMotion() {
    const isPaused = paused();
    root.classList.toggle("motion-paused", isPaused);
    motionBtn.setAttribute("aria-pressed", String(isPaused));
    motionBtn.setAttribute("aria-label", isPaused ? "Resume visual animations" : "Pause visual animations");
    motionBtn.title = media.matches ? "Motion reduced by your device preference" : (isPaused ? "Resume visual animations" : "Pause visual animations");
    motionBtn.querySelector("span").textContent = isPaused ? "▶" : "Ⅱ";
    if (media.matches) motionBtn.setAttribute("aria-disabled", "true");
    else motionBtn.removeAttribute("aria-disabled");
    root.style.scrollBehavior = isPaused ? "auto" : "";
    redraw();
  }
  motionBtn.addEventListener("click", () => {
    if (media.matches) return;
    manuallyPaused = !manuallyPaused;
    save("portfolio-motion", manuallyPaused ? "paused" : "running");
    syncMotion();
  });
  if (media.addEventListener) media.addEventListener("change", syncMotion);
  syncMotion();

  // Mobile navigation: keyboard accessible and doesn't trap visitors.
  const menu = document.querySelector(".mobile-menu");
  const nav = document.getElementById("main-nav");
  function closeMenu() { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-label", "Open navigation"); }
  menu.addEventListener("click", () => {
    if (nav.classList.contains("open")) closeMenu();
    else {nav.classList.add("open"); menu.setAttribute("aria-expanded", "true"); menu.setAttribute("aria-label", "Close navigation");}
  });
  nav.addEventListener("click", e => {if (e.target.closest("a")) closeMenu();});
  document.addEventListener("keydown", e => {if (e.key === "Escape" && nav.classList.contains("open")) {closeMenu();menu.focus();}});
  document.addEventListener("click", e => {if (nav.classList.contains("open") && !e.target.closest(".nav-inner")) closeMenu();});

  // Optional verified LinkedIn and client feedback: never generate fake reviews.
  if (/^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(cfg.LINKEDIN_URL || "")) {
    const link = document.getElementById("linkedin-link");
    link.href = cfg.LINKEDIN_URL;
    link.hidden = false;
  }
  if (Array.isArray(cfg.TESTIMONIALS)) {
    const holder = document.getElementById("quotes");
    cfg.TESTIMONIALS.filter(t => t && t.quote && t.name).forEach(t => {
      const figure = document.createElement("figure");
      figure.dataset.reveal = "";
      const quote = document.createElement("blockquote");
      quote.textContent = t.quote;
      const caption = document.createElement("figcaption");
      const name = document.createElement("strong");
      name.textContent = t.name;
      caption.append(name, document.createTextNode([t.role, t.company].filter(Boolean).join(", ")));
      figure.append(quote, caption);
      holder.append(figure);
    });
    if (holder.children.length) document.getElementById("testimonials").hidden = false;
  }

  // Progressive enhancement: content remains visible if IntersectionObserver
  // or JavaScript is unavailable.
  const reveals = [...document.querySelectorAll("[data-reveal]")];
  if ("IntersectionObserver" in window && !paused()) {
    root.classList.add("js");
    reveals.forEach(el => {
      const siblings = [...el.parentElement.children].filter(s => s.hasAttribute("data-reveal"));
      el.style.setProperty("--delay", Math.min(4, siblings.indexOf(el)) * 55 + "ms");
    });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) {entry.target.classList.add("in");observer.unobserve(entry.target);} });
    }, {rootMargin:"0px 0px -3% 0px", threshold: .08});
    reveals.forEach(el => observer.observe(el));
    // A deep link or very tall section must never be invisible.
    if (location.hash) setTimeout(() => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("in"));
    }, 100);
  }
  document.addEventListener("focusin", e => {
    const reveal = e.target.closest("[data-reveal]");
    if (reveal) reveal.classList.add("in");
  });

  // Scroll position and active nav state; no heavy scroll-linked parallax.
  const progress = document.querySelector(".reading-progress span");
  const navLinks = [...nav.querySelectorAll("a")];
  const navSections = navLinks.map(a => document.querySelector(a.getAttribute("href")));
  let scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0) + ")";
      let index = -1;
      navSections.forEach((s, i) => {if (s.getBoundingClientRect().top <= 150) index = i;});
      if (document.getElementById("enquiry").getBoundingClientRect().top <= 150) index = -1;
      navLinks.forEach((a, i) => {
        a.classList.toggle("active", index === i);
        if (index === i) a.setAttribute("aria-current","location"); else a.removeAttribute("aria-current");
      });
      scrollTick = false;
    });
  }
  window.addEventListener("scroll", onScroll, {passive:true});
  onScroll();

  // 3-D orbital particle field. Perspective projection of real 3-D
  // coordinates onto a Canvas2D overlay; no external runtime or CDN.
  // The art underneath is an original compressed WebP, so it also works
  // without WebGL, JavaScript, or on low-end phones.
  const canvas = document.getElementById("aura");
  const art = document.querySelector(".hero-art");
  const artImage = document.querySelector(".art-image");
  const hero = document.getElementById("top");
  const ctx = canvas.getContext("2d", {alpha:true});
  if (ctx) {
    let w=0,h=0,raf=0,last=0,t=0,visible=true,pointerX=0,pointerY=0,smoothX=0,smoothY=0,color="#ff8453";
    const particles = Array.from({length:84}, (_,i) => ({
      theta: (i/84)*Math.PI*2 + Math.sin(i*3.13)*.36,
      phi: Math.acos(2*((i*0.61803398875)%1)-1),
      radius: .87+(i%11)/21,
      speed: .12+(i%7)*.022,
      size: .7+(i%5)*.23,
      seed: i*2.39
    }));
    function size() {
      const box=canvas.getBoundingClientRect();
      w=box.width;h=box.height;
      const dpr=Math.min(devicePixelRatio||1,1.7);
      canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      draw(t);
    }
    function project(x,y,z,cx,cy,r,angle) {
      // Rotate around the vertical axis, then pitch about the horizontal axis.
      const ax=x*Math.cos(angle)-z*Math.sin(angle);
      const az=x*Math.sin(angle)+z*Math.cos(angle);
      const ay=y*Math.cos(.35)-az*Math.sin(.35);
      const depth=y*Math.sin(.35)+az*Math.cos(.35);
      const p=3.8/(3.8+depth);
      return {x:cx+ax*r*p, y:cy+ay*r*p, z:depth, p};
    }
    function draw(time) {
      ctx.clearRect(0,0,w,h);
      if (!w || !h) return;
      const narrow=innerWidth<=560;
      const cx=w*(narrow?.64:.65)+smoothX*10,cy=h*(narrow?.35:.40)+smoothY*10;
      const r=Math.min(w,h)*(narrow?.25:.31);
      const px=pointerX*.25,py=pointerY*.15;
      const count=narrow?45:particles.length;
      const pts=[];
      for(let i=0;i<count;i++) {
        const p=particles[i],a=p.theta+time*p.speed+px;
        const x=Math.sin(p.phi)*Math.cos(a)*p.radius;
        const y=Math.cos(p.phi)*p.radius;
        const z=Math.sin(p.phi)*Math.sin(a)*p.radius;
        const q=project(x,y,z,cx,cy,r,time*.1+py);
        q.size=p.size;q.seed=p.seed;pts.push(q);
      }
      pts.sort((a,b)=>b.z-a.z);
      // Three thin moving, elliptic traces, each at a different 3-D tilt.
      for(let j=0;j<3;j++){
        ctx.beginPath();
        for(let i=0;i<=72;i++){
          const a=i/72*Math.PI*2;
          const angle=time*.18+j*1.13;
          const xx=Math.cos(a)*(1.17+j*.1);
          const yy=Math.sin(a)*(.35+.12*j)*Math.cos(angle);
          const zz=Math.sin(a)*(1.17+j*.1)*Math.sin(angle);
          const q=project(xx,yy,zz,cx,cy,r,angle+j*.8);
          if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);
        }
        ctx.strokeStyle=color;ctx.globalAlpha=.12+j*.025;ctx.lineWidth=.75;ctx.stroke();
      }
      for(const q of pts){
        // Dim particles as they enter the text region.
        const fade=Math.min(1,Math.max(0,(q.x-w*.16)/(w*.29)));
        ctx.globalAlpha = fade*(.2+.4*(.5+.5*Math.sin(time*1.5+q.seed)))*Math.min(1,q.p);
        ctx.fillStyle=color;
        ctx.beginPath();ctx.arc(q.x,q.y,q.size*q.p,0,Math.PI*2);ctx.fill();
        if(q.z<-.4 && q.size>1.2){
          ctx.globalAlpha*=.36;ctx.beginPath();ctx.arc(q.x,q.y,q.size*q.p*3,0,Math.PI*2);ctx.fill();
        }
      }
      ctx.globalAlpha=1;
    }
    function tick(now) {
      raf=0;
      if(paused()||!visible||document.hidden) return;
      if(last) t+=Math.min((now-last)/1000,.045);
      last=now;
      smoothX+=(pointerX-smoothX)*.07;smoothY+=(pointerY-smoothY)*.07;
      draw(t);
      raf=requestAnimationFrame(tick);
    }
    function restart() {
      color=getComputedStyle(root).getPropertyValue("--accent").trim()||"#ff8453";
      if(raf) cancelAnimationFrame(raf);
      raf=0;last=0;
      if(paused()){pointerX=pointerY=smoothX=smoothY=0;artImage.style.setProperty("--px","0px");artImage.style.setProperty("--py","0px");}
      draw(t);
      if(!paused()&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
    }
    redraw=restart;
    size();restart();
    if("ResizeObserver" in window)new ResizeObserver(size).observe(art);
    else addEventListener("resize",size,{passive:true});
    hero.addEventListener("pointermove",event=>{
      if(paused()||!pointerMedia.matches)return;
      const b=hero.getBoundingClientRect();
      pointerX=((event.clientX-b.left)/b.width-.5)*2;
      pointerY=((event.clientY-b.top)/b.height-.5)*2;
      artImage.style.setProperty("--px",(-pointerX*7)+"px");
      artImage.style.setProperty("--py",(-pointerY*6)+"px");
    });
    hero.addEventListener("pointerleave",()=>{pointerX=pointerY=0;artImage.style.setProperty("--px","0px");artImage.style.setProperty("--py","0px");});
    if("IntersectionObserver" in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;restart();}).observe(hero);
    document.addEventListener("visibilitychange",restart);
  }

  // Three-step enquiry flow preserved from the original site; it submits
  // only to a configured Apps Script URL. No data is collected in local storage.
  const form = document.getElementById("enquiry-form");
  const steps = [...form.querySelectorAll("fieldset[data-step]")];
  const bars = [...form.querySelectorAll(".progress span")];
  const progressLabel = document.getElementById("progress-label");
  const errorBox = document.getElementById("form-error");
  const send = document.getElementById("send");
  const endpoint = typeof cfg.FORM_ENDPOINT === "string" ? cfg.FORM_ENDPOINT.trim() : "";
  const connected = /^https:\/\//i.test(endpoint);
  const labels = ["Project details","Budget & timing","Contact details"];
  let current=0, busy=false;
  if (!connected) document.getElementById("unconfigured-note").hidden=false;
  function clearError(el) {
    el.removeAttribute("aria-invalid");
    el.removeAttribute("aria-describedby");
    el.parentElement.querySelector(".field-error")?.remove();
  }
  function fieldError(el,message) {
    clearError(el);
    el.setAttribute("aria-invalid","true");
    const p=document.createElement("p");
    p.className="field-error";p.id=el.id+"-error";p.textContent=message;
    el.setAttribute("aria-describedby",p.id);el.parentElement.append(p);
  }
  function validate(index) {
    let first=null;
    steps[index].querySelectorAll("[required]").forEach(el=>{
      const v=el.value.trim();
      let msg="";
      if(!v)msg=el.id==="details"?"Describe the problem in a sentence or two.":"This field is needed.";
      else if(el.type==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))msg="Enter a valid email address.";
      else if(el.id==="details"&&v.length<20)msg="Add a little more detail (at least 20 characters).";
      if(msg){fieldError(el,msg);first=first||el;} else clearError(el);
    });
    if(first)first.focus();
    return !first;
  }
  function show(index,focus=true) {
    current=Math.min(steps.length-1,Math.max(0,index));
    steps.forEach((s,i)=>{s.hidden=i!==current;});
    bars.forEach((b,i)=>b.classList.toggle("on",i<=current));
    progressLabel.textContent="Step "+(current+1)+" of 3 — "+labels[current];
    errorBox.hidden=true;
    if(focus)steps[current].querySelector("select,textarea,input")?.focus();
  }
  form.addEventListener("input",e=>{if(e.target.matches("[aria-invalid]"))clearError(e.target);});
  form.addEventListener("click",e=>{
    if(busy)return;
    if(e.target.closest("[data-next]")&&validate(current))show(current+1);
    else if(e.target.closest("[data-back]"))show(current-1);
  });
  document.querySelectorAll("[data-project]").forEach(a=>a.addEventListener("click",e=>{
    if(form.hidden||busy)return;
    document.getElementById("need").value=a.dataset.project;
    show(0,false);
    if (innerWidth <= 790) {
      e.preventDefault();
      try { history.pushState(null,"","#enquiry"); } catch (_) {}
      document.querySelector(".form-card").scrollIntoView({block:"start",behavior:paused()?"auto":"smooth"});
    }
    setTimeout(()=>document.getElementById("details").focus({preventScroll:true}),250);
  }));
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(busy||!validate(current))return;
    if(current<steps.length-1){show(current+1);return;}
    if(!connected){
      errorBox.textContent="The enquiry form is not connected yet. Your details have not been sent. Please reach out through Upwork.";
      errorBox.hidden=false;
      return;
    }
    busy=true;send.disabled=true;send.textContent="Sending…";errorBox.hidden=true;
    const controls=[...steps[current].querySelectorAll("input,button")];
    const body=new URLSearchParams(new FormData(form));
    body.append("page",location.origin+location.pathname);
    controls.forEach(el=>el.disabled=true);
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),20000);
    try{
      const response=await fetch(endpoint,{method:"POST",body,signal:abort.signal});
      if(!response.ok)throw new Error("network");
      const result=await response.json();
      if(!result||!result.ok)throw new Error("rejected");
      form.hidden=true;
      const sent=document.getElementById("sent");sent.hidden=false;sent.focus();
    }catch(_){
      errorBox.textContent="I couldn't confirm delivery. Your answers are still here; please try again or contact me via Upwork.";
      errorBox.hidden=false;controls.forEach(el=>el.disabled=false);send.textContent="Send enquiry ↗";
    }finally{
      clearTimeout(timer);busy=false;
    }
  });
})();
