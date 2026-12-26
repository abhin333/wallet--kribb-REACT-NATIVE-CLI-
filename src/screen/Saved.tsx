import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TextInput,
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
  status: 'booked' | 'started' | 'stopped';
  started_at: string | null;
  stopped_at: string | null;
  notes: string | null;
};

const ORDER = { started: 0, booked: 1, stopped: 2 };
const LABEL = {
  started: 'In progress',
  booked: 'Not started',
  stopped: 'Completed',
};
const BADGE = {
  started: 'bg-amber-100',
  booked: 'bg-gray-100',
  stopped: 'bg-green-100',
};
const time = (value: string) => new Date(value).toLocaleString();

// General aftercare tips by treatment name. Have your therapist check these.
const PRECAUTIONS: Record<string, string[]> = {
  'Aroma oil massage': [
    'Drink water',
    'Wait a few hours before showering',
    'Watch for skin irritation from the oil',
  ],
  'Hot stone therapy': [
    'Drink water',
    'Avoid very hot baths or sauna today',
    'Rest and avoid heavy exercise',
  ],
  'Glow facial': [
    'Avoid strong sun and use sunscreen',
    'No scrubs for two days',
    'Avoid touching your face',
  ],
  'Hair spa': [
    'Avoid heat styling for a day',
    'Do not wash your hair right away',
    'Cover your hair from dust and sun',
  ],
  'Manicure and pedicure': [
    'Let the polish dry fully',
    'Moisturise hands and feet',
    'Wear gloves for washing work',
  ],
};

function duration(from: string, to: string | number) {
  const mins = Math.max(
    0,
    Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000),
  );
  return mins < 60
    ? `${mins} min`
    : `${Math.floor(mins / 60)} hr ${mins % 60} min`;
}

function NoteBox({ booking }: { booking: Booking }) {
  const [saved, setSaved] = useState(booking.notes ?? '');
  const [text, setText] = useState(saved);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const res = await supabase
      .from('bookings')
      .update({ notes: text })
      .eq('id', booking.id)
      .select();
    setSaving(false);
    if (res.error || !res.data?.length) {
      Alert.alert(
        'Note not saved',
        res.error?.message ?? 'No booking was changed.',
      );
    } else {
      setSaved(text);
    }
  };

  return (
    <View className="mt-3">
      <Text className="text-sm font-bold text-[#17312C]">My note</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder="Write a note"
        placeholderTextColor="#8AA09A"
        className="mt-1 min-h-[64px] rounded-2xl bg-[#F1F6F4] p-3 text-sm text-[#17312C]"
        style={{ textAlignVertical: 'top' }}
      />
      {text !== saved && (
        <TouchableOpacity
          onPress={save}
          disabled={saving}
          className="mt-2 self-end rounded-full bg-[#1F4D45] px-5 py-2"
        >
          <Text className="text-sm font-bold text-white">
            {saving ? 'Saving...' : 'Save note'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function SavedScreen() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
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
      if (!res.error)
        setBookings(
          ((res.data as Booking[]) ?? []).sort(
            (a, b) => ORDER[a.status] - ORDER[b.status],
          ),
        );
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const changeStatus = async (
    booking: Booking,
    status: 'started' | 'stopped',
  ) => {
    const now = new Date().toISOString();
    const res = await supabase
      .from('bookings')
      .update(
        status === 'started'
          ? { status, started_at: now }
          : { status, stopped_at: now },
      )
      .eq('id', booking.id)
      .select();
    if (res.error || !res.data?.length) {
      Alert.alert(
        'Could not update',
        res.error?.message ?? 'No booking was changed.',
      );
    }
    load();
  };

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
          extraData={now}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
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
            <View className="mb-3 rounded-3xl bg-white p-3">
              <View className="flex-row">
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
                  <View
                    className={`mt-2 self-start rounded-full px-3 py-1 ${
                      BADGE[item.status]
                    }`}
                  >
                    <Text className="text-xs font-semibold text-[#17312C]">
                      {LABEL[item.status]}
                    </Text>
                  </View>
                  {item.started_at && (
                    <Text className="mt-1 text-xs text-[#5B736D]">
                      Started: {time(item.started_at)}
                    </Text>
                  )}
                  {item.stopped_at && (
                    <Text className="mt-1 text-xs text-[#5B736D]">
                      Stopped: {time(item.stopped_at)}
                    </Text>
                  )}
                  {item.status === 'booked' && (
                    <View className="mt-3 flex-row items-center">
                      <TouchableOpacity
                        onPress={() => changeStatus(item, 'started')}
                        className="rounded-full bg-[#1F4D45] px-5 py-2"
                      >
                        <Text className="text-sm font-bold text-white">
                          Start
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => cancel(item)}
                        className="ml-4"
                      >
                        <Text className="text-sm font-semibold text-red-600">
                          Cancel
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {item.status === 'started' && (
                    <TouchableOpacity
                      onPress={() => changeStatus(item, 'stopped')}
                      className="mt-3 self-start rounded-full bg-red-600 px-5 py-2"
                    >
                      <Text className="text-sm font-bold text-white">Stop</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
              {item.started_at && (
                <Text className="mt-3 text-sm font-semibold text-[#1F4D45]">
                  {item.stopped_at ? 'Time taken' : 'Time so far'}:{' '}
                  {duration(
                    item.started_at,
                    item.stopped_at ??
                      Math.max(now, Date.parse(item.started_at)),
                  )}
                </Text>
              )}
              {item.status === 'stopped' && PRECAUTIONS[item.name] && (
                <View className="mt-3 rounded-2xl bg-amber-50 p-3">
                  <Text className="text-sm font-bold text-[#17312C]">
                    After your treatment
                  </Text>
                  {PRECAUTIONS[item.name].map(tip => (
                    <Text key={tip} className="mt-1 text-sm text-[#5B736D]">
                      • {tip}
                    </Text>
                  ))}
                </View>
              )}
              <NoteBox booking={item} />
            </View>
          )}
          ListEmptyComponent={
            <View className="items-center py-12">
              <Text className="text-base font-bold text-[#17312C]">
                {userId ? 'No bookings yet' : 'Sign in to see your bookings'}
              </Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate(userId ? 'HomeTab' : 'Login')
                }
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
