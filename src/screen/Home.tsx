import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import FeatureCard from './FeatureCard';
import RecommendedCard from './RecommendedCard';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const [firstName, setFirstName] = useState('');
  const [features, setFeatures] = useState<Property[]>([]);
  const [recommended, setRecommended] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const requestSeq = useRef(0);

  const openPropertyDetail = useCallback(
    (property: Property) => {
      navigation.navigate('PropertyDetail', {
        id: property.id,
        property,
      });
    },
    [navigation],
  );

  const fetchProperty = useCallback(async (isRefresh = false) => {
    const seq = ++requestSeq.current;

    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const { data: userData, error: authError } =
        await supabase.auth.getUser();
      if (authError) {
        console.error('Auth error:', authError.message);
      }

      const meta = userData?.user?.user_metadata ?? {};
      const emailPrefix = userData?.user?.email?.split('@')[0] ?? '';
      const displayName = meta.full_name || meta.name || emailPrefix || 'User';

      const [featuredRes, recommendedRes] = await Promise.all([
        supabase
          .from('properties')
          .select('*')
          .eq('is_featured', true)
          .order('created_at', { ascending: false }),
        supabase
          .from('properties')
          .select('*')
          .eq('is_featured', false)
          .order('created_at', { ascending: false }),
      ]);

      if (seq !== requestSeq.current) return;

      if (featuredRes.error) {
        console.error(
          'Failed to load featured properties:',
          featuredRes.error.message,
        );
      }
      if (recommendedRes.error) {
        console.error(
          'Failed to load recommended properties:',
          recommendedRes.error.message,
        );
      }

      setFirstName(displayName);
      setFeatures((featuredRes.data as Property[]) ?? []);
      setRecommended((recommendedRes.data as Property[]) ?? []);
    } finally {
      if (seq === requestSeq.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchProperty(false);
    }, [fetchProperty]),
  );

  const headerComponent = useMemo(
    () => (
      <View>
        {/* Brand Logo */}
        <View className="mt-5 flex-row justify-center">
          <Image
            source={require('../assets/images/kribb.png')}
            className="h-9 w-[90px]"
            resizeMode="contain"
          />
        </View>

        {/* Greeting */}
        <View className="mt-5 items-end pr-5">
          <Text className="text-sm font-medium text-gray-500">
            Good Morning 👋
          </Text>
          <Text className="mt-0.5 text-lg font-bold text-gray-900">
            {firstName}
          </Text>
        </View>

        {/* Search Bar */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Search')}
          className="mx-5 mt-3 flex-row items-center rounded-full bg-gray-100 px-5 py-3.5"
        >
          <Ionicons name="search-outline" size={18} color="#6B7280" />
          <Text className="ml-3 flex-1 text-sm font-medium text-gray-500">
            Search Properties, Cities...
          </Text>
        </TouchableOpacity>

        {/* Featured Section */}
        <View className="mt-6 mb-3 flex-row items-center justify-between px-5">
          <Text className="text-xl font-bold text-gray-900">Features</Text>
        </View>

        {loading ? (
          <View className="items-center justify-center py-7">
            <ActivityIndicator size="small" color="#2563EB" />
          </View>
        ) : (
          <FlatList
            data={features}
            keyExtractor={item => String(item.id)}
            renderItem={({ item }) => (
              <View className="mr-3">
                <FeatureCard
                  property={item}
                  onPress={() => openPropertyDetail(item)}
                />
              </View>
            )}
            showsHorizontalScrollIndicator={false}
            horizontal
            nestedScrollEnabled
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 6 }}
            ListEmptyComponent={
              <View className="py-5">
                <Text className="text-sm text-gray-500">
                  No Featured Properties
                </Text>
              </View>
            }
          />
        )}

        {/* Recommended Heading */}
        <Text className="px-5 pt-6 pb-3 text-xl font-bold text-gray-900">
          Recommended
        </Text>
      </View>
    ),
    [features, loading, firstName, navigation, openPropertyDetail],
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-white">
      <FlatList
        data={loading ? [] : recommended}
        keyExtractor={item => String(item.id)}
        ListHeaderComponent={headerComponent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchProperty(true)}
            tintColor="#2563EB"
            colors={['#2563EB']}
          />
        }
        renderItem={({ item }) => (
          <View className="mb-3.5 px-5">
            <RecommendedCard
              property={item}
              onPress={() => openPropertyDetail(item)}
            />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loading ? (
            <View className="items-center justify-center py-7">
              <ActivityIndicator size="small" color="#2563EB" />
            </View>
          ) : (
            <View className="items-center py-5">
              <Text className="text-sm text-gray-500">No Properties Found</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
