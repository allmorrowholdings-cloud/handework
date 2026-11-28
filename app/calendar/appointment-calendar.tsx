"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {api} from "../../lib/api";
type Booking={id:string;reference:string;service:string;status:string;scheduled_start:string;scheduled_end:string|null;delivery_mode?:string};
type Result={items:Booking[];truncated:boolean;role:string};
function day(offset:number){const d=new Date();d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10);}
function clock(value:string){return new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(value)?value:value+"Z").toLocaleString("en-GH",{timeZone:"Africa/Accra",weekday:"short",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});}
export function AppointmentCalendar(){
 const [offset,setOffset]=useState(0),[retry,setRetry]=useState(0),[result,setResult]=useState<{key:string;data?:Result;error?:string}|null>(null);
 const start=day(offset),end=day(offset+7),key=`${start}:${end}:${retry}`;
 useEffect(()=>{const controller=new AbortController();api<Result>(`/v1/bookings/calendar?start=${start}&end=${end}`,{signal:controller.signal}).then(data=>{if(!controller.signal.aborted)setResult({key,data});}).catch(()=>{if(!controller.signal.aborted)setResult({key,error:"Appointments could not be loaded."});});return()=>controller.abort();},[key,start,end]);
 const current=result?.key===key?result:null;
 return <section className="app-card"><div className="card-head"><h2>Weekly agenda</h2><button className="button" onClick={()=>setRetry(n=>n+1)}>Refresh</button></div><p>{start} – {day(offset+6)} · Ghana time</p><div style={{display:"flex",flexWrap:"wrap",gap:8}}><button className="button" onClick={()=>setOffset(n=>n-7)}>Previous week</button><button className="button" onClick={()=>setOffset(0)}>Today</button><button className="button" onClick={()=>setOffset(n=>n+7)}>Next week</button></div>{!current?<p role="status">Loading appointments…</p>:current.error?<p role="alert">{current.error}</p>:<><p>Requested and quoted jobs are not confirmed reservations.</p>{current.data?.truncated&&<p role="alert">Only the first 500 appointments are shown.</p>}{!current.data?.items.length?<p>No scheduled appointments in this period.</p>:<div className="record-list">{current.data.items.map(item=><div className="record-row" key={item.id}><div><b>{item.service}</b><span>{clock(item.scheduled_start)}{item.scheduled_end?` – ${clock(item.scheduled_end)}`:" · End time not set"}</span><span>{item.reference} · {item.status.replaceAll("_"," ")} · {item.delivery_mode==="remote"?"Remote":"On-site"}</span></div><Link href={`${current.data?.role==="artisan"?"/artisan/jobs":"/bookings"}/${item.id}`}>Open booking</Link></div>)}</div>}</>}</section>;
}
