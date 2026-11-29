import Link from "next/link";
import { Logo } from "./header";

export function Footer() {
  return <footer className="site-footer"><div className="shell footer-grid">
    <div><Logo light /><p>Get it done with skilled hands.</p><div className="parent-brand"><a href="https://www.allmorrow.com/"><img src="/aWork/allmorrow-logo.png" alt="Allmorrow" /></a><em>Building everything you need next.</em><span>aWork is an Allmorrow product.</span></div></div>
    <div><h3>Customers</h3><Link href="/bookings/new">Book a professional</Link><Link href="/contact">Contact us</Link></div>
    <div><h3>Work</h3><Link href="/join/artisan">Join aWork</Link><Link href="/artisan/pro">aWork Pro</Link><Link href="/training">Training</Link></div>
    <div><h3>aWork</h3><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/support">Support</Link><Link href="/legal/privacy">Privacy Policy</Link><Link href="/legal/terms">Terms</Link></div>
  </div><div className="shell footer-bottom"><span>© 2026 aWork.</span><span>Get it done with skilled hands.</span></div></footer>;
}
