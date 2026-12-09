// How the team works: the workflow, the three agents, and why checking beats drafting alone.
import { AgentSeats } from '../components/AgentSeats';
import { Routing } from '../components/info/Routing';
import { WhyTeam } from '../components/info/WhyTeam';
import { Workflow } from '../components/info/Workflow';

export function HowItWorksPage(): React.JSX.Element {
  return (
    <div className="stack">
      <AgentSeats speaking={null} />
      <Routing />
      <Workflow />
      <WhyTeam />
    </div>
  );
}
