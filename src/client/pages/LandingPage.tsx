// The public front door: what OrchestrAI is, how it works, what you get, and the way into the planner.
import type { PagePath } from '../../shared/routes';
import { CtaBand } from '../components/landing/CtaBand';
import { Hero } from '../components/landing/Hero';
import { PublicFooter } from '../components/landing/PublicFooter';
import { PublicHeader } from '../components/landing/PublicHeader';
import { Deliverables } from '../components/info/Deliverables';
import { Faq } from '../components/info/Faq';
import { WhyTeam } from '../components/info/WhyTeam';
import { Workflow } from '../components/info/Workflow';

interface Props {
  readonly onNavigate: (to: PagePath) => void;
  readonly headingRef: React.Ref<HTMLHeadingElement>;
}

export function LandingPage({ onNavigate, headingRef }: Props): React.JSX.Element {
  return (
    <div className="pub">
      <a className="skip" href="#main">
        Skip to the page
      </a>
      <PublicHeader onNavigate={onNavigate} />
      <main id="main" className="pub__wrap pub__main">
        <Hero onNavigate={onNavigate} headingRef={headingRef} />
        <Workflow />
        <Deliverables />
        <WhyTeam />
        <Faq />
        <CtaBand onNavigate={onNavigate} />
      </main>
      <PublicFooter onNavigate={onNavigate} />
    </div>
  );
}
