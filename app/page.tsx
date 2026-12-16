import CallToAction from "@/components/landing/CallToAction";
import Features from "@/components/landing/Features";
import Footer from "@/components/landing/Footer";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Nav from "@/components/landing/Nav";
import QuestionBank from "@/components/landing/QuestionBank";
import RoleMarquee from "@/components/landing/RoleMarquee";
import ScorecardSection from "@/components/landing/ScorecardSection";

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden">
      <Nav />
      <Hero />
      <RoleMarquee />
      <HowItWorks />
      <QuestionBank />
      <Features />
      <ScorecardSection />
      <CallToAction />
      <Footer />
    </main>
  );
}
