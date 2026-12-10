import {useEffect} from 'react';

export function useCampaignRail(rail, direction) {
 useEffect(()=>{
  const track=rail.current;
  const carousel=track.parentElement;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointerIds=new Set();
  let visible=false,hovering=false,keyboardFocus=false,timer,travel=1;
  function stop(){
   window.clearTimeout(timer);
   track.scrollTo({left:track.scrollLeft,behavior:'instant'});
  }
  function resume(delay=3600){
   window.clearTimeout(timer);
   if(!visible||reduced.matches||document.hidden||hovering||keyboardFocus||pointerIds.size)return;
   timer=window.setTimeout(()=>{
    const max=track.scrollWidth-track.clientWidth;
    const position=track.scrollLeft*direction;
    if(max<2){resume();return;}
    if(position>=max-2)travel=-1;
    if(position<=2)travel=1;
    const stride=track.firstElementChild.getBoundingClientRect().width+
     (parseFloat(window.getComputedStyle(track).columnGap)||0);
    track.scrollTo({left:direction*Math.max(0,Math.min(max,position+travel*stride)),behavior:'smooth'});
    resume();
   },delay);
  }
  function enter(event){if(event.pointerType==='mouse'){hovering=true;stop();}}
  function leave(event){if(event.pointerType==='mouse'){hovering=false;resume();}}
  function press(event){pointerIds.add(event.pointerId);stop();}
  function release(event){if(pointerIds.delete(event.pointerId))resume(1800);}
  function focus(event){keyboardFocus=event.target.matches(':focus-visible');if(keyboardFocus)stop();}
  function blur(event){if(!carousel.contains(event.relatedTarget)){keyboardFocus=false;resume();}}
  function wheel(){stop();resume();}
  function visibility(){if(reduced.matches||document.hidden)stop();else resume();}
  function reset(){pointerIds.clear();hovering=false;resume();}
  const observer=new window.IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   if(visible)resume();else stop();
  },{threshold:.3});
  observer.observe(track);
  carousel.addEventListener('pointerenter',enter);
  carousel.addEventListener('pointerleave',leave);
  carousel.addEventListener('pointerdown',press);
  carousel.addEventListener('focusin',focus);
  carousel.addEventListener('focusout',blur);
  carousel.addEventListener('wheel',wheel,{passive:true});
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',visibility);
  return ()=>{
   window.clearTimeout(timer);
   observer.disconnect();
   carousel.removeEventListener('pointerenter',enter);
   carousel.removeEventListener('pointerleave',leave);
   carousel.removeEventListener('pointerdown',press);
   carousel.removeEventListener('focusin',focus);
   carousel.removeEventListener('focusout',blur);
   carousel.removeEventListener('wheel',wheel);
   window.removeEventListener('pointerup',release);
   window.removeEventListener('pointercancel',release);
   window.removeEventListener('blur',reset);
   document.removeEventListener('visibilitychange',visibility);
   reduced.removeEventListener('change',visibility);
  };
 },[rail,direction]);
}
