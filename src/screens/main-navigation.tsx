import React, { useEffect } from 'react';
import { observer } from 'mobx-react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Onboarding } from './onboarding/onboarding';


const Stack = createNativeStackNavigator<any>();


export const MainNavigation = observer(() => {
  return (<>

    <Stack.Navigator
    initialRouteName={"OnBoarding"}
      >
    {/* userStore.userInfo?.email_verified_at ? 'Main'
      : 'SubscribeEmailConfirm' */}

      <Stack.Screen
        name="OnBoarding"
        component={Onboarding}
        options={{ headerShown: false }}
      />

  </Stack.Navigator>
  </>);
});
