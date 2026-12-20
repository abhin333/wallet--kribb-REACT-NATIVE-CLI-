import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import type { Property } from '../types';
import RecommendedCard from './RecommendedCard';

type SavedProperty = {
  id: string;
  property_id: string;
  properties: Property;
};

export default function SavedScreen() {
  const navigation = useNavigation<any>();

  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [saved, setSaved] = useState<SavedProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const requestSeq = useRef(0);

  const syncSession = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error('SESSION_ERROR:', error.message);
    }
    const nextUserId = data.session?.user?.id ?? null;
    setUserId(nextUserId);
    setAuthReady(true);
    return nextUserId;
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) console.error('SESSION_ERROR:', error.message);
      const nextUserId = data.session?.user?.id ?? null;
      setUserId(nextUserId);
      setAuthReady(true);
      if (!nextUserId) {
        setSaved([]);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const nextUserId = session?.user?.id ?? null;
      setUserId(nextUserId);
      setAuthReady(true);
      if (!nextUserId) {
        setSaved([]);
        setLoading(false);
        setRefreshing(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  console.log('userrrrrrr', userId);

  const fetchSaved = useCallback(
    async (isRefresh = false, explicitUserId?: string | null) => {
      const resolvedUserId =
        explicitUserId !== undefined ? explicitUserId : userId;

      if (!authReady && explicitUserId === undefined) return;

      const seq = ++requestSeq.current;

      if (!resolvedUserId) {
        setSaved([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else if (saved.length === 0) {
        setLoading(true);
      }

      try {
        const { data, error } = await supabase
          .from('saved_properties')
          .select('id, property_id, properties(*)')
          .eq('user_id', resolvedUserId)
          .order('id', { ascending: false });

        if (seq !== requestSeq.current) return;

        if (error) {
          console.error('SAVE_FETCH_ERROR:', error.message);
          throw error;
        }

        const rows = ((data as unknown as SavedProperty[]) ?? []).filter(row =>
          Boolean(row.properties),
        );
        setSaved(rows);
      } catch {
        if (seq !== requestSeq.current) return;
        setSaved([]);
      } finally {
        if (seq === requestSeq.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [authReady, saved.length, userId],
  );

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      syncSession().then(latestUserId => {
        if (cancelled) return;
        fetchSaved(false, latestUserId);
      });
      return () => {
        cancelled = true;
      };
    }, [fetchSaved, syncSession]),
  );

  const openPropertyDetail = useCallback(
    (property: Property) => {
      navigation.navigate('PropertyDetail', {
        id: property.id,
        property,
      });
    },
    [navigation],
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="border-b border-gray-100 bg-white px-5 pt-4 pb-3">
        <Text className="text-2xl font-bold text-gray-900">Saved</Text>
        {!loading && (
          <Text className="mt-1 text-sm text-gray-500">
            {saved.length} {saved.length === 1 ? 'property' : 'properties'}{' '}
            saved
          </Text>
        )}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: 100,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchSaved(true)}
              tintColor="#2563EB"
              colors={['#2563EB']}
            />
          }
          renderItem={({ item }) => (
            <View className="mb-3.5">
              <RecommendedCard
                property={item.properties}
                onPress={() => openPropertyDetail(item.properties)}
                onUnsave={() =>
                  setSaved(prev => prev.filter(s => s.id !== item.id))
                }
                showSave
              />
            </View>
          )}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center px-6 py-12">
              <View className="mb-4 h-20 w-20 items-center justify-center rounded-full bg-red-50">
                <Ionicons name="heart-outline" size={36} color="#EF4444" />
              </View>
              <Text className="mb-1 text-lg font-bold text-gray-800">
                {userId ? 'No saved properties' : 'Sign in to view saved'}
              </Text>
              <Text className="text-center text-sm text-gray-500">
                {userId
                  ? 'Tap the heart icon on any property to save it here'
                  : 'Log in with your account to sync saved properties'}
              </Text>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => navigation.navigate(userId ? 'Search' : 'Login')}
                className="mt-6 rounded-2xl bg-blue-600 px-6 py-3.5"
              >
                <Text className="font-semibold text-white">
                  {userId ? 'Browse Properties' : 'Go to Sign In'}
                </Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
