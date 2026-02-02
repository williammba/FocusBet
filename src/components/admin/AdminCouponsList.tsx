import { useState } from 'react';
import { useCoupons, useDeleteCoupon, useUpdateCoupon, useAddPickToCoupon, useRemovePickFromCoupon } from '@/hooks/useCoupons';
import { usePicks } from '@/hooks/usePicks';
import { CouponWithPicks, Pick } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Trash2, AlertCircle, Ticket, Plus, X, CheckCircle2, XCircle, Clock, Ban, Settings2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const AdminCouponsList = () => {
  const { data: coupons, isLoading, error } = useCoupons();
  const { data: allPicks } = usePicks();
  const deleteCoupon = useDeleteCoupon();
  const updateCoupon = useUpdateCoupon();
  const addPickToCoupon = useAddPickToCoupon();
  const removePickFromCoupon = useRemovePickFromCoupon();
  
  const [selectedCoupon, setSelectedCoupon] = useState<CouponWithPicks | null>(null);
  const [showAddPick, setShowAddPick] = useState(false);

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce coupon ?')) {
      await deleteCoupon.mutateAsync(id);
    }
  };

  const handleStatusChange = async (couponId: string, newStatus: string) => {
    await updateCoupon.mutateAsync({ 
      id: couponId, 
      status: newStatus as 'active' | 'won' | 'lost' | 'void' 
    });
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

  const statusColors = {
    active: 'bg-primary/10 text-primary',
    won: 'bg-green-500/10 text-green-600',
    lost: 'bg-red-500/10 text-red-600',
    void: 'bg-gray-500/10 text-gray-600',
  };

  const statusLabels = {
    active: 'Actif',
    won: 'Gagné',
    lost: 'Perdu',
    void: 'Annulé',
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
          <CardTitle>Chargement...</CardTitle>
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
          <p className="text-muted-foreground">Erreur lors du chargement des coupons</p>
        </CardContent>
      </Card>
    );
  }

  // Get picks not in the selected coupon
  const availablePicks = allPicks?.filter(
    pick => !selectedCoupon?.picks.some(p => p.id === pick.id)
  ) || [];

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket className="h-5 w-5" />
            Gestion des coupons ({coupons?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!coupons || coupons.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Aucun coupon. Créez-en un avec le formulaire ci-dessus.
            </p>
          ) : (
            <div className="space-y-4">
              {coupons.map((coupon) => (
                <div key={coupon.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">{coupon.name}</h3>
                      <Badge className={statusColors[coupon.status]}>
                        {statusLabels[coupon.status]}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        Cote totale: <span className="font-bold text-primary">{coupon.total_odds.toFixed(2)}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Select 
                        value={coupon.status} 
                        onValueChange={(value) => handleStatusChange(coupon.id, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Actif</SelectItem>
                          <SelectItem value="won">Gagné</SelectItem>
                          <SelectItem value="lost">Perdu</SelectItem>
                          <SelectItem value="void">Annulé</SelectItem>
                        </SelectContent>
                      </Select>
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

                  {/* Picks in coupon */}
                  <div className="space-y-2">
                    {coupon.picks.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-2">
                        Aucun match dans ce coupon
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

      {/* Add Pick Dialog */}
      <Dialog open={showAddPick} onOpenChange={setShowAddPick}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5" />
              Ajouter un match à "{selectedCoupon?.name}"
            </DialogTitle>
          </DialogHeader>
          
          {availablePicks.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Tous les matchs sont déjà dans ce coupon ou aucun match disponible.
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
                      <span>{format(new Date(pick.match_date), 'dd/MM/yyyy HH:mm', { locale: fr })}</span>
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
                    Ajouter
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
