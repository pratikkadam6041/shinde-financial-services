"use client";
import {useEffect} from "react";

// Content is visible by default; enhancement starts only when the observer exists.
export function Motion(){
  useEffect(()=>{
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
    if(reduce.matches||!("IntersectionObserver" in window))return;
    const groups=[".shinde-about > *",".service-section-heading > *",".service-cards > a",".needs-section h2",".needs-list > a",".plans-heading > *",".plan-card",".retirement-section .split-heading > *",".retirement-intro > *",".learn-heading > *",".learning-videos > *",".calc-section > *",".contact-section > *",".footer-grid > *",".article-section > *"];
    const tracked=new Set<HTMLElement>();
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add("motion-visible");observer.unobserve(entry.target)}
    },{threshold:0,rootMargin:"0px 0px -12% 0px"});
    function register(){
      for(const selector of groups){
        const elements=document.querySelectorAll<HTMLElement>(selector);
        elements.forEach((element,index)=>{
          if(tracked.has(element))return;
          tracked.add(element);
          // Never hide content already on screen, including newly loaded cards.
          if(element.getBoundingClientRect().top<window.innerHeight*.88){element.classList.add("motion-visible");return}
          element.style.setProperty("--reveal-delay",`${Math.min(index%3,2)*55}ms`);
          element.classList.add("motion-reveal");observer.observe(element);
        });
      }
    }
    register();
    // Videos, plans and updates arrive after the first render.
    const changes=new MutationObserver(register);
    const app=document.querySelector("main.app");
    if(app)changes.observe(app,{childList:true,subtree:true});
    let frame=0;
    function update(){frame=0;const max=document.documentElement.scrollHeight-window.innerHeight;document.documentElement.style.setProperty("--page-progress",String(max>0?Math.min(1,window.scrollY/max):0));for(const el of tracked){if(el.isConnected&&el.classList.contains("motion-reveal")&&!el.classList.contains("motion-visible")&&el.getBoundingClientRect().top<window.innerHeight*.88){el.classList.add("motion-visible");observer.unobserve(el)}}}
    const onScroll=()=>{if(!frame)frame=requestAnimationFrame(update)};
    window.addEventListener("scroll",onScroll,{passive:true});update();
    const showOnReduce=()=>{if(reduce.matches){observer.disconnect();for(const el of tracked)el.classList.add("motion-visible")}};
    reduce.addEventListener("change",showOnReduce);
    return()=>{observer.disconnect();changes.disconnect();reduce.removeEventListener("change",showOnReduce);window.removeEventListener("scroll",onScroll);if(frame)cancelAnimationFrame(frame);for(const el of tracked){el.classList.remove("motion-reveal","motion-visible");el.style.removeProperty("--reveal-delay")}document.documentElement.style.removeProperty("--page-progress")};
  },[]);
  return <div className="scroll-progress" aria-hidden="true"/>;
}
