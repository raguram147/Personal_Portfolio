(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("js");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const menu = document.querySelector(".menu-button");
  const nav = document.querySelector("#main-nav");
  const closeMenu = () => {
    nav?.classList.remove("open");
    menu?.setAttribute("aria-expanded","false");
    menu?.setAttribute("aria-label","Open navigation");
  };
  menu?.addEventListener("click", () => {
    if(nav.classList.contains("open")) closeMenu();
    else {
      nav.classList.add("open");
      menu.setAttribute("aria-expanded","true");
      menu.setAttribute("aria-label","Close navigation");
    }
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav?.classList.contains("open")){closeMenu();menu.focus();}});
  document.addEventListener("click",e=>{if(nav?.classList.contains("open")&&!e.target.closest(".header"))closeMenu();});
  nav?.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu();});
  const reveals=[...document.querySelectorAll("[data-reveal]")];
  let observer;
  function syncReveal(){
    observer?.disconnect();
    if(reduced.matches||!("IntersectionObserver" in window)){
      reveals.forEach(x=>x.classList.add("visible"));return;
    }
    observer=new IntersectionObserver(entries=>{
      entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add("visible");observer.unobserve(target);}});
    },{threshold:0.08,rootMargin:"0px 0px 35px 0px"});
    reveals.forEach(x=>{
      const rect=x.getBoundingClientRect();
      if(rect.top<innerHeight&&rect.bottom>0)x.classList.add("visible");
      else if(!x.classList.contains("visible"))observer.observe(x);
    });
  }
  syncReveal();
  // Career milestones stay readable at all times, including keyboard navigation.
  // The visual fill follows viewport scrolling; no scroll hijacking or timers.
  const timeline=document.querySelector("[data-timeline]");
  const milestones=timeline?[...timeline.querySelectorAll("[data-milestone]")]:[];
  const rail=timeline?.querySelector(".timeline-rail");
  const progress=document.querySelector(".reading-line span");
  let pending=false;
  function paint(){
    pending=false;
    const scrollable=document.documentElement.scrollHeight-innerHeight;
    if(progress)progress.style.width=(scrollable>0?Math.min(100,Math.max(0,scrollY/scrollable*100)):0)+"%";
    if(!timeline||!rail)return;
    if(reduced.matches){
      timeline.classList.remove("timeline-enhanced");
      timeline.style.setProperty("--timeline-progress","1");
      milestones.forEach(el=>el.classList.remove("active","reached"));return;
    }
    timeline.classList.add("timeline-enhanced");
    const marker=innerHeight*.57;
    const r=rail.getBoundingClientRect();
    const lastNode=milestones.at(-1).querySelector(".timeline-node").getBoundingClientRect();
    const start=r.top;
    const stop=Math.min(r.bottom,lastNode.top+lastNode.height/2);
    const fillLength=Math.max(1,r.height);
    const passed=marker>=stop?fillLength:Math.max(0,Math.min(fillLength,marker-start));
    timeline.style.setProperty("--timeline-progress",(passed/fillLength).toFixed(4));
    let active=-1;
    milestones.forEach((el,i)=>{
      const node=el.querySelector(".timeline-node").getBoundingClientRect();
      if(node.top+node.height/2<=marker)active=i;
    });
    milestones.forEach((el,i)=>{
      el.classList.toggle("reached",i<=active);
      el.classList.toggle("active",i===active);
    });
  }
  const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(paint);}};
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule,{passive:true});
  reduced.addEventListener?.("change",()=>{syncReveal();schedule();});
  schedule();
  // Contact forms use the existing Apps Script contract, not a new collection service.
  const form=document.getElementById("contact-form");
  if(!form)return;
  const need=form.querySelector("select#need");
  if(need){
    const desired=new URLSearchParams(location.search).get("service");
    if([...need.options].some(x=>x.value===desired))need.value=desired;
  }
  const status=document.getElementById("form-status");
  const send=document.getElementById("send");
  const endpoint=(window.PORTFOLIO_SETTINGS?.FORM_ENDPOINT||"").trim();
  const original=send.innerHTML;
  let busy=false;
  function report(message,error=false){
    status.textContent=message;
    status.classList.toggle("error",error);
    status.hidden=false;
  }
  form.addEventListener("input",e=>{if(e.target.matches("[aria-invalid]"))e.target.removeAttribute("aria-invalid");});
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(busy)return;
    let invalid;
    for(const control of form.querySelectorAll("[required]")){
      const valid=control.value.trim()&&control.checkValidity()&&(control.name!=="details"||control.value.trim().length>=15);
      if(!valid){control.setAttribute("aria-invalid","true");invalid=invalid||control;}else control.removeAttribute("aria-invalid");
    }
    if(invalid){
      report(invalid.name==="details"?"Please add a little more detail (at least 15 characters).":invalid.name==="email"?"Please enter a valid work email address.":"Please enter your name.",true);
      invalid.focus();return;
    }
    if(!/^https:\/\/script\.google\.com\/macros\/s\//.test(endpoint)){
      report("The enquiry form is not connected. Please reach out via WhatsApp or LinkedIn.",true);return;
    }
    const data=new URLSearchParams(new FormData(form));data.set("page",location.origin+location.pathname);
    const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),20000);
    busy=true;send.disabled=true;send.textContent="Sending…";status.hidden=true;
    try{
      const response=await fetch(endpoint,{method:"POST",body:data,signal:controller.signal});
      if(!response.ok)throw new Error("Request failed");
      const result=await response.json();
      if(!result?.ok)throw new Error("Rejected");
      form.reset();
      report("Thanks for reaching out. Your enquiry was sent successfully.");
    }catch(error){
      report("I couldn’t confirm delivery. Your details are still here. Please use WhatsApp or LinkedIn if you need to reach me.",true);
    }finally{clearTimeout(timeout);busy=false;send.disabled=false;send.innerHTML=original;}
  });
})();
