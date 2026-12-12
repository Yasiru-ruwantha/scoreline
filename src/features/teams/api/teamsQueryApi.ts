import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { Team } from '../types';
import { getDefaultTeams, getTeamById, searchTeams } from './teamsApi';

// RTK Query wrapper around the plain fetch functions in teamsApi.ts.
// It adds caching, loading/error flags, refetch and "latest request wins"
// (so an old, slow search response can never overwrite a newer one).
// fakeBaseQuery is used because each endpoint supplies its own queryFn.

type Result<T> = { data: T } | { error: string };

// Turns a promise into RTK Query's { data } or { error } shape.
async function run<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { data: await fn() };
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Unknown error' };
  }
}

export const teamsQueryApi = createApi({
  reducerPath: 'teamsApi',
  // Keep results for 5 minutes (default is 1) so going back and forth
  // does not spend the free key's small request allowance.
  keepUnusedDataFor: 300,
  baseQuery: fakeBaseQuery<string>(),
  endpoints: build => ({
    getDefaultTeams: build.query<Team[], void>({
      queryFn: () => run(getDefaultTeams),
    }),
    searchTeams: build.query<Team[], string>({
      queryFn: query => run(() => searchTeams(query)),
    }),
    getTeam: build.query<Team | null, string>({
      queryFn: id => run(() => getTeamById(id)),
    }),
  }),
});

export const {
  useGetDefaultTeamsQuery,
  useSearchTeamsQuery,
  useGetTeamQuery,
} = teamsQueryApi;
