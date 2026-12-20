import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  PermissionsAndroid,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { launchImageLibrary } from 'react-native-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { supabase } from '../lib/supabase';
import type { FormState } from '../types';

const TYPES = ['apartment', 'house', 'villa', 'studio'] as const;

const MIN_PRICE = 1;
const MAX_PRICE = 999_999_999;

const inputClass =
  'rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-800';
const labelClass = 'mb-1.5 text-sm font-semibold text-gray-700';
const sectionClass = 'mb-5';

const INITIAL_FORM: FormState = {
  title: '',
  description: '',
  price: '',
  type: 'apartment',
  bedrooms: 1,
  bathrooms: 1,
  areaSqft: '',
  address: '',
  city: '',
  latitude: '',
  longitude: '',
  isFeatured: false,
  images: [],
  localImages: [],
};

function base64ToUint8Array(base64: string): Uint8Array {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  const bytes: number[] = [];

  for (let i = 0; i < clean.length; i += 4) {
    const c1 = chars.indexOf(clean[i]);
    const c2 = chars.indexOf(clean[i + 1]);
    const c3 = chars.indexOf(clean[i + 2]);
    const c4 = chars.indexOf(clean[i + 3]);

    bytes.push((c1 << 2) | (c2 >> 4));
    if (clean[i + 2] !== '=' && c3 >= 0) {
      bytes.push(((c2 & 15) << 4) | (c3 >> 2));
    }
    if (clean[i + 3] !== '=' && c4 >= 0) {
      bytes.push(((c3 & 3) << 6) | c4);
    }
  }

  return new Uint8Array(bytes);
}

