import { NavigatorScreenParams } from '@react-navigation/native';

// Shown when the user is signed out.
export type AuthStackParamList = {
  Login: { registered?: boolean } | undefined;
  Register: undefined;
};

// The bottom tabs.
export type MainTabParamList = {
  Home: undefined;
  Favourites: undefined;
};

// Shown when signed in. Details receives only an ID (not the whole team)
// and loads its own data.
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList>;
  TeamDetail: { teamId: string };
};
