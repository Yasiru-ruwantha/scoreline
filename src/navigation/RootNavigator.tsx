import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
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
import { MIN_TOUCH, colors } from '../theme';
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

function LogoutButton() {
  const dispatch = useAppDispatch();
  return (
    <Pressable
      onPress={() => dispatch(logout())}
      style={styles.logout}
      accessibilityRole="button"
      accessibilityLabel="Log out">
      <Feather name="log-out" size={22} color={colors.textPrimary} />
    </Pressable>
  );
}

// Bottom tabs: Home and Favourites. The Home header shows the user's name
// and a logout button.
function MainTabs() {
  const user = useAppSelector(state => state.auth.user);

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
          headerRight: LogoutButton,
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

  return (
    <NavigationContainer>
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

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  logout: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
});

export default RootNavigator;
