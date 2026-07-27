import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  ApiErrorBody,
  CreateJobRequest,
  CreateJobResponse,
  JobDetail,
  JobSummary,
} from '../types/job';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export interface NormalizedApiError {
  status: number;
  message: string;
}

/** Turns the backend's error shape (or a network failure) into a single readable message. */
function toNormalizedError(rawStatus: unknown, data: unknown): NormalizedApiError {
  const status = typeof rawStatus === 'number' ? rawStatus : 0;
  const body = data as Partial<ApiErrorBody> | undefined;
  const message = Array.isArray(body?.message)
    ? body!.message.join(', ')
    : body?.message ?? 'Something went wrong. Please try again.';
  return { status, message };
}

export const jobsApi = createApi({
  reducerPath: 'jobsApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE_URL }),
  tagTypes: ['Job', 'JobList'],
  endpoints: (builder) => ({
    createJob: builder.mutation<CreateJobResponse, CreateJobRequest>({
      query: (body) => ({
        url: '/api/jobs',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['JobList'],
    }),

    getJobs: builder.query<JobSummary[], void>({
      query: () => '/api/jobs',
      providesTags: (result) =>
        result
          ? [...result.map((job) => ({ type: 'Job' as const, id: job.id })), 'JobList']
          : ['JobList'],
    }),

    getJobDetail: builder.query<JobDetail, string>({
      query: (id) => `/api/jobs/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Job', id }],
    }),

    cancelJob: builder.mutation<JobDetail, string>({
      query: (id) => ({
        url: `/api/jobs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'Job', id }, 'JobList'],
    }),
  }),
});

export const {
  useCreateJobMutation,
  useGetJobsQuery,
  useGetJobDetailQuery,
  useCancelJobMutation,
} = jobsApi;

export { toNormalizedError };
