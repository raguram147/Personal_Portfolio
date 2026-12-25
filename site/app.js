(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("interactive");
  const cfg = window.PORTFOLIO_SETTINGS || {};
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const storyMedia = matchMedia("(min-width: 1000px) and (min-height: 620px)");
  const get = key => {try { return localStorage.getItem(key); } catch (_) { return null; }};
  const save = (key,value) => {try {localStorage.setItem(key,value);} catch (_) {}};
  const motionBtn = document.getElementById("motion-toggle");
  let manuallyPaused = get("portfolio-motion")==="paused";
  const paused=()=>manuallyPaused||media.matches;
  let onScroll=()=>{};
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  function syncMotion() {
    const isPaused=paused();
    root.classList.toggle("motion-paused",isPaused);
    root.classList.toggle("story-enabled",!isPaused&&storyMedia.matches);
    motionBtn.setAttribute("aria-pressed",String(isPaused));
    motionBtn.setAttribute("aria-label",isPaused?"Resume visual animations":"Pause visual animations");
    motionBtn.title=media.matches?"Motion reduced by your device preference":(isPaused?"Resume visual animations":"Pause visual animations");
    motionBtn.querySelector("span").textContent=isPaused?"▶":"Ⅱ";
    if(media.matches)motionBtn.setAttribute("aria-disabled","true");else motionBtn.removeAttribute("aria-disabled");
    root.style.scrollBehavior=isPaused?"auto":"";
    onScroll();
  }
  motionBtn.addEventListener("click",()=>{
    if(media.matches)return;
    manuallyPaused=!manuallyPaused;
    save("portfolio-motion",manuallyPaused?"paused":"running");
    syncMotion();
  });
  if(media.addEventListener)media.addEventListener("change",syncMotion);
  if(storyMedia.addEventListener)storyMedia.addEventListener("change",syncMotion);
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

  // Work scroll story. Content and links remain in their original document order.
  // Only decorative project illustrations are cloned for the desktop sticky stage.
  const showcase=document.querySelector(".work-showcase");
  const cards=[...showcase.querySelectorAll(".project-card")];
  const stage=document.createElement("div");
  stage.className="work-stage";
  stage.setAttribute("aria-hidden","true");
  const frame=document.createElement("div");
  frame.className="stage-frame";
  const dots=document.createElement("div");
  dots.className="stage-dots";
  const caption=document.createElement("span");
  const status=document.createElement("div");
  status.className="stage-status";
  const slides=[], indicators=[];
  cards.forEach((card,i)=>{
    const slide=document.createElement("div");
    slide.className="stage-slide"+(i===0?" active":"");
    slide.append(card.querySelector(".project-visual").cloneNode(true));
    frame.append(slide);slides.push(slide);
    const dot=document.createElement("span");
    if(i===0)dot.className="active";
    dots.append(dot);indicators.push(dot);
  });
  status.append(caption,dots);stage.append(frame,status);showcase.prepend(stage);
  let activeIndex=-1;
  function activate(i){
    if(i===activeIndex)return;
    activeIndex=i;
    cards.forEach((card,j)=>card.classList.toggle("current",i===j));
    slides.forEach((slide,j)=>slide.classList.toggle("active",i===j));
    indicators.forEach((dot,j)=>dot.classList.toggle("active",i===j));
    caption.textContent=cards[i].querySelector("h3").textContent;
  }
  activate(0);
  // Reveal on entry, not via a time-based loop.
  const reveals=[...document.querySelectorAll("[data-reveal]")];
  if("IntersectionObserver" in window){
    root.classList.add("js");
    reveals.forEach(el=>{
      const siblings=[...el.parentElement.children].filter(s=>s.hasAttribute("data-reveal"));
      el.style.setProperty("--delay",Math.min(3,siblings.indexOf(el))*65+"ms");
    });
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("in");observer.unobserve(entry.target);
        }
      });
    },{rootMargin:"0px 0px -4% 0px",threshold:.07});
    reveals.forEach(el=>observer.observe(el));
    if(location.hash){
      try {
        const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if(target)target.querySelectorAll("[data-reveal]").forEach(el=>el.classList.add("in"));
      }catch(_){}
    }
  }
  document.addEventListener("focusin",e=>{
    const reveal=e.target.closest("[data-reveal]");
    if(reveal)reveal.classList.add("in");
  });
  // A single scheduled frame updates the reading position, hero camera and
  // sticky stage using scroll geometry. Never captures or hijacks the wheel.
  const progress=document.querySelector(".reading-progress span");
  const navLinks=[...nav.querySelectorAll("a")];
  const navSections=navLinks.map(a=>document.querySelector(a.getAttribute("href")));
  const hero=document.getElementById("top");
  const heroVisual=document.querySelector(".hero-visual");
  let scrollTick=false;
  function drawScroll(){
    const viewport=innerHeight;
    const max=root.scrollHeight-viewport;
    progress.style.transform="scaleX("+(max>0?clamp(scrollY/max):0)+")";
    let index=-1;
    navSections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=145)index=i;});
    if(document.getElementById("enquiry").getBoundingClientRect().top<=145)index=-1;
    navLinks.forEach((a,i)=>{
      a.classList.toggle("active",index===i);
      if(index===i)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");
    });
    if(!paused()&&storyMedia.matches){
      const top=hero.getBoundingClientRect();
      if(top.bottom>0&&top.top<viewport){
        const t=clamp((70-top.top)/(Math.max(top.height,1)*.64));
        heroVisual.style.setProperty("--hero-y",(t*40).toFixed(2)+"px");
        heroVisual.style.setProperty("--hero-rotate",(t*-5.5).toFixed(2)+"deg");
        heroVisual.style.setProperty("--hero-scale",(1+t*.075).toFixed(3));
      }
      const center=viewport*.54;
      let closest=0,min=Infinity;
      cards.forEach((card,i)=>{
        const r=card.getBoundingClientRect(),dist=Math.abs((r.top+r.bottom)/2-center);
        if(dist<min){min=dist;closest=i;}
      });
      activate(closest);
    }
    scrollTick=false;
  }
  onScroll=()=>{
    if(scrollTick)return;
    scrollTick=true;requestAnimationFrame(drawScroll);
  };
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",onScroll,{passive:true});
  syncMotion();
  onScroll();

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
