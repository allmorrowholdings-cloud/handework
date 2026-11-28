"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../../lib/api";
type Ticket = {id:string;topic:string;message:string;status:string;created_at:string};
export function SupportHistory(){
  const [items,setItems]=useState<Ticket[]|null>(null);
  const [error,setError]=useState("");
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{let active=true; api<{items:Ticket[]}>("/v1/support/mine").then(body=>{if(active){setItems(body.items);setError("");}}).catch(()=>{if(active)setError("Support requests could not be loaded.");});return()=>{active=false;};},[attempt]);
  return <section className="app-card settings-form"><h2>Support requests</h2><p>Your latest 100 signed-in support requests.</p><Link href="/support" className="text-link">Send a support request</Link><button type="button" className="button" onClick={()=>setAttempt(n=>n+1)}>Refresh requests</button>{error&&<p role="alert">{error}</p>}{!items&&!error&&<p>Loading requests…</p>}{items?.length===0&&!error&&<p>No support requests yet.</p>}{items?.map(ticket=><article key={ticket.id} style={{overflowWrap:"anywhere",borderBottom:"1px solid currentColor",paddingBlock:12}}><strong>{ticket.topic} · {ticket.status}</strong><p>{ticket.message}</p><small>{new Date(ticket.created_at).toLocaleDateString()} · {ticket.id}</small></article>)}</section>;
}
