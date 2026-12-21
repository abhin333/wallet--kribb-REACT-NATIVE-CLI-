import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const navigation = useNavigation<any>();

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;

      if (data.session) {
        navigation.replace('Main');
        return;
      }
      setCheckingSession(false);
    };

    checkSession();

    return () => {
      active = false;
    };
  }, [navigation]);

  const handleSignin = async () => {
    if (isLoading) return;

    const trimmedEmail = email.trim();
    setEmailError(null);
    setFormError(null);

    if (!trimmedEmail) {
      setEmailError('Please enter your email address.');
      return;
    }

    if (!trimmedEmail.includes('@')) {
      setEmailError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setFormError('Please enter your password.');
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        const message =
          error.message || 'Unable to sign in. Check your details.';
        const lower = message.toLowerCase();

        if (
          lower.includes('account') ||
          lower.includes('user') ||
          lower.includes('email') ||
          lower.includes('identifier') ||
          lower.includes('invalid login') ||
          lower.includes('find')
        ) {
          setEmailError(message);
        } else {
          setFormError(message);
        }
        return;
      }

      navigation.replace('Main');
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <SafeAreaView
        edges={['top', 'bottom']}
        className="flex-1 items-center justify-center bg-white"
      >
        <ActivityIndicator color="#3B82F6" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-white">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          className="bg-white"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-1 items-center justify-center px-6 py-10">
            <Image
              source={require('../../assets/images/kribb.png')}
              className="mb-7 h-16 w-36"
              resizeMode="contain"
            />

            <Text className="text-center text-2xl font-bold text-gray-900">
              Log in to Your Account
            </Text>

            <View className="mt-6 w-full gap-3">
              <View>
                <TextInput
                  className={`w-full rounded-xl border bg-white px-4 py-3.5 text-base text-gray-900 ${
                    emailError ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter the email"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  returnKeyType="next"
                  value={email}
                  onChangeText={text => {
                    setEmail(text);
                    if (emailError) setEmailError(null);
                  }}
                />
                {emailError ? (
                  <Text className="mt-1 pl-1 text-left text-sm text-red-500">
                    {emailError}
                  </Text>
                ) : null}
              </View>

              <View>
                <TextInput
                  className={`w-full rounded-xl border bg-white px-4 py-3.5 text-base text-gray-900 ${
                    formError ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter the password"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                  autoComplete="password"
                  secureTextEntry
                  returnKeyType="done"
                  onSubmitEditing={handleSignin}
                  value={password}
                  onChangeText={text => {
                    setPassword(text);
                    if (formError) setFormError(null);
                  }}
                />
                {formError ? (
                  <Text className="mt-1 pl-1 text-left text-sm text-red-500">
                    {formError}
                  </Text>
                ) : null}
              </View>

              <View className="mt-1 flex-row items-center">
                <Text className="text-sm text-gray-600">Forgot password? </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
                  onPress={() => navigation.navigate('ForgotPassword')}
                >
                  <Text className="text-sm font-semibold text-blue-500">
                    Reset
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              className="mt-5 h-14 w-full items-center justify-center rounded-xl bg-blue-500"
              style={{ opacity: isLoading ? 0.7 : 1 }}
              disabled={isLoading}
              onPress={handleSignin}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text className="text-center text-base font-bold text-white">
                  Sign in
                </Text>
              )}
            </TouchableOpacity>

            <View className="mt-5 flex-row items-center justify-center">
              <Text className="text-center text-sm font-semibold text-gray-600">
                Don&apos;t have an account?{' '}
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
                onPress={() => navigation.navigate('SignUp')}
              >
                <Text className="text-sm font-semibold text-blue-500">
                  Sign up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
