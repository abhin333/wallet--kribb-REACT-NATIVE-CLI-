import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SignInScreen from './src/screen/auth/Signin';
import SignUpScreen from './src/screen/auth/Signup';
import Tabs from './src/screen/tabs/Tabs';
import PropertyDetailScreen from './src/screen/Property';
import PropertyMapScreen from './src/screen/PropertyMapScreen';
import ServiceDetailScreen from './src/screen/ServiceDetailScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="SignIn"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="PropertyDetails" component={PropertyDetailScreen} />
        <Stack.Screen name="PropertyMap" component={PropertyMapScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen
          name="ServiceDetail"
          component={ServiceDetailScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Main" component={Tabs} />
        <Stack.Screen name="SignIn" component={SignInScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
