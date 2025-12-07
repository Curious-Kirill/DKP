import { Provider } from 'mobx-react';
import React from 'react';
import { Text, View, PlatformColor, StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-gesture-handler';
import { createNavigationContainerRef, getStateFromPath, NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { MainNavigation } from './src/screens/main-navigation';
import stores from './store/store';

export const navigationRef = createNavigationContainerRef();

export default function App() {

  return (
    <Provider state={stores}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* <StatusBar hidden /> */}
        <NavigationContainer ref={navigationRef}>
          {/* <SafeAreaProvider> */}
            <MainNavigation />
          {/* </SafeAreaProvider> */}
        </NavigationContainer>
      </GestureHandlerRootView>
    </Provider>
  );
}
