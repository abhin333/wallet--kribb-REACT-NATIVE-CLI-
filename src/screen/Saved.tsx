import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSupabase } from '../hook/useSupabase';
import RecommendedCard from './RecommendedCard';

type SavedProperty = {
  id: string;
  property_id: string;
  properties: Property;
};

export default function SavedScreen() {
  const supabase = useSupabase();
  const navigation = useNavigation<any>();

  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [saved, setSaved] = useState<SavedProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setUserId(session?.user?.id ?? null);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUserId(session?.user?.id ?? null);
      setAuthReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const fetchSaved = useCallback(
    async (isRefresh = false) => {
      if (!authReady) return;

      if (!userId) {
        setSaved([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const { data, error } = await supabase
          .from('saved_properties')
          .select('id, property_id, properties(*)')
          .eq('user_id', userId)
          .order('id', { ascending: false });

        if (error) throw error;
        setSaved((data as unknown as SavedProperty[]) ?? []);
      } catch {
        setSaved([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [authReady, supabase, userId],
  );

  useFocusEffect(
    useCallback(() => {
      fetchSaved(false);
    }, [fetchSaved]),
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={styles.safeArea}
      className="flex-1 bg-gray-50"
    >
      <View style={styles.header} className="px-5 pt-4 pb-3">
        {!loading && (
          <Text style={styles.subtitle} className="text-sm text-gray-400 mt-1">
            {saved.length} {saved.length === 1 ? 'property' : 'properties'}{' '}
            saved
          </Text>
        )}
      </View>

      {loading ? (
        <View
          style={styles.centered}
          className="flex-1 items-center justify-center"
        >
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={[
            styles.listContent,
            saved.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchSaved(true)}
              tintColor="#2563EB"
            />
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <RecommendedCard
                property={item.properties}
                onUnsave={() =>
                  setSaved(prev => prev.filter(s => s.id !== item.id))
                }
                showSave
              />
            </View>
          )}
          ListEmptyComponent={
            <View
              style={styles.emptyContainer}
              className="items-center justify-center py-24"
            >
              <View
                style={styles.iconCircle}
                className="w-20 h-20 bg-red-50 rounded-full items-center justify-center mb-4"
              >
                <Ionicons name="heart-outline" size={36} color="#EF4444" />
              </View>
              <Text
                style={styles.emptyTitle}
                className="text-gray-700 text-lg font-bold mb-1"
              >
                {userId ? 'No saved properties' : 'Sign in to view saved'}
              </Text>
              <Text
                style={styles.emptySubtitle}
                className="text-gray-400 text-sm text-center px-8"
              >
                {userId
                  ? 'Tap the heart icon on any property to save it here'
                  : 'Log in with your account to sync saved properties'}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate(userId ? 'Search' : 'Login')}
                style={styles.ctaButton}
                className="mt-6 bg-blue-600 px-6 py-3 rounded-2xl"
              >
                <Text
                  style={styles.ctaText}
                  className="text-white font-semibold"
                >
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  cardWrapper: {
    marginBottom: 14,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 96,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  ctaButton: {
    marginTop: 24,
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
  },
  ctaText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
