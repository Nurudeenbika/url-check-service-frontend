import { useGetJobDetailQuery, useCancelJobMutation, toNormalizedError } from '../api/jobsApi';
import { useAppSelector } from '../app/hooks';
import { isTerminalStatus } from '../types/job';
import { StatusBadge } from './StatusBadge';
import './JobDetail.css';

const DETAIL_POLL_INTERVAL_MS = 2000;

function formatTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatDuration(ms: number | null): string {
  if (ms === null) return '—';
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
}

export function JobDetail(): JSX.Element {
  const selectedJobId = useAppSelector((state) => state.ui.selectedJobId);

  // Passing `selectedJobId ?? skipToken` would also work; `skip` keeps this explicit.
  // Because the query argument is the jobId itself, switching to a different job
  // automatically tears down the previous polling subscription and starts a fresh one -
  // there is never more than one active poll for the detail view at a time.
  const { data: job, error, isFetching } = useGetJobDetailQuery(selectedJobId ?? '', {
    skip: !selectedJobId,
    pollingInterval: DETAIL_POLL_INTERVAL_MS,
  });

  const [cancelJob, { isLoading: isCancelling }] = useCancelJobMutation();

  if (!selectedJobId) {
    return (
      <div className="job-detail job-detail--empty">
        <p>Select a job from the list to see its details.</p>
      </div>
    );
  }

  if (error) {
    const apiErr = error as { status?: unknown; data?: unknown };
    const normalized = toNormalizedError(apiErr.status, apiErr.data);
    return (
      <div className="job-detail job-detail--empty">
        <p className="job-detail__error">{normalized.message}</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="job-detail job-detail--empty">
        <p>Loading job…</p>
      </div>
    );
  }

  const isLive = !isTerminalStatus(job.status);

  async function handleCancel(): Promise<void> {
    try {
      await cancelJob(job!.id).unwrap();
    } catch {
      // Errors surface via the query's own error state on the next poll/refetch.
    }
  }

  return (
    <div className="job-detail">
      <header className="job-detail__header">
        <div>
          <h2 className="job-detail__title">
            Job <span className="job-detail__id">{job.id}</span>
          </h2>
          <p className="job-detail__meta">Created {new Date(job.createdAt).toLocaleString()}</p>
        </div>
        <div className="job-detail__header-right">
          <StatusBadge status={job.status} />
          {isLive && (
            <button
              type="button"
              className="job-detail__cancel"
              onClick={handleCancel}
              disabled={isCancelling}
            >
              {isCancelling ? 'Cancelling…' : 'Cancel job'}
            </button>
          )}
        </div>
      </header>

      <div className="job-detail__stats">
        <StatChip label="Total" value={job.stats.total} />
        <StatChip label="Success" value={job.stats.success} tone="success" />
        <StatChip label="Error" value={job.stats.error} tone="error" />
        <StatChip label="Pending" value={job.stats.pending} />
        <StatChip label="Running" value={job.stats.inProgress} tone="active" />
        <StatChip label="Cancelled" value={job.stats.cancelled} tone="muted" />
      </div>

      <div className="job-detail__table-wrap">
        <table className="job-detail__table">
          <thead>
            <tr>
              <th>URL</th>
              <th>Status</th>
              <th>HTTP</th>
              <th>Started</th>
              <th>Finished</th>
              <th>Duration</th>
              <th>Error</th>
            </tr>
          </thead>
          <tbody>
            {job.results.map((result) => (
              <tr key={result.url}>
                <td className="job-detail__url" title={result.url}>
                  {result.url}
                </td>
                <td>
                  <StatusBadge status={result.status} />
                </td>
                <td className="job-detail__mono">{result.httpStatusCode ?? '—'}</td>
                <td className="job-detail__mono">{formatTime(result.startedAt)}</td>
                <td className="job-detail__mono">{formatTime(result.finishedAt)}</td>
                <td className="job-detail__mono">{formatDuration(result.durationMs)}</td>
                <td className="job-detail__error-cell" title={result.errorMessage ?? undefined}>
                  {result.errorMessage ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isFetching && isLive && <p className="job-detail__polling-note">Watching for updates…</p>}
    </div>
  );
}

function StatChip({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: 'success' | 'error' | 'active' | 'muted';
}): JSX.Element {
  return (
    <div className={`stat-chip${tone ? ` stat-chip--${tone}` : ''}`}>
      <span className="stat-chip__value">{value}</span>
      <span className="stat-chip__label">{label}</span>
    </div>
  );
}
