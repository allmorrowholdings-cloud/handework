"use client";
import {useState} from "react";
import {api,accessToken} from "../../../lib/api";
export function SaveProfessional({id}:{id:string}){const [busy,setBusy]=useState(false),[notice,setNotice]=useState("");async function save(){if(!accessToken()){setNotice("Sign in as a customer to save this professional.");return;}setBusy(true);try{await api("/v1/account/saved",{method:"POST",body:JSON.stringify({kind:"favourite",artisan_id:id})});setNotice("Saved to your favourites.");}catch(e){setNotice(e instanceof Error?e.message:"Could not save professional.")}finally{setBusy(false)}}return <div><button className="button button-dark" disabled={busy} onClick={save}>Save professional</button>{notice&&<p role="status">{notice}</p>}</div>}
