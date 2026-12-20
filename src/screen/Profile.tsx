import { CommonActions, useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { supabase } from '../lib/supabase';

interface MenuRowProps {
  leftIcon: string;
  label: string;
  onPress?: () => void;
}

function MenuRow({ leftIcon, label, onPress }: MenuRowProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="flex-row items-center justify-between rounded-2xl bg-gray-50 px-6 py-4"
    >
      <View className="flex-row items-center gap-4">
        <Ionicons name={leftIcon} color="#6B7280" size={22} />
        <Text className="text-base font-medium text-gray-700">{label}</Text>
      </View>
      <Ionicons name="chevron-forward" color="#9CA3AF" size={20} />
    </TouchableOpacity>
  );
}

export default function Profile() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('User');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      const user = data.user;
      const meta = user?.user_metadata ?? {};
      const userEmail = user?.email ?? '';

      setEmail(userEmail);
      setName(meta.full_name || meta.name || userEmail.split('@')[0] || 'User');
      setAvatarUrl(meta.avatar_url || meta.picture || null);
    });

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Error', error.message);
      return;
    }
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'SignIn' }],
      }),
    );
  };

  return (
    <SafeAreaView className="flex-1 justify-between bg-white px-5 pb-6">
      <View>
        {/* User Header */}
        <View className="mt-6 items-center">
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              className="mb-4 h-24 w-24 rounded-full"
            />
          ) : (
            <View className="mb-4 h-24 w-24 items-center justify-center rounded-full bg-gray-100">
              <Ionicons name="person-outline" size={40} color="#6B7280" />
            </View>
          )}
          <Text className="text-xl font-bold text-gray-900">{name}</Text>
          {email ? (
            <Text className="mt-1 text-sm text-gray-500">{email}</Text>
          ) : null}
        </View>

        {/* Menu Rows */}
        <View className="mt-10 gap-3">
          <MenuRow
            leftIcon="heart-outline"
            label="Saved Properties"
            onPress={() => navigation.navigate('Saved')}
          />
          <MenuRow leftIcon="notifications-outline" label="Notifications" />
          <MenuRow leftIcon="settings-outline" label="Settings" />
          <MenuRow leftIcon="help-circle-outline" label="Help & Support" />
        </View>
      </View>

      {/* Logout Button */}
      <View className="items-center pt-4">
        <TouchableOpacity
          onPress={handleLogout}
          activeOpacity={0.8}
          className="h-11 items-center justify-center rounded-full bg-pink-100 px-8"
        >
          <Text className="font-semibold text-gray-700">Logout</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
