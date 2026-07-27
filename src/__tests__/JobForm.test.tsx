import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { jobsApi } from '../api/jobsApi';
import uiReducer from '../features/jobs/uiSlice';
import { JobForm } from '../components/JobForm';

function renderWithStore() {
  const store = configureStore({
    reducer: { ui: uiReducer, [jobsApi.reducerPath]: jobsApi.reducer },
    middleware: (getDefault) => getDefault().concat(jobsApi.middleware),
  });
  render(
    <Provider store={store}>
      <JobForm />
    </Provider>,
  );
  return store;
}

describe('JobForm', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ jobId: 'job-123' }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows a validation error when submitting with no URLs', async () => {
    const user = userEvent.setup();
    renderWithStore();

    await user.click(screen.getByRole('button', { name: /start check/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/add at least one url/i);
  });

  it('submits the parsed URL list and selects the new job', async () => {
    const user = userEvent.setup();
    const store = renderWithStore();

    await user.type(
      screen.getByLabelText(/urls to check/i),
      'https://example.com\nhttps://foo.com',
    );
    await user.click(screen.getByRole('button', { name: /start check/i }));

    await waitFor(() => {
      expect(store.getState().ui.selectedJobId).toBe('job-123');
    });

    const call = (fetch as unknown as { mock: { calls: unknown[][] } }).mock.calls[0][0] as Request;
    expect(call.url).toContain('/api/jobs');
    expect(call.method).toBe('POST');
  });
});
