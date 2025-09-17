import React from 'react';
import 'react-native-get-random-values'
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider } from './src/context/AuthContext';
import { darkThemeColors } from './src/theme/darkTheme';  // Import the provider

// Import your screens and navigators
import BottomTabs from './src/navigation/BottomTabs';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import { ThemeProvider } from 'styled-components';

const Stack = createNativeStackNavigator();

// This stack contains screens presented ON TOP of the main app
const AuthModalStack = () => (
  <Stack.Group screenOptions={{ presentation: 'modal' }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
  </Stack.Group>
);

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider theme={darkThemeColors }>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {/* Main app screens are always available */}
            <Stack.Screen name="MainApp" component={BottomTabs} />

            {/* Auth screens are presented as modals on top */}
            {AuthModalStack()}
          </Stack.Navigator>
        </NavigationContainer>
    </ThemeProvider>
    </AuthProvider>
  );
}