import { useNavigation } from '@react-navigation/native';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import formatPrice from '../lib/const';
import type { Property } from '../types';

export default function FeaturedCard({ property }: { property: Property }) {
  const navigation = useNavigation<any>();
  const coverImage = property.images?.[0];
  const isSold = Boolean(property.is_sold);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() =>
        navigation.navigate('PropertyDetails', { id: property.id })
      }
      className="mr-4 w-72 overflow-hidden rounded-3xl bg-white shadow-md elevation-4"
    >
      {/* Image */}
      <View className="relative h-44 w-full overflow-hidden bg-gray-100">
        {coverImage ? (
          <Image
            source={{ uri: coverImage }}
            resizeMode="cover"
            className={`absolute inset-0 h-full w-full ${
              isSold ? 'opacity-55' : 'opacity-100'
            }`}
          />
        ) : (
          <View className="absolute inset-0 items-center justify-center bg-gray-100">
            <Ionicons name="image-outline" size={32} color="#9CA3AF" />
          </View>
        )}

        {/* Type Badge */}
        <View className="absolute top-3 left-3 z-10 rounded-full bg-white/90 px-3 py-1">
          <Text className="text-xs font-semibold capitalize text-blue-600">
            {property.type}
          </Text>
        </View>

        {/* Sold Badge */}
        {isSold && (
          <View className="absolute top-3 right-3 z-10 rounded-full bg-red-500 px-3 py-1">
            <Text className="text-xs font-semibold text-white">Sold</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View className={`p-4 ${isSold ? 'opacity-75' : 'opacity-100'}`}>
        <Text
          className="mb-1 text-base font-bold text-gray-800"
          numberOfLines={1}
        >
          {property.title}
        </Text>

        <View className="mb-3 flex-row items-center gap-1">
          <Ionicons name="location-outline" size={13} color="#6B7280" />
          <Text className="flex-1 text-xs text-gray-500" numberOfLines={1}>
            {property.address}, {property.city}
          </Text>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="text-base font-bold text-blue-600">
            {formatPrice(property.price)}
          </Text>
          <View className="flex-row items-center gap-3">
            <View className="flex-row items-center gap-1">
              <Ionicons name="bed-outline" size={13} color="#6B7280" />
              <Text className="text-xs text-gray-500">{property.bedrooms}</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Ionicons name="water-outline" size={13} color="#6B7280" />
              <Text className="text-xs text-gray-500">
                {property.bathrooms}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
