import type {Metadata} from "next";
import {PortableReport} from "./report";
export const metadata:Metadata={title:"WorkProof verification",robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <PortableReport id={id}/>;}
