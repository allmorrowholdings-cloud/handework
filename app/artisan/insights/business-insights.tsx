"use client";
import {useEffect,useState} from "react";
import {api} from "../../../lib/api";
import {Stat} from "../../components/app-shell";
type Insights={total:number;statuses:Record<string,number>;completed_customers:number;repeat_customers:number;start:string;end:string};
function day(offset:number){const d=new Date();d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10);}
export function BusinessInsights(){
 const [days,setDays]=useState(30),[retry,setRetry]=useState(0),[result,setResult]=useState<{key:string;data?:Insights;error?:boolean}|null>(null);
 const start=day(1-days),end=day(1),key=`${start}:${end}:${retry}`;
 useEffect(()=>{const controller=new AbortController();api<Insights>(`/v1/bookings/business-insights?start=${start}&end=${end}`,{signal:controller.signal}).then(data=>{if(!controller.signal.aborted)setResult({key,data});}).catch(()=>{if(!controller.signal.aborted)setResult({key,error:true});});return()=>controller.abort();},[key,start,end]);
 const current=result?.key===key?result:null,data=current?.data;
 return <section className="app-card"><div className="card-head"><h2>Booking performance</h2><button className="button" onClick={()=>setRetry(n=>n+1)}>Refresh</button></div><label>Reporting period <select value={days} onChange={e=>setDays(Number(e.target.value))}>{[30,90,365].map(n=><option key={n} value={n}>Last {n} days</option>)}</select></label><p>{start} to {day(0)} · Ghana time</p><p>Current outcomes of bookings created during this period, not payments received or jobs completed during the period.</p>{!current?<p role="status">Loading insights…</p>:current.error?<p role="alert">Insights unavailable. Select Refresh to retry.</p>:data&&<><div className="stat-grid"><Stat label="Booking requests" value={String(data.total)} meta="Assigned to your profile"/><Stat label="Completed" value={String(data.statuses.completed??0)} meta="Current completed status"/><Stat label="Customers served" value={String(data.completed_customers)} meta="Distinct completed-job customers"/><Stat label="Repeat customers" value={String(data.repeat_customers)} meta="At least two completed jobs in this cohort"/></div><h3>Booking outcomes</h3>{!data.total?<p>No booking records in this period.</p>:<div className="record-list">{Object.entries(data.statuses).sort(([a],[b])=>a.localeCompare(b)).map(([status,count])=><div className="record-row" key={status}><b>{status.replaceAll("_"," ")}</b><span>{count}</span></div>)}</div>}</>}</section>;
}
