import React,{useEffect,useState} from "react";
import {ScrollView,Text,View,StyleSheet} from "react-native";
import {Stack} from "expo-router";
import {api} from "../../src/api/client";
import {Button,Field} from "../../src/components/ui";
import {colors,space} from "../../src/theme";
type Ticket={id:string;topic:string;message:string;status:string;created_at:string};
export default function Support(){
 const [items,setItems]=useState<Ticket[]|null>(null),[error,setError]=useState(""),[attempt,setAttempt]=useState(0),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 useEffect(()=>{let active=true;api<{items:Ticket[]}>("/v1/support/mine").then(body=>{if(active){setItems(body.items);setError("");}}).catch(()=>{if(active)setError("Could not load support requests.");});return()=>{active=false;};},[attempt]);
 async function submit(){if(busy||!message.trim())return;setBusy(true);setNotice("");try{await api("/v1/support",{method:"POST",body:JSON.stringify({topic:"general",message:message.trim()})});setMessage("");setNotice("Request received.");setAttempt(n=>n+1);}catch(e){setNotice(e instanceof Error?e.message:"Request could not be sent.");}finally{setBusy(false);}}
 return <ScrollView style={s.page} contentContainerStyle={s.content}><Stack.Screen options={{title:"Support requests"}}/><Text style={s.heading}>How can we help?</Text><Field label="Your message" multiline maxLength={4000} value={message} onChangeText={setMessage}/><Button label={busy?"Sending…":"Send request"} disabled={busy||!message.trim()} onPress={submit}/>{!!notice&&<Text style={s.text} accessibilityLiveRegion="polite">{notice}</Text>}<Text style={s.heading}>Your requests</Text><Button label="Refresh requests" onPress={()=>setAttempt(n=>n+1)}/>{!!error&&<Text style={s.text}>{error}</Text>}{!items&&!error&&<Text style={s.text}>Loading requests…</Text>}{items?.length===0&&!error&&<Text style={s.text}>No support requests yet.</Text>}{items?.map(ticket=><View key={ticket.id} style={s.card}><Text style={s.heading}>{ticket.topic} · {ticket.status}</Text><Text style={s.text}>{ticket.message}</Text><Text style={s.text}>{new Date(ticket.created_at).toLocaleDateString()} · {ticket.id}</Text></View>)}</ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:colors.paper},content:{padding:space.lg,gap:16,paddingBottom:40},heading:{fontSize:17,fontWeight:"600",color:colors.ink},text:{color:colors.ink,fontSize:14},card:{padding:16,gap:8,borderWidth:1,borderColor:colors.line}});
