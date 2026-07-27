import { useState } from 'react';
import type { FormEvent } from 'react';
import { useCreateJobMutation, toNormalizedError } from '../api/jobsApi';
import { useAppDispatch } from '../app/hooks';
import { jobSelected } from '../features/jobs/uiSlice';
import './JobForm.css';

function parseUrls(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function JobForm(): JSX.Element {
  const [raw, setRaw] = useState('');
  const [createJob, { isLoading }] = useCreateJobMutation();
  const [formError, setFormError] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const urls = parseUrls(raw);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    if (urls.length === 0) {
      setFormError('Add at least one URL, one per line.');
      return;
    }

    try {
      const response = await createJob({ urls }).unwrap();
      dispatch(jobSelected(response.jobId));
      setRaw('');
    } catch (err) {
      const apiErr = err as { status?: unknown; data?: unknown };
      const normalized = toNormalizedError(apiErr.status, apiErr.data);
      setFormError(normalized.message);
    }
  }

  return (
    <form className="job-form" onSubmit={handleSubmit}>
      <label htmlFor="job-form-urls" className="job-form__label">
        URLs to check
        <span className="job-form__hint">one per line</span>
      </label>
      <textarea
        id="job-form-urls"
        className="job-form__textarea"
        placeholder={'https://example.com\nhttps://another-example.com'}
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={8}
        spellCheck={false}
      />
      <div className="job-form__footer">
        <span className="job-form__count">
          {urls.length} URL{urls.length === 1 ? '' : 's'}
        </span>
        <button type="submit" className="job-form__submit" disabled={isLoading}>
          {isLoading ? 'Starting…' : 'Start check'}
        </button>
      </div>
      {formError && (
        <p className="job-form__error" role="alert">
          {formError}
        </p>
      )}
    </form>
  );
}
