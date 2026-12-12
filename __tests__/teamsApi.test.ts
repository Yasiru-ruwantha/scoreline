import { RATE_LIMITED, searchTeams } from '../src/features/teams/api/teamsApi';
import { teamsErrorMessage } from '../src/features/teams/errorMessage';

// Unit tests for the API layer with fetch replaced by a fake.
const mockFetch = (status: number, body: unknown) => {
  globalThis.fetch = jest.fn(async () => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  })) as unknown as typeof fetch;
};

describe('searchTeams', () => {
  it('returns the teams from the response', async () => {
    mockFetch(200, { teams: [{ idTeam: '1', strTeam: 'Arsenal' }] });
    const teams = await searchTeams('arsenal');
    expect(teams).toHaveLength(1);
  });

  it('turns { teams: null } (no matches) into an empty array', async () => {
    mockFetch(200, { teams: null });
    expect(await searchTeams('zzzz')).toEqual([]);
  });

  it('encodes the search text in the URL', async () => {
    mockFetch(200, { teams: null });
    await searchTeams('man city');
    expect((globalThis.fetch as jest.Mock).mock.calls[0][0]).toContain('t=man%20city');
  });

  it('throws a RATE_LIMITED error on HTTP 429', async () => {
    mockFetch(429, {});
    await expect(searchTeams('x')).rejects.toThrow(RATE_LIMITED);
  });

  it('throws on other HTTP errors', async () => {
    mockFetch(500, {});
    await expect(searchTeams('x')).rejects.toThrow('status 500');
  });
});

describe('teamsErrorMessage', () => {
  it('explains rate limiting instead of blaming the connection', () => {
    expect(teamsErrorMessage(RATE_LIMITED, 'teams')).toMatch(/Too many requests/);
  });

  it('uses the connection message for other errors', () => {
    expect(teamsErrorMessage('boom', 'this team')).toMatch(/Could not load this team/);
  });
});
