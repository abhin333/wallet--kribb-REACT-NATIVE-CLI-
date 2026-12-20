import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useSavedProperty(propertyId: string, onUnsave?: () => void) {
  const [userId, setUserId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  // Sync auth user on mount and on sign-in/sign-out
  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setUserId(session?.user?.id ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUserId(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const checkIfSaved = useCallback(async () => {
    if (!userId || !propertyId) {
      setIsSaved(false);
      return;
    }

    const { data, error } = await supabase
      .from('saved_properties')
      .select('id')
      .eq('user_id', userId)
      .eq('property_id', propertyId)
      .maybeSingle();

    if (error) {
      console.error('CHECK_SAVED_ERROR:', error.message);
      return;
    }

    setIsSaved(!!data);
  }, [userId, propertyId]);

  useEffect(() => {
    checkIfSaved();
  }, [checkIfSaved]);

  const toggleSave = async () => {
    if (!userId || !propertyId || saveLoading) return;
    setSaveLoading(true);
    try {
      if (isSaved) {
        const { error } = await supabase
          .from('saved_properties')
          .delete()
          .eq('user_id', userId)
          .eq('property_id', propertyId);

        if (error) {
          console.error('UNSAVE_ERROR:', error.message);
          return;
        }

        setIsSaved(false);
        onUnsave?.();
      } else {
        const { error } = await supabase
          .from('saved_properties')
          .upsert(
            { user_id: userId, property_id: propertyId },
            { onConflict: 'user_id,property_id' },
          );

        if (error) {
          console.error('SAVE_ERROR:', error.message);
          return;
        }

        setIsSaved(true);
      }
    } finally {
      setSaveLoading(false);
    }
  };

  return { isSaved, saveLoading, toggleSave };
}
