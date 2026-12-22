import { getJson } from '../api/client.js';
import { useResource } from '../hooks/useResource.js';
import { ResourceStatus } from './ResourceStatus.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

const loadLeaderboard = () => getJson<LeaderboardResponse>('/api/leaderboard');

export default function Leaderboard() {
  const state = useResource(loadLeaderboard);
  const entries = state.status === 'success' ? state.data.leaderboard : [];

  return (
    <section>
      <h2>Leaderboard</h2>
      <p>Compare team point totals.</p>
      <ResourceStatus
        state={state}
        loadingMessage="Loading leaderboard..."
        emptyMessage="No rankings yet."
        isEmpty={entries.length === 0}
      />
      {state.status === 'success' && entries.length > 0 && (
        <ol className="list-group list-group-numbered">
          {entries.map((entry) => (
            <li className="list-group-item d-flex justify-content-between" key={entry.rank}>
              <span>{entry.teamName}</span>
              <strong>{entry.totalPoints}</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
