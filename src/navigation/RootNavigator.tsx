import React from 'react';
import { ActivityIndicator, Pressable, StatusBar, StyleSheet, View } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Feather from '@react-native-vector-icons/feather';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import LoginScreen from '../features/auth/screens/LoginScreen';
import RegisterScreen from '../features/auth/screens/RegisterScreen';
import { logout } from '../features/auth/authSlice';
import FavouritesScreen from '../features/favourites/FavouritesScreen';
import TeamDetailScreen from '../features/teams/screens/TeamDetailScreen';
import TeamListScreen from '../features/teams/screens/TeamListScreen';
import { MIN_TOUCH } from '../theme';
import type { Colors } from '../theme';
import { toggleTheme } from '../theme/themeSlice';
import { useTheme, useThemedStyles } from '../theme/useTheme';
import { AuthStackParamList, MainTabParamList, RootStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

// Icon renderers live outside MainTabs so React does not treat them as new
// components on every render.
const homeIcon = ({ color, size }: { color: string; size: number }) => (
  <Feather name="home" size={size} color={color} />
);
const heartIcon = ({ color, size }: { color: string; size: number }) => (
  <Feather name="heart" size={size} color={color} />
);

// Right side of the Home header: theme toggle and logout.
function HeaderActions() {
  const dispatch = useAppDispatch();
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.headerActions}>
      <Pressable
        onPress={() => dispatch(toggleTheme())}
        style={styles.headerButton}
        accessibilityRole="button"
        accessibilityLabel={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
        <Feather name={isDark ? 'sun' : 'moon'} size={22} color={colors.textPrimary} />
      </Pressable>
      <Pressable
        onPress={() => dispatch(logout())}
        style={styles.headerButton}
        accessibilityRole="button"
        accessibilityLabel="Log out">
        <Feather name="log-out" size={22} color={colors.textPrimary} />
      </Pressable>
    </View>
  );
}

// Bottom tabs: Home and Favourites. The Home header shows the user's name
// theme toggle and logout.
function MainTabs() {
  const user = useAppSelector(state => state.auth.user);
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { minHeight: MIN_TOUCH + 8 },
      }}>
      <Tab.Screen
        name="Home"
        component={TeamListScreen}
        options={{
          title: user ? `Hi, ${user.firstName}` : 'Scoreline',
          tabBarLabel: 'Home',
          tabBarIcon: homeIcon,
          headerRight: HeaderActions,
        }}
      />
      <Tab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{
          tabBarIcon: heartIcon,
        }}
      />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const status = useAppSelector(state => state.auth.status);
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(makeStyles);

  // Gives React Navigation's headers, tab bar and backgrounds our colours.
  const base = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />
      {status === 'loading' ? (
        // Checking the Keychain for a saved session.
        <View style={styles.splash}>
          <ActivityIndicator size="large" />
        </View>
      ) : status === 'signedIn' ? (
        <RootStack.Navigator>
          <RootStack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
          <RootStack.Screen name="TeamDetail" component={TeamDetailScreen} options={{ title: 'Team' }} />
        </RootStack.Navigator>
      ) : (
        <AuthStack.Navigator>
          <AuthStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <AuthStack.Screen name="Register" component={RegisterScreen} options={{ title: 'Register' }} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

const makeStyles = (colors: Colors) =>
  StyleSheet.create({
    splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
    headerActions: { flexDirection: 'row' },
    headerButton: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  });

export default RootNavigator;
