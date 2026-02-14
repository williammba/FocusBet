import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCoupons, useDeleteCoupon, useAddPickToCoupon, useRemovePickFromCoupon } from '@/hooks/useCoupons';
import { usePicks } from '@/hooks/usePicks';
import { CouponWithPicks } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { computeCouponStatus } from '@/lib/couponUtils';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2, AlertCircle, Ticket, Plus, X, CheckCircle2, XCircle, Clock, Ban, Settings2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

export const AdminCouponsList = () => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'fr' ? fr : enUS;
  const { data: coupons, isLoading, error } = useCoupons();
  const { data: allPicks } = usePicks();
  const deleteCoupon = useDeleteCoupon();
  
  const addPickToCoupon = useAddPickToCoupon();
  const removePickFromCoupon = useRemovePickFromCoupon();
  
  const [selectedCoupon, setSelectedCoupon] = useState<CouponWithPicks | null>(null);
  const [showAddPick, setShowAddPick] = useState(false);

  const handleDelete = async (id: string) => {
    if (confirm(t('admin.deleteCouponConfirm', 'Are you sure you want to delete this coupon?'))) {
      await deleteCoupon.mutateAsync(id);
    }
  };

  const handleAddPick = async (pickId: string) => {
    if (selectedCoupon) {
      await addPickToCoupon.mutateAsync({ couponId: selectedCoupon.id, pickId });
      setShowAddPick(false);
    }
  };

  const handleRemovePick = async (couponId: string, pickId: string) => {
    await removePickFromCoupon.mutateAsync({ couponId, pickId });
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-500/10 text-amber-600',
    won: 'bg-green-500/10 text-green-600',
    lost: 'bg-red-500/10 text-red-600',
    void: 'bg-gray-500/10 text-gray-600',
  };

  const pickStatusConfig = {
    pending: { icon: Clock, color: 'text-amber-500' },
    won: { icon: CheckCircle2, color: 'text-green-500' },
    lost: { icon: XCircle, color: 'text-red-500' },
    void: { icon: Ban, color: 'text-gray-500' },
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('common.loading')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-8">
          <AlertCircle className="h-8 w-8 text-destructive mb-2" />
          <p className="text-muted-foreground">{t('picks.loadError')}</p>
        </CardContent>
      </Card>
    );
  }

  const availablePicks = allPicks?.filter(
    pick => !selectedCoupon?.picks.some(p => p.id === pick.id)
  ) || [];

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket className="h-5 w-5" />
            {t('admin.couponsList', 'Gestion des coupons')} ({coupons?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!coupons || coupons.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {t('admin.noCouponsAdmin', 'Aucun coupon. Créez-en un avec le formulaire ci-dessus.')}
            </p>
          ) : (
            <div className="space-y-4">
              {coupons.map((coupon) => (
                <div key={coupon.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">{coupon.name}</h3>
                      <Badge className={statusColors[computeCouponStatus(coupon)] || ''}>
                        {t(`coupons.${computeCouponStatus(coupon)}`)}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {t('coupons.totalOdds')}: <span className="font-bold text-primary">{coupon.total_odds.toFixed(2)}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          setSelectedCoupon(coupon);
                          setShowAddPick(true);
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(coupon.id)}
                        disabled={deleteCoupon.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>

                  {coupon.description && (
                    <p className="text-sm text-muted-foreground mb-3">{coupon.description}</p>
                  )}

                  <div className="space-y-2">
                    {coupon.picks.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-2">
                        {t('coupons.noPicks')}
                      </p>
                    ) : (
                      coupon.picks.map((pick) => {
                        const StatusIcon = pickStatusConfig[pick.status].icon;
                        return (
                          <div 
                            key={pick.id} 
                            className="flex items-center justify-between p-2 bg-muted/50 rounded-lg"
                          >
                            <div className="flex items-center gap-3">
                              <StatusIcon className={`h-4 w-4 ${pickStatusConfig[pick.status].color}`} />
                              <div>
                                <span className="text-sm font-medium">
                                  {pick.home_team} vs {pick.away_team}
                                </span>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <span>{pick.league}</span>
                                  <span>•</span>
                                  <span>{pick.bet_type}</span>
                                  <span>•</span>
                                  <span className="font-semibold">{pick.odds.toFixed(2)}</span>
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemovePick(coupon.id, pick.id)}
                              disabled={removePickFromCoupon.isPending}
                            >
                              <X className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showAddPick} onOpenChange={setShowAddPick}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" />
              {t('admin.addPickToCoupon', 'Add a pick to')} "{selectedCoupon?.name}"
            </DialogTitle>
          </DialogHeader>
          
          {availablePicks.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {t('admin.noAvailablePicks', 'All picks are already in this coupon or no picks available.')}
            </p>
          ) : (
            <div className="space-y-2">
              {availablePicks.map((pick) => (
                <div 
                  key={pick.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="capitalize text-xs">
                        {pick.sport}
                      </Badge>
                      <span className="font-medium">
                        {pick.home_team} vs {pick.away_team}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>{pick.league}</span>
                      <span>•</span>
                      <span>{format(new Date(pick.match_date), 'dd/MM/yyyy HH:mm', { locale: dateLocale })}</span>
                      <span>•</span>
                      <span>{pick.bet_type}</span>
                      <span>•</span>
                      <span className="font-semibold text-primary">{pick.odds.toFixed(2)}</span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAddPick(pick.id)}
                    disabled={addPickToCoupon.isPending}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    {t('admin.add', 'Ajouter')}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
