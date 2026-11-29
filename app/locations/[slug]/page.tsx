import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {Header} from "../../components/header";
import {Footer} from "../../components/footer";
import {locationGuides} from "../../../lib/location-guides";
import {serviceGuides} from "../../../lib/service-guides";
type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return locationGuides.map(({slug})=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const x=locationGuides.find(v=>v.slug===slug);if(!x)return {};return {title:`Skilled services in ${x.name}`,description:x.intro,alternates:{canonical:`/aWork/locations/${x.slug}`}};}
export default async function LocationPage({params}:Props){const {slug}=await params;const x=locationGuides.find(v=>v.slug===slug);if(!x)notFound();return <main className="paper-page"><Header/><section className="shell hw-growth-intro"><nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/#services">Services</Link> / {x.name}</nav><h1>Skilled services in {x.name}</h1><p>{x.intro}</p><p>{x.advice}</p><Link className="button button-orange" href="/bookings/new">Describe your job</Link><p>Service coverage depends on eligible professionals and their current availability. Enter your exact address when booking.</p></section><section className="shell hw-guide-grid" aria-label="Service preparation guides">{serviceGuides.filter(s=>x.services.includes(s.slug)).map(s=><Link className="hw-growth-card" key={s.slug} href={`/services/${s.slug}`}><h2>{s.name}</h2><p>{s.intro}</p></Link>)}</section><Footer/></main>}
