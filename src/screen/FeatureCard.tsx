import { useNavigation } from '@react-navigation/native';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import formatPrice from '../lib/const';

export default function FeaturedCard({ property }: { property: Property }) {
  const navigation = useNavigation<any>();
  const coverImage = property.images?.[0];
  const isSold = Boolean(property.is_sold);

  return (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('PropertyDetails', { id: property.id })
      }
      style={styles.card}
    >
      {/* Image */}
      <View style={styles.imageBox}>
        {coverImage ? (
          <Image
            source={{ uri: coverImage }}
            style={[styles.image, { opacity: isSold ? 0.55 : 1 }]}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.image, styles.center]}>
            <Ionicons name="image-outline" size={32} color="#9CA3AF" />
          </View>
        )}

        {/* Type Badge */}
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{property.type}</Text>
        </View>

        {/* Sold Badge */}
        {isSold && (
          <View style={styles.soldBadge}>
            <Text style={styles.soldText}>Sold</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={[styles.info, { opacity: isSold ? 0.75 : 1 }]}>
        <Text style={styles.title} numberOfLines={1}>
          {property.title}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={13} color="#6B7280" />
          <Text style={styles.smallText} numberOfLines={1}>
            {property.address}, {property.city}
          </Text>
        </View>

        <View style={styles.bottomRow}>
          <Text style={styles.price}>{formatPrice(property.price)}</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Ionicons name="bed-outline" size={13} color="#6B7280" />
              <Text style={styles.smallText}>{property.bedrooms}</Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="water-outline" size={13} color="#6B7280" />
              <Text style={styles.smallText}>{property.bathrooms}</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 288,
    marginRight: 16,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  imageBox: { width: '100%', height: 176, backgroundColor: '#F3F4F6' },
  image: { width: '100%', height: 176 },
  center: { alignItems: 'center', justifyContent: 'center' },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2563EB',
    textTransform: 'capitalize',
  },
  soldBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  soldText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  info: { padding: 16 },
  title: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  smallText: { fontSize: 12, color: '#6B7280' },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: { fontSize: 16, fontWeight: '700', color: '#2563EB' },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
