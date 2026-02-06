import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Pick } from '@/types/database';
import { toast } from 'sonner';

export const useFavorites = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['favorites', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('favorites')
        .select('pick_id')
        .eq('user_id', user.id);

      if (error) throw error;
      return data.map(f => f.pick_id);
    },
    enabled: !!user
  });
};

export const useFavoritePicks = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['favorite-picks', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data: favorites, error: favError } = await supabase
        .from('favorites')
        .select('pick_id')
        .eq('user_id', user.id);

      if (favError) throw favError;

      if (favorites.length === 0) return [];

      const pickIds = favorites.map(f => f.pick_id);
      const { data: picks, error: picksError } = await supabase
        .from('picks')
        .select('*')
        .in('id', pickIds)
        .order('match_date', { ascending: true });

      if (picksError) throw picksError;
      return picks as unknown as Pick[];
    },
    enabled: !!user
  });
};

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ pickId, isFavorite }: { pickId: string; isFavorite: boolean }) => {
      if (!user) throw new Error('User not authenticated');

      if (isFavorite) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('pick_id', pickId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('favorites')
          .insert({ user_id: user.id, pick_id: pickId });

        if (error) throw error;
      }
    },
    onSuccess: (_, { isFavorite }) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      queryClient.invalidateQueries({ queryKey: ['favorite-picks'] });
      toast.success(isFavorite ? 'Retiré des favoris' : 'Ajouté aux favoris');
    },
    onError: (error) => {
      toast.error('Erreur lors de la modification des favoris');
      console.error('Error toggling favorite:', error);
    }
  });
};
