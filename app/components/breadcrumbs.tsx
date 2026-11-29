"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const labels: Record<string,string>={about:"About",training:"Training",safety:"Safety",support:"Support","how-it-works":"How it works",legal:"Legal",privacy:"Privacy",terms:"Terms",artisan:"Professionals",join:"Join"};
export function Breadcrumbs(){const pathname=usePathname()||"/";const parts=pathname.replace(/^\/aWork(?=\/|$)/,"").split("/").filter(Boolean);return <nav className="am-breadcrumb" aria-label="Breadcrumb"><a href="https://www.allmorrow.com/">Allmorrow</a><span aria-hidden="true">›</span>{parts.length?<Link href="/">aWork</Link>:<span aria-current="page">aWork</span>}{parts.length>0&&<><span aria-hidden="true">›</span><span aria-current="page">{labels[parts.at(-1)!]||parts.at(-1)!.replace(/-/g," ")}</span></>}</nav>}
