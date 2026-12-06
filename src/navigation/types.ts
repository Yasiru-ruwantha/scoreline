import { Team } from '../types';

// Maps each screen name to the data it receives.
// `undefined` means the screen takes no params.
export type RootStackParamList = {
  TeamList: undefined;
  TeamDetail: { team: Team };
};
