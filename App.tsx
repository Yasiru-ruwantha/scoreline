import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootStackParamList } from './src/navigation/types';
import TeamDetailScreen from './src/screens/TeamDetailScreen';
import TeamListScreen from './src/screens/TeamListScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      {/* NavigationContainer holds the navigation state for the whole app. */}
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="TeamList"
          screenOptions={{ contentStyle: { backgroundColor: '#f3f4f6' } }}>
          <Stack.Screen
            name="TeamList"
            component={TeamListScreen}
            options={{ title: 'Scoreline' }}
          />
          <Stack.Screen
            name="TeamDetail"
            component={TeamDetailScreen}
            options={({ route }) => ({ title: route.params.team.strTeam })}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
