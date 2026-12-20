import { useNavigation } from '@react-navigation/native';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSavedProperty } from '../hook/useSaveProperty';
import formatPrice from '../lib/const';
import type { Property } from '../types';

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
  const coverImage = property.images?.[0];

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() =>
        navigation.navigate('PropertyDetails', { id: property.id })
      }
      className={`mb-4 flex-row overflow-hidden rounded-2xl bg-white shadow-sm elevation-3 ${
        property.is_sold ? 'opacity-50' : 'opacity-100'
      }`}
    >
      {/* Image */}
      <View className="relative h-28 w-28 overflow-hidden bg-gray-100">
        {coverImage ? (
          <Image
            source={{ uri: coverImage }}
            resizeMode="cover"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <View className="absolute inset-0 items-center justify-center bg-gray-100">
            <Ionicons name="image-outline" size={24} color="#9CA3AF" />
          </View>
        )}
      </View>

      {/* Info */}
      <View className="flex-1 justify-between p-3">
        <View>
          <Text
            className="mb-1 text-sm font-bold text-gray-800"
            numberOfLines={1}
          >
            {property.title}
          </Text>
          <View className="flex-row items-center gap-1">
            <Ionicons name="location-outline" size={11} color="#6B7280" />
            <Text className="flex-1 text-xs text-gray-500" numberOfLines={1}>
              {property.city}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-sm font-bold text-blue-600">
            {formatPrice(property.price)}
          </Text>
          {property.is_sold && (
            <View className="rounded-full bg-red-50 px-2 py-0.5">
              <Text className="text-xs font-semibold text-red-500">Sold</Text>
            </View>
          )}
          <View className="flex-row items-center gap-3">
            <View className="flex-row items-center gap-1">
              <Ionicons name="bed-outline" size={11} color="#6B7280" />
              <Text className="text-xs text-gray-500">
                {property.bedrooms} bd
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Ionicons name="expand-outline" size={11} color="#6B7280" />
              <Text className="text-xs text-gray-500">
                {property.area_sqft} ft²
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Save Button */}
      {showSave && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={toggleSave}
          disabled={saveLoading}
          className="w-10 items-center pt-3"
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
