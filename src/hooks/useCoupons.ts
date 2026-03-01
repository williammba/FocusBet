import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Coupon, CouponWithPicks, Pick } from '@/types/database';
import { toast } from 'sonner';
import i18next from 'i18next';

export const useCoupons = () => {
  return useQuery({
    queryKey: ['coupons'],
    queryFn: async () => {
      const { data: coupons, error: couponsError } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });

      if (couponsError) throw couponsError;

      const couponsWithPicks: CouponWithPicks[] = await Promise.all(
        (coupons as Coupon[]).map(async (coupon) => {
          const { data: couponPicks, error: picksError } = await supabase
            .from('coupon_picks')
            .select('pick_id')
            .eq('coupon_id', coupon.id);

          if (picksError) throw picksError;

          if (couponPicks.length === 0) {
            return { ...coupon, picks: [] };
          }

          const pickIds = couponPicks.map(cp => cp.pick_id);
          const { data: picks, error: picksDataError } = await supabase
            .from('picks')
            .select('*')
            .in('id', pickIds)
            .order('match_date', { ascending: true });

          if (picksDataError) throw picksDataError;

          return { ...coupon, picks: picks as unknown as Pick[] };
        })
      );

      return couponsWithPicks;
    }
  });
};

export const useActiveCoupons = () => {
  return useQuery({
    queryKey: ['coupons', 'active'],
    queryFn: async () => {
      const { data: coupons, error: couponsError } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });

      if (couponsError) throw couponsError;

      const couponsWithPicks: CouponWithPicks[] = await Promise.all(
        (coupons as Coupon[]).map(async (coupon) => {
          const { data: couponPicks, error: picksError } = await supabase
            .from('coupon_picks')
            .select('pick_id')
            .eq('coupon_id', coupon.id);

          if (picksError) throw picksError;

          if (couponPicks.length === 0) {
            return { ...coupon, picks: [] };
          }

          const pickIds = couponPicks.map(cp => cp.pick_id);
          const { data: picks, error: picksDataError } = await supabase
            .from('picks')
            .select('*')
            .in('id', pickIds)
            .order('match_date', { ascending: true });

          if (picksDataError) throw picksDataError;

          return { ...coupon, picks: picks as unknown as Pick[] };
        })
      );

      return couponsWithPicks;
    }
  });
};

export const useCreateCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (coupon: { name: string; description?: string }) => {
      const { data, error } = await supabase
        .from('coupons')
        .insert({
          name: coupon.name,
          description: coupon.description || null,
          total_odds: 1.0,
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;

      // Trigger async translation
      supabase.functions.invoke('translate', { body: { type: 'coupon', id: data.id } })
        .catch(err => console.error('Translation error:', err));

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success(i18next.t('toast.couponCreated'));
    },
    onError: (error) => {
      toast.error(i18next.t('toast.couponCreateError'));
      console.error('Error creating coupon:', error);
    }
  });
};

export const useUpdateCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<Coupon> & { id: string }) => {
      const { data: result, error } = await supabase
        .from('coupons')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success(i18next.t('toast.couponUpdated'));
    },
    onError: (error) => {
      toast.error(i18next.t('toast.couponUpdateError'));
      console.error('Error updating coupon:', error);
    }
  });
};

export const useDeleteCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('coupons')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success(i18next.t('toast.couponDeleted'));
    },
    onError: (error) => {
      toast.error(i18next.t('toast.couponDeleteError'));
      console.error('Error deleting coupon:', error);
    }
  });
};

export const useAddPickToCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ couponId, pickId }: { couponId: string; pickId: string }) => {
      const { error } = await supabase
        .from('coupon_picks')
        .insert({ coupon_id: couponId, pick_id: pickId });

      if (error) throw error;

      // Recalculate total odds
      const { data: couponPicks } = await supabase
        .from('coupon_picks')
        .select('pick_id')
        .eq('coupon_id', couponId);

      if (couponPicks && couponPicks.length > 0) {
        const pickIds = couponPicks.map(cp => cp.pick_id);
        const { data: picks } = await supabase
          .from('picks')
          .select('odds')
          .in('id', pickIds);

        if (picks) {
          const totalOdds = picks.reduce((acc, p) => acc * p.odds, 1);
          await supabase
            .from('coupons')
            .update({ total_odds: totalOdds })
            .eq('id', couponId);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success(i18next.t('toast.pickAddedToCoupon'));
    },
    onError: (error) => {
      toast.error(i18next.t('toast.pickAddToCouponError'));
      console.error('Error adding pick to coupon:', error);
    }
  });
};

export const useRemovePickFromCoupon = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ couponId, pickId }: { couponId: string; pickId: string }) => {
      const { error } = await supabase
        .from('coupon_picks')
        .delete()
        .eq('coupon_id', couponId)
        .eq('pick_id', pickId);

      if (error) throw error;

      // Recalculate total odds
      const { data: couponPicks } = await supabase
        .from('coupon_picks')
        .select('pick_id')
        .eq('coupon_id', couponId);

      if (couponPicks && couponPicks.length > 0) {
        const pickIds = couponPicks.map(cp => cp.pick_id);
        const { data: picks } = await supabase
          .from('picks')
          .select('odds')
          .in('id', pickIds);

        if (picks) {
          const totalOdds = picks.reduce((acc, p) => acc * p.odds, 1);
          await supabase
            .from('coupons')
            .update({ total_odds: totalOdds })
            .eq('id', couponId);
        }
      } else {
        await supabase
          .from('coupons')
          .update({ total_odds: 1.0 })
          .eq('id', couponId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success(i18next.t('toast.pickRemovedFromCoupon'));
    },
    onError: (error) => {
      toast.error(i18next.t('toast.pickRemoveFromCouponError'));
      console.error('Error removing pick from coupon:', error);
    }
  });
};
