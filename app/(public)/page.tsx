import { AudienceTabs, Hero, Partners, RankingPillars, RankingSteps, Services, SurveyBanner } from "@/features/home";

export default function HomePage() {
  return (
    <>
      <Hero />
      <AudienceTabs />
      <Services />
      <RankingPillars />
      <RankingSteps />
      <Partners />
      <SurveyBanner />
    </>
  );
}
