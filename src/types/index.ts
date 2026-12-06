// The shape of one team as we use it in the app.
// TheSportsDB returns many more fields; we only keep the ones we need.
export type Team = {
  idTeam: string;
  strTeam: string; // team name, e.g. "Arsenal"
  strSport: string; // e.g. "Soccer" (used later for filter chips)
  strLeague: string; // e.g. "English Premier League"
  strCountry: string;
  strStadium: string | null;
  strBadge: string | null; // image URL of the team logo
  strDescriptionEN: string | null;
};

// What the searchteams.php endpoint returns.
// When nothing matches, "teams" is null (not an empty array).
export type SearchTeamsResponse = {
  teams: Team[] | null;
};
