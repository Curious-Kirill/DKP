import React from 'react';
import { observer } from 'mobx-react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Onboarding } from './onboarding/onboarding';
import { MainScreen } from './main/main';
import { ProfileScreen } from './profile/profile';
import { ProfileEditScreen } from './profile/profileEdit';
import { AvatarSelectScreen } from './profile/avatarSelect';
// import { SubscriptionScreen } from './profile/subscription';
import { ConsentsScreen } from './profile/consents';
import { ContactsListScreen } from './contacts/contactsList';
import { ContactDetailScreen } from './contacts/contactDetail';
import { ContractDetailScreen } from './contract/contractDetail';
import { EditContractScreen } from './contract/editContract';
import { ScanDocumentScreen } from './create/scanDocument';
import { ContractPreviewScreen } from './create/contractPreview';
import { ContractSuccessScreen } from './create/contractSuccess';

const Stack = createNativeStackNavigator<any>();

export const MainNavigation = observer(() => {
  return (
    <Stack.Navigator
      initialRouteName="OnBoarding"
      screenOptions={{
        contentStyle: { backgroundColor: '#131218' },
        animation: 'fade',
      }}
    >
      <Stack.Screen
        name="OnBoarding"
        component={Onboarding}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Main"
        component={MainScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ProfileEdit"
        component={ProfileEditScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="AvatarSelect"
        component={AvatarSelectScreen}
        options={{ headerShown: false }}
      />

      {/* <Stack.Screen
        name="Subscription"
        component={SubscriptionScreen}
        options={{ headerShown: false }}
      /> */}

      <Stack.Screen
        name="Consents"
        component={ConsentsScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ContactsList"
        component={ContactsListScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ContactDetail"
        component={ContactDetailScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ContractDetail"
        component={ContractDetailScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="EditContract"
        component={EditContractScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="CreateContract"
        component={EditContractScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ScanDocument"
        component={ScanDocumentScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ContractPreview"
        component={ContractPreviewScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="ContractSuccess"
        component={ContractSuccessScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
});
