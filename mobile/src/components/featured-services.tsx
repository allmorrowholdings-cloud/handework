import React,{useRef,useState} from "react";
import {Image,Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from "react-native";
import {colors} from "../theme";
/* eslint-disable @typescript-eslint/no-require-imports -- Metro requires static bundled asset references. */
const items=[
 {name:"Plumbing",image:require("../../assets/service-gallery/plumbing.webp")},
 {name:"Carpentry",image:require("../../assets/service-gallery/carpentry.webp")},
 {name:"Masonry",image:require("../../assets/service-gallery/masonry.webp")},
 {name:"Painting",image:require("../../assets/service-gallery/painting.webp")},
 {name:"Hairdressing",image:require("../../assets/service-gallery/hairdressing.webp")},
 {name:"Makeup artist",image:require("../../assets/service-gallery/makeup.webp")}
];
/* eslint-enable @typescript-eslint/no-require-imports */
export function FeaturedServices({onChoose}:{onChoose:(name:string)=>void}){
 const {width}=useWindowDimensions();
 const [available,setAvailable]=useState(0);
 const [index,setIndex]=useState(0);
 const track=useRef<React.ComponentRef<typeof ScrollView>>(null);
 const viewport=available||Math.max(240,width-48);
 const gap=12;
 const card=Math.min(300,Math.max(120,viewport*(viewport >= 700 ? .31 : viewport >= 480 ? .46 : .76)));
 const stride=card+gap;
 return <View style={s.container} onLayout={e=>setAvailable(e.nativeEvent.layout.width)}>
  <Text accessibilityRole="header" style={s.heading}>Popular services</Text>
  <ScrollView ref={track} horizontal showsHorizontalScrollIndicator={false} snapToInterval={stride} decelerationRate="fast" contentContainerStyle={{gap,paddingRight:Math.max(0,viewport-card)}} onMomentumScrollEnd={e=>setIndex(Math.max(0,Math.min(items.length-1,Math.round(e.nativeEvent.contentOffset.x/stride))))}>
   {items.map(item=><Pressable key={item.name} accessibilityRole="button" accessibilityLabel={`Book ${item.name}`} onPress={()=>onChoose(item.name)} style={({pressed})=>[s.card,{width:card,opacity:pressed ? .8 : 1}]}>
    {/* React Native uses accessibilityLabel, not HTML alt. */}
    {/* eslint-disable-next-line jsx-a11y/alt-text */}
    <Image source={item.image} accessible={false} style={s.image} resizeMode="contain"/>
    <Text style={s.name}>{item.name}</Text><View style={s.action}><Text style={s.actionText}>Book service</Text></View>
   </Pressable>)}
  </ScrollView>
  <View style={s.dots}>{items.map((item,i)=><Pressable key={item.name} accessibilityRole="button" accessibilityLabel={`Show ${item.name}`} accessibilityState={{selected:i===index}} onPress={()=>{setIndex(i);track.current?.scrollTo({x:i*stride,animated:false})}} style={s.dotTarget}><View style={[s.dot,i===index&&s.dotActive]}/></Pressable>)}</View>
 </View>
}
const s=StyleSheet.create({container:{gap:14,minWidth:0},heading:{fontSize:23,fontWeight:"600",letterSpacing:-.6,color:colors.ink},card:{gap:10,paddingBottom:4,alignItems:"center"},image:{width:"100%",aspectRatio:4/5,borderRadius:22,backgroundColor:colors.line},name:{fontSize:19,fontWeight:"600",textAlign:"center",color:colors.ink},action:{minHeight:44,paddingHorizontal:20,paddingVertical:11,borderRadius:24,backgroundColor:"#171717",alignItems:"center",justifyContent:"center"},actionText:{color:"#fff",fontSize:13,fontWeight:"600",textAlign:"center"},dots:{flexDirection:"row",justifyContent:"center",alignItems:"center"},dotTarget:{width:36,height:44,alignItems:"center",justifyContent:"center"},dot:{width:7,height:7,borderRadius:5,backgroundColor:colors.muted,opacity:.45},dotActive:{width:18,backgroundColor:colors.ink,opacity:1}});
