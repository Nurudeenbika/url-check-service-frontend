import { useGetJobsQuery } from '../api/jobsApi';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { jobSelected } from '../features/jobs/uiSlice';
import { isTerminalStatus } from '../types/job';
import { StatusBadge } from './StatusBadge';
import './JobList.css';

const LIST_POLL_INTERVAL_MS = 3000;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function JobList(): JSX.Element {
  const { data: jobs, isLoading, error } = useGetJobsQuery(undefined, {
    pollingInterval: LIST_POLL_INTERVAL_MS,
  });
  const selectedJobId = useAppSelector((state) => state.ui.selectedJobId);
  const dispatch = useAppDispatch();

  return (
    <div className="job-list">
      <div className="job-list__header">
        <h2 className="job-list__title">Jobs</h2>
        {jobs && jobs.length > 0 && <span className="job-list__count">{jobs.length}</span>}
      </div>

      {isLoading && <p className="job-list__empty">Loading jobs…</p>}
      {error && <p className="job-list__empty job-list__empty--error">Couldn't load jobs.</p>}
      {jobs && jobs.length === 0 && (
        <p className="job-list__empty">No jobs yet. Submit some URLs to get started.</p>
      )}

      <ul className="job-list__items">
        {jobs?.map((job) => {
          const isSelected = job.id === selectedJobId;
          const isLive = !isTerminalStatus(job.status);
          return (
            <li key={job.id}>
              <button
                type="button"
                className={`job-list__item${isSelected ? ' job-list__item--selected' : ''}`}
                onClick={() => dispatch(jobSelected(job.id))}
                aria-current={isSelected}
              >
                <div className="job-list__item-row">
                  <span className="job-list__id" title={job.id}>
                    {job.id.slice(0, 8)}
                  </span>
                  <StatusBadge status={job.status} />
                </div>
                <div className="job-list__item-row">
                  <span className="job-list__date">{formatDate(job.createdAt)}</span>
                  <span className="job-list__stats">
                    <span className="job-list__stat job-list__stat--success">
                      {job.stats.success}✓
                    </span>
                    <span className="job-list__stat job-list__stat--error">
                      {job.stats.error}✕
                    </span>
                    {isLive && (
                      <span className="job-list__stat">
                        {job.stats.pending + job.stats.inProgress} left
                      </span>
                    )}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
