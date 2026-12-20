import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import type { Property } from '../types';
import FeatureCard from './FeatureCard';
import RecommendedCard from './RecommendedCard';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const [firstName, setFirstName] = useState('');
  const [features, setFeatures] = useState<Property[]>([]);
  const [recommended, setRecommended] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);

  const openPropertyDetail = useCallback(
    (property: Property) => {
      // Match this route name to your Stack.Screen registration
      navigation.navigate('PropertyDetail', {
        id: property.id,
        property,
      });
    },
    [navigation],
  );

  const fetchProperty = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.getUser();
      console.log(
        'USER:',
        data.user?.email,
        data.user?.user_metadata,
        error?.message,
      );
      const fullName = data?.user?.user_metadata?.full_name ?? '';
      setFirstName(fullName);

      const { data: featuredData, error: featuredError } = await supabase
        .from('properties')
        .select('*')
        .eq('is_featured', true)
        .order('created_at', { ascending: false });

      const { data: recommendedData, error: recommendedError } = await supabase
        .from('properties')
        .select('*')
        .eq('is_featured', false)
        .order('created_at', { ascending: false });

      if (featuredError) {
        console.error(
          'Failed to load featured properties:',
          featuredError.message,
        );
      }
      if (recommendedError) {
        console.error(
          'Failed to load recommended properties:',
          recommendedError.message,
        );
      }

      setFeatures((featuredData as Property[]) ?? []);
      setRecommended((recommendedData as Property[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchProperty();
    }, [fetchProperty]),
  );

  const headerComponent = useMemo(
    () => (
      <View>
        <View style={styles.logoRow}>
          <Image
            source={require('../assets/images/kribb.png')}
            style={{ width: 90, height: 36 }}
            resizeMode="contain"
          />
        </View>

        <View style={styles.greetingBox}>
          <Text style={styles.greeting}>Good Morning 👋</Text>
          <Text style={styles.name}>{firstName}</Text>
        </View>

        <View style={styles.searchBar}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Search')}
            style={styles.searchButton}
          >
            <Ionicons name="search-outline" size={18} color="#9CA3AF" />
            <Text style={styles.searchText}>Search Properties, Cities...</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Features</Text>
        </View>

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="small" color="#2563EB" />
          </View>
        ) : (
          <FlatList
            data={features}
            keyExtractor={item => String(item.id)}
            renderItem={({ item }) => (
              <FeatureCard
                property={item}
                onPress={() => openPropertyDetail(item)}
              />
            )}
            showsHorizontalScrollIndicator={false}
            horizontal
            nestedScrollEnabled
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 6 }}
            ListEmptyComponent={
              <View style={{ paddingVertical: 20 }}>
                <Text style={styles.emptyText}>No Featured Properties</Text>
              </View>
            }
          />
        )}

        <Text style={styles.recommendedTitle}>Recommended</Text>

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="small" color="#2563EB" />
          </View>
        ) : null}
      </View>
    ),
    [features, loading, firstName, navigation, openPropertyDetail],
  );

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <FlatList
        data={loading ? [] : recommended}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={headerComponent}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <RecommendedCard
              property={item}
              onPress={() => openPropertyDetail(item)}
            />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View style={{ alignItems: 'center', paddingVertical: 20 }}>
              <Text style={styles.emptyText}>No Properties Found</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  logoRow: { marginTop: 20, flexDirection: 'row', justifyContent: 'center' },
  greetingBox: { marginTop: 20, alignItems: 'flex-end', paddingRight: 20 },
  greeting: { fontWeight: '500' },
  name: { padding: 12, fontSize: 18, fontWeight: '600' },
  searchBar: {
    marginHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    backgroundColor: '#6B7280',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchButton: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  searchText: {
    flex: 1,
    paddingLeft: 20,
    fontSize: 14,
    fontWeight: '700',
    color: '#F9FAFB',
  },
  sectionHeader: {
    marginTop: 20,
    marginBottom: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#111827' },
  recommendedTitle: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 12,
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  loader: {
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { fontSize: 14, color: '#6B7280' },
});
