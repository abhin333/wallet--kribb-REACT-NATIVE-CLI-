import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';

type Booking = {
  id: number;
  name: string;
  price: number;
  mins: number;
  image_url: string;
  created_at: string;
};

export default function SavedScreen() {
  const navigation = useNavigation<any>();
  const [userId, setUserId] = useState<string | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const id = data.session?.user?.id ?? null;
    setUserId(id);
    if (!id) {
      setBookings([]);
      setError('');
    } else {
      const res = await supabase
        .from('bookings')
        .select('*')
        .eq('user_id', id)
        .order('created_at', { ascending: false });
      setError(res.error ? res.error.message : '');
      if (!res.error) setBookings((res.data as Booking[]) ?? []);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const cancel = (booking: Booking) =>
    Alert.alert('Cancel booking', `Cancel ${booking.name}?`, [
      { text: 'Keep' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: async () => {
          const res = await supabase
            .from('bookings')
            .delete()
            .eq('id', booking.id);
          if (res.error) Alert.alert('Could not cancel', res.error.message);
          else load();
        },
      },
    ]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#F1F6F4]">
      <Text className="px-5 pb-3 pt-4 text-2xl font-bold text-[#17312C]">
        My bookings
      </Text>
      {loading ? (
        <ActivityIndicator className="mt-10" color="#1F4D45" />
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load();
              }}
            />
          }
          ListHeaderComponent={
            error ? (
              <Text className="mb-3 text-red-600">
                Could not load bookings: {error}
              </Text>
            ) : null
          }
          renderItem={({ item }) => (
            <View className="mb-3 flex-row rounded-3xl bg-white p-3">
              <Image
                source={{ uri: item.image_url }}
                className="h-24 w-24 rounded-2xl bg-[#C9DAD5]"
              />
              <View className="ml-4 flex-1">
                <Text className="text-base font-bold text-[#17312C]">
                  {item.name}
                </Text>
                <Text className="mt-1 text-xs text-[#5B736D]">
                  {item.mins} min, ₹{item.price}
                </Text>
                <Text className="mt-1 text-xs text-[#5B736D]">
                  Booked on {new Date(item.created_at).toLocaleDateString()}
                </Text>
                <TouchableOpacity
                  onPress={() => cancel(item)}
                  className="mt-2 self-start"
                >
                  <Text className="text-sm font-semibold text-red-600">
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View className="items-center py-12">
              <Text className="text-base font-bold text-[#17312C]">
                {userId ? 'No bookings yet' : 'Sign in to see your bookings'}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate(userId ? 'Home' : 'Login')}
                className="mt-4 rounded-full bg-[#1F4D45] px-6 py-3"
              >
                <Text className="font-semibold text-white">
                  {userId ? 'Browse treatments' : 'Go to sign in'}
                </Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
