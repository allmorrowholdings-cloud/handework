// APP_SERVICE_FOCUS
import React,{useState} from "react";
import {Pressable,StyleSheet,Text,View} from "react-native";
import {catalogue,findServices} from "../service-catalogue";
import {Field} from "./ui";
import {FeaturedServices} from "./featured-services";
import {colors} from "../theme";
const categories=[...new Set(catalogue.map(row=>row.category))];
export function ServiceDiscovery({onChoose}:{onChoose:(name:string)=>void}){
  const[query,setQuery]=useState("");const[category,setCategory]=useState("");const[showAll,setShowAll]=useState(false);const[limit,setLimit]=useState(24);
  const results=findServices(query).filter(name=>!category||catalogue.some(row=>row.category===category&&row.name===name));
  const browsing=showAll||Boolean(query.trim()||category);
  const chooseCategory=(name:string)=>{setCategory(name);setShowAll(true);setLimit(24)};
  return <View style={s.container}><Text accessibilityRole="header" style={s.searchTitle}>What do you need help with?</Text><Field label="Search services" placeholder="AC repair, CCTV, cleaning…" value={query} onChangeText={value=>{setQuery(value);setLimit(24)}}/>

    {!browsing&&<FeaturedServices onChoose={onChoose}/>}
    <View style={s.head}><Text accessibilityRole="header" style={s.heading}>Explore by category</Text>{browsing&&<Pressable accessibilityRole="button" style={s.control} onPress={()=>{setQuery("");setCategory("");setShowAll(false);setLimit(24)}}><Text style={s.link}>Reset</Text></Pressable>}</View>
    <View style={s.chips}>{(browsing?["",...categories]:categories.slice(0,8)).map(name=><Pressable accessibilityRole="button" accessibilityState={{selected:category===name}} key={name||"all"} style={[s.chip,category===name&&s.active]} onPress={()=>chooseCategory(name)}><Text style={s.chipText}>{name||"All categories"}</Text></Pressable>)}</View>
    {!browsing&&<Pressable accessibilityRole="button" style={s.control} onPress={()=>setShowAll(true)}><Text style={s.link}>Browse all {categories.length} categories</Text></Pressable>}
    {browsing&&<View style={s.results}><Text accessibilityLiveRegion="polite" style={s.note}>{results.length} matching service options</Text>{results.length===0&&<Text style={s.note}>No service found. Try another search term.</Text>}{results.slice(0,limit).map(name=><Pressable key={name} accessibilityRole="button" style={s.row} onPress={()=>onChoose(name)}><Text style={s.rowText}>{name}</Text></Pressable>)}{results.length>limit&&<Pressable accessibilityRole="button" style={s.control} onPress={()=>setLimit(n=>n+24)}><Text style={s.link}>Show more services</Text></Pressable>}</View>}

  </View>
}
const s=StyleSheet.create({container:{gap:24},searchTitle:{fontSize:28,lineHeight:34,fontWeight:"700",color:colors.ink},head:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:8},heading:{fontSize:20,fontWeight:"700",color:colors.ink,flexShrink:1},control:{minHeight:44,justifyContent:"center",paddingHorizontal:4},link:{fontSize:13,fontWeight:"700",color:colors.ink},grid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between",rowGap:10},tile:{width:"48%",minHeight:110,borderWidth:1,borderColor:colors.line,borderRadius:14,padding:12,backgroundColor:colors.white,gap:6},number:{fontSize:11,fontWeight:"700",color:colors.muted},tileLabel:{fontSize:15,fontWeight:"700",color:colors.ink,flex:1},arrow:{fontSize:18,color:colors.orange,fontWeight:"700"},chips:{flexDirection:"row",flexWrap:"wrap",gap:8},chip:{minHeight:64,alignItems:"center",flexGrow:1,flexBasis:"45%",justifyContent:"center",borderRadius:18,borderWidth:1,borderColor:colors.line,paddingHorizontal:10,paddingVertical:8,backgroundColor:colors.white,maxWidth:"100%"},active:{backgroundColor:"#bcbcbc",borderColor:"#bcbcbc"},chipText:{textAlign:"center",color:colors.ink,fontSize:15,fontWeight:"600"},results:{gap:6},row:{minHeight:48,padding:12,borderWidth:1,borderColor:colors.line,borderRadius:10,backgroundColor:colors.white,flexDirection:"row",justifyContent:"center",alignItems:"center",gap:10},rowText:{flex:1,textAlign:"center",color:colors.ink,fontSize:17,fontWeight:"600"},help:{backgroundColor:colors.ink,borderRadius:16,padding:20,gap:12},helpTitle:{color:colors.white,fontSize:23,fontWeight:"700"},helpText:{color:"#E3DCD0",fontSize:14,lineHeight:21},helpButton:{backgroundColor:"#bcbcbc",borderRadius:10,minHeight:48,padding:12,alignItems:"center",justifyContent:"center"},note:{fontSize:12,lineHeight:18,color:colors.muted}});
