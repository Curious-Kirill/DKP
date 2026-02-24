import { Provider } from 'mobx-react';
import React from 'react';
import { Text, View, PlatformColor, StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-gesture-handler';
import { createNavigationContainerRef, getStateFromPath, NavigationContainer, useNavigationContainerRef, DefaultTheme } from '@react-navigation/native';
import { MainNavigation } from './src/screens/main-navigation';
import stores from './store/store';

export const navigationRef = createNavigationContainerRef();

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#131218',
  },
};

export default function App() {

  return (
    <Provider state={stores}>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#131218' }}>
        <NavigationContainer ref={navigationRef} theme={navigationTheme}>
          <SafeAreaProvider style={{ backgroundColor: '#131218' }}>
            <MainNavigation />
          </SafeAreaProvider>
        </NavigationContainer>
      </GestureHandlerRootView>
    </Provider>
  );
}
