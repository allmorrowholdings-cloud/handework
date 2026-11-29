import { Breadcrumbs } from "./components/breadcrumbs";
import { ServiceCarousel } from "./components/service-carousel";
import Link from "next/link";
import { Header } from "./components/header";
import { Footer } from "./components/footer";
import { HomeFinder } from "./components/home-finder";

import { Professionals } from "./components/professionals";

import { PwaHomeGate } from "./components/pwa-home-gate";


export const metadata = { title: { absolute: "aWork | Find skilled professionals in Ghana | Allmorrow" }, description: "Find a professional in Ghana with aWork from Allmorrow. Choose a service, request a quote and manage your job from one place.", alternates: { canonical: "https://www.allmorrow.com/aWork" }, openGraph: { title: "aWork | Find skilled professionals in Ghana", description: "Choose a service, request a quote and manage your job with aWork from Allmorrow.", url: "https://www.allmorrow.com/aWork", siteName: "Allmorrow", images: [{url: "/aWork/awork-social.png"}] } };

export default function Home() {
  return (
    <PwaHomeGate><main className="home-market">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({"@context":"https://schema.org","@type":"WebApplication",name:"aWork",url:"https://www.allmorrow.com/aWork",applicationCategory:"BusinessApplication",operatingSystem:"Web",publisher:{"@type":"Organization",name:"Allmorrow",url:"https://www.allmorrow.com/",logo:"https://www.allmorrow.com/logo.png"}})}} />
      <Header />
      <Breadcrumbs />
      <section className="hero hero-light" id="top">
        <div className="shell hero-grid hero-grid-visual">
          <div className="hero-copy">
            <h1>Find a professional</h1>
            <HomeFinder />

          </div>
          <div className="am-hero-film"><video src="/aWork/media/awork-security.mp4" controls playsInline preload="metadata" aria-label="aWork security and trust film" /></div>
        </div>
      </section>

      <section className="home-process" id="how-it-works" aria-labelledby="home-process-title">
        <div className="shell am-how-film">
          <h2 id="home-process-title">How aWork works</h2>
          <video src="/aWork/media/how-awork-works.mp4" controls playsInline preload="none" aria-label="How aWork works" />
          <Link className="home-process-cta" href="/bookings/new">Describe your job</Link>
        </div>
      </section>

      {/* AWORK_PWA_GPS_INTEGRATIONS_2026 */}
      <ServiceCarousel />



      <Professionals />

      <section className="home-workproof" aria-labelledby="home-workproof-title">
        <div className="shell home-workproof-grid">
          <div className="home-workproof-intro">
            <h2 id="home-workproof-title">A trade is a profession. Your work should prove it.</h2>
            <p>A qualification or apprenticeship should be the beginning, not the end of your career. Show what you can do with a professional portfolio, verified job history and WorkProof. Let your work speak before assumptions do.</p>
            <div className="home-workproof-actions">
              <Link href="/join/artisan" className="home-process-cta">Build your reputation</Link>
            </div>
          </div>
          <div className="home-workproof-illustration">
            <img src="/aWork/media/workproof-phone.webp" width={941} height={1672} loading="lazy" decoding="async" alt="Illustrative WorkProof professional profile displayed on a phone" /><p className="am-workproof-example">Illustrative profile. The person and performance figures are examples, not actual aWork records.</p>
          </div>
        </div>
      </section>



      <section className="shell booking-faq" aria-labelledby="home-faq-title">
        <div className="home-faq-heading">
          <h2 id="home-faq-title">Before you book</h2>
          <p>A few answers to help you get started.</p>
        </div>
        <div className="home-faq-list">
          <details>
            <summary>When do I pay?</summary>
            <p>Describing a job is free. Once you accept a quote, the booking shows the payment step. Paying for the job and approving release to the professional are separate actions.</p>
          </details>
          <details>
            <summary>What if the price changes?</summary>
            <p>Review the proposed change in your booking before agreeing to the new amount. Your decision stays with the job record.</p>
          </details>
          <details>
            <summary>What if someone misses the appointment or the work needs attention?</summary>
            <p>Keep the messages and photos with your booking and contact <Link href="/support">support</Link> with the reference. Support can review the record and explain the next step.</p>
          </details>
          <details>
            <summary>How can I tell whether a professional has been verified?</summary>
            <p>Look for a verified status on the professional&apos;s profile. Verification involves reviewing identity and trade information, but it is not a guarantee of a particular outcome. Review their work details and keep your agreements inside the booking.</p>
          </details>
          <details>
            <summary>What if I cannot find someone available for my job?</summary>
            <p>Try another location, service or distance when describing your job. You can also <Link href="/bookings/new">describe your job</Link> to start a request. Availability and responses depend on real professionals using aWork.</p>
          </details>
        </div>
      </section>
      <section className="final-cta"><div className="shell final-inner"><div><h2>Ready to get it done?</h2></div><Link className="button button-cream" href="/bookings/new">Book a professional</Link></div></section>
      <Footer />
    </main></PwaHomeGate>
  );
}
