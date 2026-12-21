import type { ResourceState } from '../hooks/useResource.js';

type Props = {
  state: ResourceState<unknown>;
  loadingMessage: string;
  emptyMessage: string;
  isEmpty: boolean;
};

export function ResourceStatus({ state, loadingMessage, emptyMessage, isEmpty }: Props) {
  if (state.status === 'loading') return <p role="status">{loadingMessage}</p>;
  if (state.status === 'error') return <p role="alert">Unable to load data: {state.message}</p>;
  if (isEmpty) return <p>{emptyMessage}</p>;
  return null;
}
