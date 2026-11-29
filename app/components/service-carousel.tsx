"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
const items = [
{name:"Plumbing",note:"Stop leaks and fit new taps.",image:"plumbing"},
{name:"Carpentry",note:"Fix doors or commission furniture.",image:"carpentry"},
{name:"Masonry",note:"Build block walls and patch plaster.",image:"masonry"},
{name:"Painting",note:"Refresh rooms and exterior walls.",image:"painting"},
{name:"Hairdressing",note:"Book braids, cuts or styling.",image:"hairdressing"},
{name:"Makeup artist",note:"Get makeup for events and photos.",image:"makeup"}
];

export function ServiceCarousel(){
 const track=useRef<HTMLDivElement>(null);
 const [position,setPosition]=useState({index:0,atEnd:false});

 useEffect(()=>{const el=track.current;if(!el)return;const update=()=>{const cards=Array.from(el.children) as HTMLElement[];const start=el.getBoundingClientRect().left;let index=0;let best=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.getBoundingClientRect().left-start);if(d<best){best=d;index=i}});setPosition({index,atEnd:el.scrollLeft+el.clientWidth>=el.scrollWidth-3})};update();el.addEventListener("scroll",update,{passive:true});const observer=new ResizeObserver(update);observer.observe(el);return()=>{el.removeEventListener("scroll",update);observer.disconnect()}},[]);
 const go=(index:number)=>{const el=track.current;const card=el?.children[index] as HTMLElement|undefined;if(!el||!card)return;el.scrollTo({left:el.scrollLeft+card.getBoundingClientRect().left-el.getBoundingClientRect().left,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};
 return <section className="am-service-showcase" id="services" aria-labelledby="am-services-title"><div className="am-service-heading"><div><h2 id="am-services-title">What needs doing?</h2><p>From repairs to celebrations, start with the work you need done.</p></div><Link href="/bookings/new" className="am-service-all">Find another service <span aria-hidden="true">↗</span></Link></div><div ref={track} className="am-service-track" tabIndex={0} aria-label="Featured services, scroll to explore" onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();go(Math.max(0,Math.min(items.length-1,position.index+(e.key==="ArrowRight"?1:-1))))}}}>{items.map(s=><article className="am-service-item" key={s.name}><Link href={`/bookings/new?service=${encodeURIComponent(s.name)}`} className="am-service-image" aria-label={`Book ${s.name}`}><img src={`/aWork/service-gallery/${s.image}.webp`} alt="" width={1100} height={1375} loading="lazy" decoding="async"/></Link><div className="am-service-caption"><h3>{s.name}</h3><p>{s.note}</p><Link href={`/bookings/new?service=${encodeURIComponent(s.name)}`} className="am-service-book">Book service <span aria-hidden="true">↗</span></Link></div></article>)}</div><div className="am-service-controls"><span aria-live="polite" className="am-service-count">{String(position.index+1).padStart(2,"0")} / {String(items.length).padStart(2,"0")}</span><div className="am-service-dots" aria-label="Carousel position">{items.map((s,i)=><button type="button" key={s.name} aria-label={`Show ${s.name}`} aria-current={i===position.index?"true":undefined} onClick={()=>go(i)}/>)}</div><div className="am-service-arrows"><button type="button" aria-label="Previous service" disabled={position.index===0} onClick={()=>go(Math.max(0,position.index-1))}>‹</button><button type="button" aria-label="Next service" disabled={position.atEnd} onClick={()=>go(Math.min(items.length-1,position.index+1))}>›</button></div></div></section>
}
