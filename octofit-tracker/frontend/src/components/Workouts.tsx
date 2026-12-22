import { getJson } from '../api/client.js';
import { useResource } from '../hooks/useResource.js';
import { ResourceStatus } from './ResourceStatus.js';

type WorkoutSuggestion = {
  _id?: string;
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

type WorkoutResponse = { suggestions: WorkoutSuggestion[] };

const email = 'mona@example.com';
const loadSuggestions = () => getJson<WorkoutResponse>(`/api/workouts/suggestions/${encodeURIComponent(email)}`);

export default function Workouts() {
  const state = useResource(loadSuggestions);
  const suggestions = state.status === 'success' ? state.data.suggestions : [];

  return (
    <section>
      <h2>Workout suggestions</h2>
      <p>Recommended workouts for {email}.</p>
      <ResourceStatus
        state={state}
        loadingMessage="Loading workout suggestions..."
        emptyMessage="No workout suggestions yet."
        isEmpty={suggestions.length === 0}
      />
      {state.status === 'success' && suggestions.length > 0 && (
        <ul className="list-group">
          {suggestions.map((workout, index) => (
            <li className="list-group-item" key={workout._id ?? `${workout.title}-${index}`}>
              <strong>{workout.title}</strong>
              {workout.focus ? ` — ${workout.focus}` : ''}
              {workout.minutes !== undefined ? `, ${workout.minutes} minutes` : ''}
              {workout.difficulty ? ` (${workout.difficulty})` : ''}
              {workout.reason && <p className="mb-0">{workout.reason}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
