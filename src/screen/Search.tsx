import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import RecommendedCard from './RecommendedCard';

export default function SearchScreen() {
  const [queryText, setQueryText] = useState('');
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const queryRef = useRef('');

  const fetchProperties = useCallback(async (searchValue: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });

      const trimmed = searchValue.trim();
      if (trimmed) {
        query = query.or(
          `title.ilike.%${trimmed}%,city.ilike.%${trimmed}%,address.ilike.%${trimmed}%`,
        );
      }

      const { data, error } = await query;
      if (error) {
        console.error('Failed to fetch properties:', error.message);
      }
      setProperties(data ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  // search while typing, with a small delay
  useEffect(() => {
    queryRef.current = queryText;
    const timer = setTimeout(() => {
      fetchProperties(queryText);
    }, 250);
    return () => clearTimeout(timer);
  }, [queryText, fetchProperties]);

  // refresh when the screen comes back into focus
  useFocusEffect(
    useCallback(() => {
      fetchProperties(queryRef.current);
    }, [fetchProperties]),
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.top}>
        <Text style={styles.heading}>Find Property</Text>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#4B5563" />
          <TextInput
            value={queryText}
            onChangeText={setQueryText}
            placeholder="Search properties, cities..."
            placeholderTextColor="#6B7280"
            style={styles.input}
            returnKeyType="search"
          />
          {queryText.length > 0 ? (
            <TouchableOpacity onPress={() => setQueryText('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#6B7280" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.listBox}>
        {loading ? (
          <ActivityIndicator
            size="small"
            color="#2563EB"
            style={{ paddingVertical: 32 }}
          />
        ) : (
          <FlatList
            data={properties}
            keyExtractor={item => String(item.id)}
            renderItem={({ item }) => (
              <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
                <RecommendedCard property={item} />
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                <Text style={styles.emptyText}>No Properties Found</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  top: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  heading: {
    marginBottom: 16,
    fontSize: 30,
    fontWeight: '700',
    color: '#111827',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#111827',
    padding: 0,
  },
  listBox: { flex: 1, backgroundColor: '#fff' },
  emptyText: { fontSize: 14, color: '#6B7280' },
});
