import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Pick } from '@/types/database';
import type { SportType } from '@/types/database';
import { toast } from 'sonner';
import i18next from 'i18next';

export const usePicks = (sport?: SportType) => {
  return useQuery({
    queryKey: ['picks', sport],
    queryFn: async () => {
      let query = supabase
        .from('picks')
        .select('*')
        .order('match_date', { ascending: true });

      if (sport) {
        query = query.eq('sport', sport);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as unknown as Pick[];
    }
  });
};

export const useCreatePick = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pick: Omit<Pick, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('picks')
        .insert(pick as any)
        .select()
        .single();

      if (error) throw error;

      // Trigger async translation
      supabase.functions.invoke('translate', { body: { type: 'pick', id: data.id } })
        .catch(err => console.error('Translation error:', err));

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['picks'] });
      toast.success(i18next.t('toast.pickCreated'));
    },
    onError: (error) => {
      toast.error(i18next.t('toast.pickCreateError'));
      console.error('Error creating pick:', error);
    }
  });
};

export const useUpdatePick = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...pick }: Partial<Pick> & { id: string }) => {
      const { data, error } = await supabase
        .from('picks')
        .update(pick as any)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Trigger async translation
      supabase.functions.invoke('translate', { body: { type: 'pick', id } })
        .catch(err => console.error('Translation error:', err));

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['picks'] });
      toast.success(i18next.t('toast.pickUpdated'));
    },
    onError: (error) => {
      toast.error(i18next.t('toast.pickUpdateError'));
      console.error('Error updating pick:', error);
    }
  });
};

export const useDeletePick = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('picks')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['picks'] });
      toast.success(i18next.t('toast.pickDeleted'));
    },
    onError: (error) => {
      toast.error(i18next.t('toast.pickDeleteError'));
      console.error('Error deleting pick:', error);
    }
  });
};