export default function CreatePropertyScreen() {
  const navigation = useNavigation<any>();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);

  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);

  const updateForm = (fields: Partial<FormState>) =>
    setForm(prev => ({ ...prev, ...fields }));

  // ─── Image Picker (React Native CLI) ─────────────────────────
  const handlePickImages = async () => {
    const remainingSlots = Math.max(1, 6 - form.localImages.length);

    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: remainingSlots,
      quality: 0.7,
      includeBase64: true,
    });

    if (result.didCancel || !result.assets?.length) return;

    setUploadingImages(true);

    const uploadedUrls: string[] = [];
    const previewUris: string[] = [];

    for (const asset of result.assets) {
      try {
        if (!asset.base64 || !asset.uri) {
          throw new Error('Missing asset base64 or uri');
        }

        const filename = `property_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2)}.jpg`;

        const buffer = base64ToUint8Array(asset.base64);

        const { error } = await supabase.storage
          .from('property-images')
          .upload(filename, buffer, {
            contentType: asset.type || 'image/jpeg',
            upsert: false,
          });

        if (error) throw error;

        const { data: urlData } = supabase.storage
          .from('property-images')
          .getPublicUrl(filename);

        uploadedUrls.push(urlData.publicUrl);
        previewUris.push(asset.uri);
      } catch (err) {
        console.error('Upload error:', err);
        Alert.alert('Upload Failed', 'One or more images failed to upload.');
      }
    }

    setForm(prev => ({
      ...prev,
      images: [...prev.images, ...uploadedUrls],
      localImages: [...prev.localImages, ...previewUris],
    }));
    setUploadingImages(false);
  };

  const handleRemoveImage = (index: number) => {
    setForm(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
      localImages: prev.localImages.filter((_, i) => i !== index),
    }));
  };

  // ─── Location Detection (React Native CLI) ───────────────────
  const requestLocationPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'ios') {
      const status = await Geolocation.requestAuthorization('whenInUse');
      return status === 'granted';
    }

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message: 'Allow location access to detect property coordinates.',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      },
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  const handleDetectLocation = async () => {
    setDetectingLocation(true);
    try {
      const granted = await requestLocationPermission();
      if (!granted) {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to detect coordinates.',
        );
        return;
      }

      Geolocation.getCurrentPosition(
        position => {
          updateForm({
            latitude: String(position.coords.latitude),
            longitude: String(position.coords.longitude),
          });
          setDetectingLocation(false);
        },
        err => {
          console.error('Location error:', err);
          Alert.alert('Error', 'Could not detect location. Enter manually.');
          setDetectingLocation(false);
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 10000 },
      );
    } catch (err) {
      console.error('Location permission error:', err);
      Alert.alert('Error', 'Could not detect location. Enter manually.');
      setDetectingLocation(false);
    }
  };

  // ─── Submit (Supabase Auth + DB) ─────────────────────────────
  const handleSubmit = async () => {
    if (!form.title.trim()) {
      return Alert.alert('Validation', 'Title is required.');
    }

    if (!form.price.trim()) {
      return Alert.alert('Validation', 'Price is required.');
    }

    const priceNum = Number(form.price);
    if (Number.isNaN(priceNum) || priceNum < MIN_PRICE) {
      return Alert.alert('Validation', 'Price must be greater than ₹0.');
    }
    if (priceNum > MAX_PRICE) {
      return Alert.alert(
        'Validation',
        `Price cannot exceed ₹${MAX_PRICE.toLocaleString('en-IN')}.`,
      );
    }

    if (!form.address.trim()) {
      return Alert.alert('Validation', 'Address is required.');
    }
    if (!form.city.trim()) {
      return Alert.alert('Validation', 'City is required.');
    }
    if (form.images.length === 0) {
      return Alert.alert('Validation', 'Please upload at least one image.');
    }

    setSubmitting(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.user?.id) {
        Alert.alert(
          'Sign In Required',
          'Please sign in with Supabase before listing a property.',
        );
        return;
      }

      const { error } = await supabase.from('properties').insert({
        user_id: session.user.id,
        title: form.title.trim(),
        description: form.description.trim(),
        price: priceNum,
        type: form.type,
        bedrooms: form.bedrooms,
        bathrooms: form.bathrooms,
        area_sqft: form.areaSqft ? Number(form.areaSqft) : null,
        address: form.address.trim(),
        city: form.city.trim(),
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
        images: form.images,
        is_featured: form.isFeatured,
        is_sold: false,
      });

      if (error) {
        Alert.alert('Error', 'Failed to create property. Please try again.');
        console.error('Create property error:', error.message);
        return;
      }

      setForm(INITIAL_FORM);
      Alert.alert('Success!', 'Property listed successfully.', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Home'),
        },
      ]);
    } finally {
      setSubmitting(false);
    }
  };

  // ─── UI Helpers ────────────────────────────────────────────
  const Counter = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: number;
    onChange: (v: number) => void;
  }) => (
    <View className="flex-1">
      <Text className={labelClass}>{label}</Text>
      <View className="flex-row items-center overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <TouchableOpacity
          onPress={() => onChange(Math.max(1, value - 1))}
          className="h-11 w-11 items-center justify-center"
        >
          <Ionicons name="remove" size={18} color="#374151" />
        </TouchableOpacity>
        <Text className="flex-1 text-center text-base font-bold text-gray-800">
          {value}
        </Text>
        <TouchableOpacity
          onPress={() => onChange(value + 1)}
          className="h-11 w-11 items-center justify-center"
        >
          <Ionicons name="add" size={18} color="#374151" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const Toggle = ({
    label,
    value,
    onChange,
    description,
  }: {
    label: string;
    value: boolean;
    onChange: (v: boolean) => void;
    description?: string;
  }) => (
    <TouchableOpacity
      onPress={() => onChange(!value)}
      className={`flex-row items-center justify-between rounded-2xl border p-4 ${
        value ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-white'
      }`}
    >
      <View className="mr-3 flex-1">
        <Text
          className={`font-semibold ${
            value ? 'text-blue-700' : 'text-gray-700'
          }`}
        >
          {label}
        </Text>
        {description && (
          <Text className="mt-0.5 text-xs text-gray-400">{description}</Text>
        )}
      </View>
      <View
        className={`h-6 w-6 items-center justify-center rounded-full border-2 ${
          value ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
        }`}
      >
        {value && <Ionicons name="checkmark" size={14} color="white" />}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center px-5 pt-4 pb-3">
          <Text className="flex-1 text-2xl font-bold text-gray-900">
            Add Property
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Images */}
          <View className={sectionClass}>
            <Text className={labelClass}>
              Photos{' '}
              <Text className="font-normal text-gray-400">(up to 6)</Text>
            </Text>

            <View className="flex-row flex-wrap gap-3">
              {form.localImages.map((uri, index) => (
                <View key={`${uri}-${index}`} className="relative">
                  <Image
                    source={{ uri }}
                    className="h-24 w-24 rounded-2xl"
                    resizeMode="cover"
                  />
                  {index === 0 && (
                    <View className="absolute top-1 left-1 rounded-full bg-blue-600 px-1.5 py-0.5">
                      <Text className="text-[9px] font-bold text-white">
                        COVER
                      </Text>
                    </View>
                  )}
                  <TouchableOpacity
                    onPress={() => handleRemoveImage(index)}
                    className="absolute -top-2 -right-2 h-5 w-5 items-center justify-center rounded-full bg-red-500"
                  >
                    <Ionicons name="close" size={11} color="white" />
                  </TouchableOpacity>
                </View>
              ))}

              {form.localImages.length < 6 && (
                <TouchableOpacity
                  onPress={handlePickImages}
                  disabled={uploadingImages}
                  className="h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white"
                >
                  {uploadingImages ? (
                    <ActivityIndicator size="small" color="#2563EB" />
                  ) : (
                    <>
                      <Ionicons
                        name="camera-outline"
                        size={22}
                        color="#9CA3AF"
                      />
                      <Text className="mt-1 text-xs text-gray-400">Add</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Basic Info */}
          <View className={sectionClass}>
            <Text className={labelClass}>Title</Text>
            <TextInput
              className={inputClass}
              placeholder="e.g. Modern 3BHK in Bandra"
              placeholderTextColor="#9CA3AF"
              value={form.title}
              onChangeText={v => updateForm({ title: v })}
            />
          </View>

          <View className={sectionClass}>
            <Text className={labelClass}>Description</Text>
            <TextInput
              className={`${inputClass} h-24`}
              placeholder="Describe the property..."
              placeholderTextColor="#9CA3AF"
              value={form.description}
              onChangeText={v => updateForm({ description: v })}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Price */}
          <View className={sectionClass}>
            <Text className={labelClass}>Price (₹)</Text>
            <TextInput
              className={inputClass}
              placeholder="e.g. 5000000"
              placeholderTextColor="#9CA3AF"
              value={form.price}
              onChangeText={v => updateForm({ price: v })}
              keyboardType="numeric"
            />
            <Text className="mt-1.5 ml-1 text-xs text-gray-400">
              Valid range: ₹1 – ₹{MAX_PRICE.toLocaleString('en-IN')}
            </Text>
          </View>

          {/* Property Type */}
          <View className={sectionClass}>
            <Text className={labelClass}>Property Type</Text>
            <View className="flex-row flex-wrap gap-2">
              {TYPES.map(t => (
                <TouchableOpacity
                  key={t}
                  onPress={() => updateForm({ type: t })}
                  className={`rounded-full border px-4 py-2 ${
                    form.type === t
                      ? 'border-blue-600 bg-blue-600'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold capitalize ${
                      form.type === t ? 'text-white' : 'text-gray-600'
                    }`}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bedrooms / Bathrooms */}
          <View className="mb-5 flex-row gap-4">
            <Counter
              label="Bedrooms"
              value={form.bedrooms}
              onChange={v => updateForm({ bedrooms: v })}
            />
            <Counter
              label="Bathrooms"
              value={form.bathrooms}
              onChange={v => updateForm({ bathrooms: v })}
            />
          </View>

          <View className={sectionClass}>
            <Text className={labelClass}>Area (sq ft)</Text>
            <TextInput
              className={inputClass}
              placeholder="e.g. 1200"
              placeholderTextColor="#9CA3AF"
              value={form.areaSqft}
              onChangeText={v => updateForm({ areaSqft: v })}
              keyboardType="numeric"
            />
          </View>

          {/* Location */}
          <View className={sectionClass}>
            <Text className={labelClass}>Address</Text>
            <TextInput
              className={inputClass}
              placeholder="Street address"
              placeholderTextColor="#9CA3AF"
              value={form.address}
              onChangeText={v => updateForm({ address: v })}
            />
          </View>

          <View className={sectionClass}>
            <Text className={labelClass}>City</Text>
            <TextInput
              className={inputClass}
              placeholder="e.g. Mumbai"
              placeholderTextColor="#9CA3AF"
              value={form.city}
              onChangeText={v => updateForm({ city: v })}
            />
          </View>

          {/* Coordinates */}
          <View className={sectionClass}>
            <View className="mb-1.5 flex-row items-center justify-between">
              <Text className={labelClass}>Coordinates</Text>
              <TouchableOpacity
                onPress={handleDetectLocation}
                disabled={detectingLocation}
                className="flex-row items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5"
              >
                {detectingLocation ? (
                  <ActivityIndicator size="small" color="#2563EB" />
                ) : (
                  <Ionicons name="locate-outline" size={13} color="#2563EB" />
                )}
                <Text className="text-xs font-semibold text-blue-600">
                  {detectingLocation ? 'Detecting...' : 'Detect Location'}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <TextInput
                  className={inputClass}
                  placeholder="Latitude"
                  placeholderTextColor="#9CA3AF"
                  value={form.latitude}
                  onChangeText={v => updateForm({ latitude: v })}
                  keyboardType="numeric"
                />
              </View>
              <View className="flex-1">
                <TextInput
                  className={inputClass}
                  placeholder="Longitude"
                  placeholderTextColor="#9CA3AF"
                  value={form.longitude}
                  onChangeText={v => updateForm({ longitude: v })}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Toggles */}
          <View className="mb-5 gap-3">
            <Toggle
              label="Featured Property"
              description="Show this in the Featured section on home"
              value={form.isFeatured}
              onChange={v => updateForm({ isFeatured: v })}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting || uploadingImages}
            className="items-center rounded-2xl bg-blue-600 py-4 shadow-md elevation-4"
            style={{
              opacity: submitting || uploadingImages ? 0.7 : 1,
            }}
          >
            {submitting ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-base font-bold text-white">
                List Property
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
