import { getJson } from '../api/client.js';
import { useResource } from '../hooks/useResource.js';
import { ResourceStatus } from './ResourceStatus.js';

type Activity = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
};

type ActivityResponse = { activities: Activity[] };

const loadActivities = () => getJson<ActivityResponse>('/api/activities');

export default function Activities() {
  const state = useResource(loadActivities);
  const activities = state.status === 'success' ? state.data.activities : [];

  return (
    <section>
      <h2>Activities</h2>
      <p>Track student activity minutes and points.</p>
      <ResourceStatus
        state={state}
        loadingMessage="Loading activities..."
        emptyMessage="No activities yet."
        isEmpty={activities.length === 0}
      />
      {state.status === 'success' && activities.length > 0 && (
        <ul className="list-group">
          {activities.map((activity, index) => (
            <li className="list-group-item" key={activity._id ?? `${activity.type}-${index}`}>
              <strong>{activity.type}</strong> — {activity.minutes} minutes, {activity.points} points
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
