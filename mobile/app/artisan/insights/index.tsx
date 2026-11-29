import React,{useCallback,useState} from "react";
import {RefreshControl,ScrollView,StyleSheet,Text,View} from "react-native";
import {Stack,useFocusEffect} from "expo-router";
import {api} from "../../../src/api/client";
import {Button,Loading} from "../../../src/components/ui";
import {colors,space} from "../../../src/theme";
type Insights={total:number;statuses:Record<string,number>;completed_customers:number;repeat_customers:number};
function day(offset:number){const d=new Date();d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10);}
export default function BusinessInsights(){
 const [days,setDays]=useState(30),[retry,setRetry]=useState(0),[result,setResult]=useState<{key:string;data?:Insights;error?:boolean}|null>(null);
 const start=day(1-days),end=day(1),key=`${start}:${end}:${retry}`;
 useFocusEffect(useCallback(()=>{let active=true;api<Insights>(`/v1/bookings/business-insights?start=${start}&end=${end}`).then(data=>{if(active)setResult({key,data});}).catch(()=>{if(active)setResult({key,error:true});});return()=>{active=false;};},[key,start,end]));
 const current=result?.key===key?result:null,data=current?.data;
 return <ScrollView style={s.page} contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={!current} onRefresh={()=>setRetry(n=>n+1)}/>}><Stack.Screen options={{title:"Business insights"}}/><Text style={s.heading}>Booking performance</Text><View style={s.controls}>{[30,90,365].map(n=><Button key={n} label={`${n} days`} dark={days===n} onPress={()=>setDays(n)}/>)}</View><Text style={s.text}>{start} to {day(0)} · Ghana time</Text><Text style={s.text}>Current outcomes of bookings created in this period, not payments received.</Text>{!current?<Loading/>:current.error?<><Text style={s.text}>Insights unavailable.</Text><Button label="Retry" onPress={()=>setRetry(n=>n+1)}/></>:data&&<><View style={s.card}><Text style={s.heading}>{data.total} booking requests</Text><Text style={s.text}>{data.statuses.completed??0} currently completed</Text><Text style={s.text}>{data.completed_customers} distinct completed-job customers</Text><Text style={s.text}>{data.repeat_customers} customers with at least two completed jobs in this period</Text></View><Text style={s.heading}>Booking outcomes</Text>{!data.total?<Text style={s.text}>No booking records in this period.</Text>:Object.entries(data.statuses).sort(([a],[b])=>a.localeCompare(b)).map(([status,count])=><View style={s.card} key={status}><Text style={s.text}>{status.replaceAll("_"," ")}: {count}</Text></View>)}</>}</ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:colors.paper},content:{padding:space.lg,gap:14,paddingBottom:40},heading:{fontSize:20,fontWeight:"600",color:colors.ink},text:{fontSize:14,color:colors.ink},controls:{flexDirection:"row",flexWrap:"wrap",gap:8},card:{padding:14,gap:8,borderWidth:1,borderColor:colors.line}});
