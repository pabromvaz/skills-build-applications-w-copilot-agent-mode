import { getJson } from '../api/client.js';
import { useResource } from '../hooks/useResource.js';
import { ResourceStatus } from './ResourceStatus.js';

type Team = {
  _id?: string;
  name: string;
  mascot?: string;
  members: string[];
};

type TeamResponse = { teams: Team[] };

const loadTeams = () => getJson<TeamResponse>('/api/teams');

export default function Teams() {
  const state = useResource(loadTeams);
  const teams = state.status === 'success' ? state.data.teams : [];

  return (
    <section>
      <h2>Teams</h2>
      <p>Manage teams and members.</p>
      <ResourceStatus
        state={state}
        loadingMessage="Loading teams..."
        emptyMessage="No teams yet."
        isEmpty={teams.length === 0}
      />
      {state.status === 'success' && teams.length > 0 && (
        <ul className="list-group">
          {teams.map((team, index) => (
            <li className="list-group-item" key={team._id ?? `${team.name}-${index}`}>
              <strong>{team.name}</strong>
              {team.mascot ? ` — ${team.mascot}` : ''}
              <span> ({team.members.length} members)</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
