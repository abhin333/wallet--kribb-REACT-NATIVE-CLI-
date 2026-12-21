import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';

export default function SignUpScreen({ onSignUp }: SignUpScreenProps) {
  const navigation = useNavigation<any>();

  const onNavigateToSignIns = () => {
    navigation.replace('SignIn');
  };

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignUp = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) {
      Alert.alert('sdafsdfdhgfhgad');
      // Alert.alert('Error', error.message);
      return;
    }
    navigation.replace('SignIn');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          className="bg-white"
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 items-center justify-center px-6 py-12">
            <Image
              source={require('../../assets/images/kribb.png')}
              className="mb-8 h-16 w-32"
              resizeMode="contain"
            />

            <Text className="text-center text-2xl font-bold text-gray-900">
              Create Your Account
            </Text>

            <View className="mt-4 w-full flex-col gap-3">
              <TextInput
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-gray-900"
                placeholder="Abhin V"
                placeholderTextColor="#9CA3AF"
                value={name}
                onChangeText={setName}
              />

              <TextInput
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-base text-gray-900"
                placeholder="you@example.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
              />

              <TextInput
                className="w-full rounded-xl border border-gray-300 px-4 py-3 mt-1 text-base text-gray-900"
                placeholder="At least 8 characters"
                placeholderTextColor="#9CA3AF"
                secureTextEntry
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
              />

              {error ? (
                <Text className="pl-1 text-left text-sm text-red-500">
                  {error}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              className="mt-4 w-full rounded-xl bg-blue-500 p-4"
              activeOpacity={0.85}
              onPress={handleSignUp}
            >
              <Text className="text-center text-base font-bold text-white">
                Sign Up
              </Text>
            </TouchableOpacity>

            <View className="mt-4 flex-row justify-center">
              <Text className="text-center font-semibold text-gray-600">
                Already have an account?{' '}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onNavigateToSignIns}
              >
                <Text className="font-semibold text-blue-500">Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
