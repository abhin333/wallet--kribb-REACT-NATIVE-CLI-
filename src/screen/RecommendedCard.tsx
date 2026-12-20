import { useNavigation } from '@react-navigation/native';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSavedProperty } from '../hook/useSaveProperty';
import formatPrice from '../lib/const';

export default function RecommendedCard({
  property,
  onUnsave,
  showSave = false,
}: {
  property: Property;
  onUnsave?: () => void;
  showSave?: boolean;
}) {
  const navigation = useNavigation<any>();
  const { isSaved, saveLoading, toggleSave } = useSavedProperty(
    property.id,
    onUnsave,
  );

  return (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('PropertyDetails', { id: property.id })
      }
      style={[styles.card, { opacity: property.is_sold ? 0.5 : 1 }]}
    >
      {/* Image */}
      <Image
        source={{ uri: property.images?.[0] }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Info */}
      <View style={styles.info}>
        <View>
          <Text style={styles.title} numberOfLines={1}>
            {property.title}
          </Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={11} color="#6B7280" />
            <Text style={styles.smallText} numberOfLines={1}>
              {property.city}
            </Text>
          </View>
        </View>

        <View style={styles.bottomRow}>
          <Text style={styles.price}>{formatPrice(property.price)}</Text>
          {property.is_sold && (
            <View style={styles.soldBadge}>
              <Text style={styles.soldText}>Sold</Text>
            </View>
          )}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Ionicons name="bed-outline" size={11} color="#6B7280" />
              <Text style={styles.smallText}>{property.bedrooms} bd</Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="expand-outline" size={11} color="#6B7280" />
              <Text style={styles.smallText}>{property.area_sqft} ft²</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Save Button */}
      {showSave && (
        <TouchableOpacity
          onPress={toggleSave}
          disabled={saveLoading}
          style={styles.saveButton}
        >
          <Ionicons
            name={isSaved ? 'heart' : 'heart-outline'}
            size={18}
            color={isSaved ? '#EF4444' : '#9CA3AF'}
          />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  image: { width: 112, height: 112 },
  info: { flex: 1, padding: 12, justifyContent: 'space-between' },
  title: { fontSize: 14, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  smallText: { fontSize: 12, color: '#6B7280' },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: { fontSize: 14, fontWeight: '700', color: '#2563EB' },
  soldBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  soldText: { fontSize: 12, fontWeight: '600', color: '#EF4444' },
  statsRow: { flexDirection: 'row', gap: 12 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  saveButton: { width: 40, alignItems: 'center', paddingTop: 12 },
});
