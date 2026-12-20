import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useSavedProperty(propertyId: string, onUnsave?: () => void) {
  const [userId, setUserId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  // get the logged-in user once
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
  }, []);

  const checkIfSaved = useCallback(async () => {
    if (!userId) return;
    const { data } = await supabase
      .from('saved_properties')
      .select('id')
      .eq('user_clerk_id', userId)
      .eq('property_id', propertyId)
      .maybeSingle();
    setIsSaved(!!data);
  }, [userId, propertyId]);

  useEffect(() => {
    checkIfSaved();
  }, [checkIfSaved]);

  const toggleSave = async () => {
    if (!userId || saveLoading) return;
    setSaveLoading(true);
    try {
      if (isSaved) {
        await supabase
          .from('saved_properties')
          .delete()
          .eq('user_clerk_id', userId)
          .eq('property_id', propertyId);
        setIsSaved(false);
        onUnsave?.();
      } else {
        await supabase
          .from('saved_properties')
          .insert({ user_clerk_id: userId, property_id: propertyId });
        setIsSaved(true);
      }
    } finally {
      setSaveLoading(false);
    }
  };

  return { isSaved, saveLoading, toggleSave };
}
