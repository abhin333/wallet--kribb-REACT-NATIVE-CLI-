import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';

type Row = {
  user_id: string;
  service_id: string;
  name: string;
  price: number;
  stopped_at: string;
};

// DUMMY cost to you per treatment (by service id). Put your real costs here.
const COST: Record<string, number> = {
  '1': 600,
  '2': 850,
  '3': 400,
  '4': 350,
  '5': 300,
};

type Mode = 'day' | 'month';

function summarise(rows: Row[], mode: Mode) {
  const groups = new Map<string, Row[]>();
  rows.forEach(row => {
    const label = new Date(row.stopped_at).toLocaleDateString(
      'en-IN',
      mode === 'day'
        ? { day: 'numeric', month: 'short', year: 'numeric' }
        : { month: 'long', year: 'numeric' },
    );
    groups.set(label, [...(groups.get(label) ?? []), row]);
  });

  return Array.from(groups, ([label, list]) => {
    const earned = list.reduce((sum, r) => sum + r.price, 0);
    const cost = list.reduce((sum, r) => sum + (COST[r.service_id] ?? 0), 0);
    const treatments: Record<string, number> = {};
    list.forEach(r => (treatments[r.name] = (treatments[r.name] ?? 0) + 1));
    return {
      label,
      clients: new Set(list.map(r => r.user_id)).size,
      sold: list.length,
      earned,
      profit: earned - cost,
      treatments: Object.entries(treatments),
    };
  });
}

function Stat({ title, value }: { title: string; value: string | number }) {
  return (
    <View className="w-1/2 py-2">
      <Text className="text-xs text-[#5B736D]">{title}</Text>
      <Text className="text-xl font-bold text-[#17312C]">{value}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const [mode, setMode] = useState<Mode>('day');
  const [rows, setRows] = useState<Row[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const id = data.session?.user?.id;
    const admin = id
      ? await supabase
          .from('admins')
          .select('user_id')
          .eq('user_id', id)
          .maybeSingle()
      : null;

    if (!admin?.data) {
      setRows([]);
      setMessage(
        admin?.error?.message ?? 'Only the spa admin can see the dashboard.',
      );
    } else {
      const res = await supabase
        .from('bookings')
        .select('user_id, service_id, name, price, stopped_at')
        .eq('status', 'stopped')
        .order('stopped_at', { ascending: false });
      setMessage(res.error?.message ?? '');
      setRows((res.data as Row[]) ?? []);
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#F1F6F4]">
      <Text className="px-5 pt-4 text-2xl font-bold text-[#17312C]">
        Dashboard
      </Text>
      <View className="flex-row px-5 py-3">
        {(['day', 'month'] as const).map(item => (
          <TouchableOpacity
            key={item}
            onPress={() => setMode(item)}
            className={`mr-2 rounded-full px-5 py-2 ${
              mode === item ? 'bg-[#1F4D45]' : 'bg-white'
            }`}
          >
            <Text
              className={
                mode === item
                  ? 'font-semibold text-white'
                  : 'font-semibold text-[#1F4D45]'
              }
            >
              {item === 'day' ? 'Day wise' : 'Month wise'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator className="mt-10" color="#1F4D45" />
      ) : (
        <FlatList
          data={summarise(rows, mode)}
          keyExtractor={item => item.label}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          onRefresh={load}
          refreshing={false}
          ListHeaderComponent={
            message ? (
              <Text className="mb-3 text-red-600">{message}</Text>
            ) : null
          }
          ListEmptyComponent={
            message ? null : (
              <Text className="text-[#5B736D]">
                No completed treatments yet.
              </Text>
            )
          }
          renderItem={({ item }) => (
            <View className="mb-3 rounded-3xl bg-white p-4">
              <Text className="text-base font-bold text-[#1F4D45]">
                {item.label}
              </Text>
              <View className="flex-row flex-wrap">
                <Stat title="Clients visited" value={item.clients} />
                <Stat title="Treatments sold" value={item.sold} />
                <Stat title="Earnings" value={`₹${item.earned}`} />
                <Stat title="Estimated profit" value={`₹${item.profit}`} />
              </View>
              {item.treatments.map(([name, count]) => (
                <Text key={name} className="mt-1 text-sm text-[#5B736D]">
                  {name}: {count}
                </Text>
              ))}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
