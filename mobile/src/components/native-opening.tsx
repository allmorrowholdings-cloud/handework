import React,{useEffect,useState,type ReactNode} from "react";
import {AccessibilityInfo,View,StyleSheet} from "react-native";
import {useVideoPlayer,VideoView} from "expo-video";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const opening = require("../../assets/awork-app-opening.mp4");
function OpeningVideo(){const player=useVideoPlayer(opening,p=>{p.muted=true;p.loop=false;p.play()});return <VideoView player={player} nativeControls={false} contentFit="contain" style={styles.video}/>}
export function NativeOpening({children}:{children:ReactNode}){const [ready,setReady]=useState(false);const [motion,setMotion]=useState(false);useEffect(()=>{let active=true;const timer=setTimeout(()=>{if(active)setReady(true)},5000);void AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(active){setMotion(!reduced);if(reduced)setReady(true)}}).catch(()=>{if(active)setMotion(true)});return()=>{active=false;clearTimeout(timer)}},[]);return ready?<>{children}</>:<View style={styles.screen}>{motion&&<OpeningVideo/>}</View>}
const styles=StyleSheet.create({screen:{flex:1,backgroundColor:"#fff",alignItems:"center",justifyContent:"center"},video:{width:"100%",aspectRatio:1,maxWidth:480}});
