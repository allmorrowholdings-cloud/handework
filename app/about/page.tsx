import { MarketingPage } from "../components/marketing-page";
export default function About() {
  return <MarketingPage
    eyebrow="About aWork"
    title="Get it done with skilled hands."
    intro="Find the right professional for the job. From everyday repairs to specialist projects, describe what you need, agree on the scope and quote, and keep a record of the work."
    cta={{ label: "Build your professional profile", href: "/join/artisan" }}
    sections={[
      { title: "Finished training. Now what?", text: "Completing vocational school does not automatically bring customers, tools or a workshop. aWork helps you present your skills professionally, create a portfolio and connect with real opportunities. Explore short practical courses and training opportunities to develop your craft. Course access, location and fees depend on each provider.", link: { label: "Explore training opportunities", href: "/training" } },
      { title: "A profession, not a lesser option", text: "Practical work is often judged by whether someone has a white-collar job, not by the quality of what they do. Professional identity should follow demonstrated skill, reliability and completed work." },
      { title: "aWork WorkProof", text: "A qualification or apprenticeship should be the beginning, not the end of your career. Show what you can do with a professional portfolio, verified job history and WorkProof. Let your work speak before assumptions do." },
      { title: "Your work becomes your reputation", text: "With a portfolio, verified job records and WorkProof, professionals can show evidence of what they have done and build a history customers can review." },
      { title: "The difficult first step after vocational school", text: "Graduating is a milestone. Finding your first paying customers can be harder. aWork helps new professionals present themselves, establish credibility and connect with opportunities without promising instant jobs." },
      { title: "Keep learning without unnecessary barriers", text: "Explore short, practical training opportunities as your career grows. Availability, delivery format, location and cost depend on the training provider; useful options should be easier to discover." },
      { title: "Customers deserve clarity too", text: "Find professionals by their skills, review the work, discuss the scope, see the quote and keep messages, changes and approvals connected to the booking." },
      { title: "Built in Ghana, designed to grow", text: "We begin with the everyday realities of vocational work and household services in Ghana, while designing for skills and customers beyond borders." },
      { title: "Part of Allmorrow Holdings Ltd.", text: "aWork is an Allmorrow product. Building everything you need next." }
    ]}
  />;
}
