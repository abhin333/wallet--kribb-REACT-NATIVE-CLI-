import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';

// Spa photos from Pexels. Replace with your own images later.
const photo = (id: number) => ({
  uri: `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`,
});

const CATEGORIES = ['All', 'Massage', 'Facial', 'Hair', 'Nails'];

const SERVICES = [
  {
    id: '1',
    name: 'Aroma oil massage',
    category: 'Massage',
    mins: 60,
    price: 1499,
    image: photo(6187418),
    about: 'A gentle full-body massage with warm scented oils.',
  },
  {
    id: '2',
    name: 'Hot stone therapy',
    category: 'Massage',
    mins: 75,
    price: 1999,
    image: photo(19641818),
    about: 'Warm smooth stones and slow massage strokes to help you unwind.',
  },
  {
    id: '3',
    name: 'Glow facial',
    category: 'Facial',
    mins: 45,
    price: 999,
    image: photo(9146372),
    about: 'Cleanse, scrub, face massage and a hydrating mask.',
  },
  {
    id: '4',
    name: 'Hair spa',
    category: 'Hair',
    mins: 50,
    price: 899,
    image: photo(19666194),
    about: 'Scalp massage, deep conditioning and steam.',
  },
  {
    id: '5',
    name: 'Manicure and pedicure',
    category: 'Nails',
    mins: 60,
    price: 799,
    image: photo(9146381),
    about: 'Nail shaping, cuticle care and polish for hands and feet.',
  },
];

const THERAPISTS = [
  { id: '1', name: 'Anjali', image: photo(6188049) },
  { id: '2', name: 'Meera', image: photo(7235064) },
  { id: '3', name: 'Rahul', image: photo(6187422) },
  { id: '4', name: 'Divya', image: photo(5888078) },
];

const book = (name: string) =>
  Alert.alert('Book appointment', `You selected ${name}.`);

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const services = SERVICES.filter(
    s =>
      (category === 'All' || s.category === category) &&
      s.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-[#F1F6F4]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <View className="px-5 pt-4">
          <Text className="text-3xl font-light text-[#17312C]">Serene Spa</Text>
          <Text className="mt-1 text-sm text-[#5B736D]">
            Take an hour for yourself
          </Text>
        </View>

        {/* Search */}
        <View className="mx-5 mt-4 flex-row items-center rounded-2xl bg-white px-4">
          <Ionicons name="search-outline" size={18} color="#5B736D" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search treatments"
            placeholderTextColor="#8AA09A"
            className="ml-3 flex-1 py-3 text-sm text-[#17312C]"
          />
        </View>

        {/* Hero image with arched top */}
        <ImageBackground
          source={photo(19666192)}
          className="mx-5 mt-5 h-80 justify-end overflow-hidden rounded-b-3xl rounded-t-[160px] bg-[#C9DAD5]"
          resizeMode="cover"
        >
          <View className="bg-black/40 p-5">
            <Text className="text-2xl font-semibold text-white">
              20% off your first visit
            </Text>
            <TouchableOpacity
              onPress={() => book('the first visit offer')}
              className="mt-3 self-start rounded-full bg-[#E9B8A8] px-5 py-2.5"
            >
              <Text className="text-sm font-bold text-[#17312C]">Book now</Text>
            </TouchableOpacity>
          </View>
        </ImageBackground>

        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-6"
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {CATEGORIES.map(item => {
            const active = item === category;
            return (
              <TouchableOpacity
                key={item}
                onPress={() => setCategory(item)}
                className={`mr-2 rounded-full px-5 py-2.5 ${
                  active ? 'bg-[#1F4D45]' : 'bg-white'
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    active ? 'text-white' : 'text-[#1F4D45]'
                  }`}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Services */}
        <Text className="px-5 pb-3 pt-6 text-xl font-bold text-[#17312C]">
          Treatments
        </Text>
        {services.length === 0 && (
          <Text className="px-5 text-sm text-[#5B736D]">
            No treatments match. Try another search or category.
          </Text>
        )}
        {services.map(service => (
          <TouchableOpacity
            key={service.id}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('ServiceDetail', { service })}
            className="mx-5 mb-3 flex-row items-center rounded-3xl bg-white p-3"
          >
            <Image
              source={service.image}
              className="h-24 w-24 rounded-2xl bg-[#C9DAD5]"
            />
            <View className="ml-4 flex-1">
              <Text className="text-base font-bold text-[#17312C]">
                {service.name}
              </Text>
              <Text className="mt-1 text-xs text-[#5B736D]">
                {service.mins} min
              </Text>
              <Text className="mt-2 text-base font-semibold text-[#1F4D45]">
                ₹{service.price}
              </Text>
            </View>
            <Ionicons name="add-circle" size={32} color="#1F4D45" />
          </TouchableOpacity>
        ))}

        {/* Therapists */}
        <Text className="px-5 pb-3 pt-4 text-xl font-bold text-[#17312C]">
          Our therapists
        </Text>
        <View className="flex-row justify-between px-5">
          {THERAPISTS.map(person => (
            <TouchableOpacity
              key={person.id}
              onPress={() => book(person.name)}
              className="items-center"
            >
              <Image
                source={person.image}
                className="h-16 w-16 rounded-full bg-[#C9DAD5]"
              />
              <Text className="mt-2 text-xs font-medium text-[#17312C]">
                {person.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
