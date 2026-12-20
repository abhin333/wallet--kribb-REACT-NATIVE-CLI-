export type PropertyType = 'villa' | 'apartment' | 'house' | 'studio';
export type FormState = {
  title: string;
  description: string;
  price: string;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  areaSqft: string;
  address: string;
  city: string;
  latitude: string;
  longitude: string;
  isFeatured: boolean;
  images: string[];
  localImages: string[];
};

export type Property = {
  is_sold: any;
  id: string;
  title: string;
  description: string;
  price: number;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  images: string[];
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
};

export type NewProperty = Omit<Property, 'id' | 'created_at' | 'updated_at'>;

export type UpdateProperty = Partial<NewProperty>;

export type UserProfile = {
  id: string;
  clerk_id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  is_admin: boolean;
  created_at?: string;
};

export type SavedProperty = {
  id: string;
  user_clerk_id: string;
  property_id: string;
  created_at: string;
  property?: Property;
};
