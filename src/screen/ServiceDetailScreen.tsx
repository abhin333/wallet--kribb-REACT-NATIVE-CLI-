import { useNavigation, useRoute } from '@react-navigation/native';
import { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { supabase } from '../lib/supabase';

export default function ServiceDetailScreen() {
  const navigation = useNavigation<any>();
  const { service } = useRoute<any>().params;
  const [saving, setSaving] = useState(false);

  const book = async () => {
    setSaving(true);
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setSaving(false);
      navigation.navigate('Login');
      return;
    }
    const { error } = await supabase.from('bookings').insert({
      service_id: service.id,
      name: service.name,
      price: service.price,
      mins: service.mins,
      image_url: service.image.uri,
    });
    setSaving(false);
    if (error) Alert.alert('Booking failed', error.message);
    else Alert.alert('Booked', `${service.name} is in My bookings.`);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-[#F1F6F4]">
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={service.image} className="h-80 w-full bg-[#C9DAD5]" />
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
          className="absolute left-4 top-4 h-10 w-10 items-center justify-center rounded-full bg-white"
        >
          <Ionicons name="arrow-back" size={22} color="#17312C" />
        </TouchableOpacity>

        <View className="p-5">
          <Text className="text-2xl font-bold text-[#17312C]">
            {service.name}
          </Text>
          <Text className="mt-1 text-sm text-[#5B736D]">
            {service.category}, {service.mins} min
          </Text>
          <Text className="mt-5 text-lg font-bold text-[#17312C]">
            About this treatment
          </Text>
          <Text className="mt-2 text-base leading-6 text-[#5B736D]">
            {service.about}
          </Text>
        </View>
      </ScrollView>

      <View className="flex-row items-center justify-between bg-white px-5 py-4">
        <Text className="text-2xl font-bold text-[#1F4D45]">
          ₹{service.price}
        </Text>
        <TouchableOpacity
          onPress={book}
          disabled={saving}
          className="rounded-full bg-[#1F4D45] px-8 py-3.5"
        >
          <Text className="text-base font-bold text-white">
            {saving ? 'Booking...' : 'Book now'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
