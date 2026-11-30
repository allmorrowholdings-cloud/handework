import { ServiceCarousel } from "./components/service-carousel";
import Link from "next/link";
import { Header } from "./components/header";
import { Footer } from "./components/footer";
import { HomeFinder } from "./components/home-finder";
import { InstallApp } from "./components/install-app";

import { Professionals } from "./components/professionals";

import { PwaHomeGate } from "./components/pwa-home-gate";


export const metadata = {"title":{"absolute":"aWork | Skilled professional services | Allmorrow"},"description":"Find skilled artisans and professionals in Ghana for repairs, installations and custom work.","alternates":{"canonical":"https://www.allmorrow.com/aWork"},"robots":{"index":true,"follow":true},"openGraph":{"title":"aWork | Skilled professional services | Allmorrow","description":"Find skilled artisans and professionals in Ghana for repairs, installations and custom work.","url":"https://www.allmorrow.com/aWork","siteName":"Allmorrow","type":"website","images":[{"url":"https://www.allmorrow.com/social-b08/aWork.jpg","width":1200,"height":630,"alt":"aWork | Skilled professional services"}]},"twitter":{"card":"summary_large_image","title":"aWork | Skilled professional services | Allmorrow","description":"Find skilled artisans and professionals in Ghana for repairs, installations and custom work.","images":["https://www.allmorrow.com/social-b08/aWork.jpg"]}};
export default function Home() {
  return (
    <PwaHomeGate><main className="home-market">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({"@context":"https://schema.org","@graph":[{"@type":"WebPage","@id":"https://www.allmorrow.com/aWork#webpage","url":"https://www.allmorrow.com/aWork","name":"aWork | Skilled professional services | Allmorrow","description":"Find skilled artisans and professionals in Ghana for repairs, installations and custom work.","isPartOf":{"@id":"https://www.allmorrow.com/#website"},"publisher":{"@id":"https://www.allmorrow.com/#organization"},"mainEntity":{"@id":"https://www.allmorrow.com/aWork#product"},"breadcrumb":{"@id":"https://www.allmorrow.com/aWork#breadcrumb"}},{"@type":"WebApplication","@id":"https://www.allmorrow.com/aWork#product","name":"aWork","url":"https://www.allmorrow.com/aWork","description":"Find skilled artisans and professionals in Ghana for repairs, installations and custom work.","image":"https://www.allmorrow.com/social-b08/aWork.jpg","applicationCategory":"BusinessApplication","operatingSystem":"Web","publisher":{"@id":"https://www.allmorrow.com/#organization"}},{"@type":"BreadcrumbList","@id":"https://www.allmorrow.com/aWork#breadcrumb","itemListElement":[{"@type":"ListItem","position":1,"name":"Allmorrow","item":"https://www.allmorrow.com/"},{"@type":"ListItem","position":2,"name":"Our products","item":"https://www.allmorrow.com/products/"},{"@type":"ListItem","position":3,"name":"aWork","item":"https://www.allmorrow.com/aWork"}]}]})}} />
      <Header />
      <section className="hero hero-light" id="top">
        <div className="shell hero-grid hero-grid-visual">
          <div className="hero-copy">
            <h1>What needs to be done?</h1>
            <HomeFinder />

          </div>
          <div className="am-hero-film"><video src="/aWork/media/awork-security.mp4" poster="/aWork/media/awork-security-poster.webp" width={864} height={1362} controls playsInline preload="metadata" aria-label="aWork security and trust film" /></div>
        </div>
      </section>

      <section className="home-process" id="how-it-works" aria-labelledby="home-process-title">
        <div className="am-film-editorial">
          <div className="am-film-copy"><h2 id="home-process-title">How aWork works</h2><InstallApp simple /></div>
          <video src="/aWork/media/how-awork-works.mp4" poster="/aWork/media/how-awork-works-poster.webp" width={2144} height={966} controls playsInline preload="metadata" aria-label="How aWork works" />
        </div>
      </section>

      {/* AWORK_PWA_GPS_INTEGRATIONS_2026 */}
      <ServiceCarousel />



      <Professionals />

      <section className="home-workproof am-workproof-centered"
        aria-labelledby="home-workproof-title">
        <div className="shell am-workproof-stack">
          <h2 id="home-workproof-title">aWork WorkProof</h2>
          <img
            className="am-workproof-phone"
            src="/aWork/media/workproof-phone.webp"
            width={941}
            height={1672}
            loading="lazy"
            decoding="async"
            alt="Illustrative WorkProof profile with fictional professional statistics"
          />
          <Link
            href="/join/artisan"
            className="home-process-cta am-workproof-button"
          >
            Build your reputation
          </Link>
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

      <Footer />
    </main></PwaHomeGate>
  );
}
