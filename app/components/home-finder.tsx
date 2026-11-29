"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {catalogue,serviceNames} from "../../lib/service-catalogue";
const groups=[...new Set(catalogue.map(x=>x.category))];
export function HomeFinder(){
 const router=useRouter();
 const [service,setService]=useState("");
 const [coordinates,setCoordinates]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 function locate(){
  if(!navigator.geolocation){setError("GPS is unavailable. You can enter the job location during booking.");return;}
  setBusy(true);setError("");
  navigator.geolocation.getCurrentPosition(({coords})=>{setCoordinates(`${coords.latitude.toFixed(7)},${coords.longitude.toFixed(7)}`);setBusy(false)},()=>{setBusy(false);setError("Location unavailable. You can enter it during booking.")},{enableHighAccuracy:false,timeout:15000,maximumAge:60000});
 }
 return <form className="am-home-finder" onSubmit={e=>{e.preventDefault();if(!serviceNames.includes(service)){setError("Choose a service to continue.");return;}const q=new URLSearchParams({service});if(coordinates)q.set("coordinates",coordinates);router.push(`/bookings/new?${q.toString()}`)}}>
  <select aria-label="Choose a service" required value={service} onChange={e=>{setService(e.target.value);setError("")}}><option value="">Choose a service</option>{groups.map(group=><optgroup key={group} label={group}>{catalogue.filter(x=>x.category===group).map(x=><option key={x.id} value={x.name}>{x.name}</option>)}</optgroup>)}<optgroup label="Other trades">{serviceNames.filter(n=>!catalogue.some(x=>x.name===n)).map(n=><option key={n}>{n}</option>)}</optgroup></select>
  <button type="button" className="am-home-gps" onClick={locate} disabled={busy}>{busy?"Finding location...":coordinates?"GPS selected":"Use GPS"}</button>
  <button type="submit" className="am-home-submit" disabled={busy}>Book a professional</button>
  {error&&<p role="status">{error}</p>}
 </form>;
}
