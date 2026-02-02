import { useTranslation } from 'react-i18next';
import { Navbar } from '@/components/layout/Navbar';
import { BottomNav } from '@/components/layout/BottomNav';
import { CouponCard } from '@/components/coupons/CouponCard';
import { useActiveCoupons } from '@/hooks/useCoupons';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { Ticket, AlertCircle } from 'lucide-react';

const Coupons = () => {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const { data: coupons, isLoading, error } = useActiveCoupons();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-lg" />
            ))}
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/20">
              <Ticket className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{t('coupons.title')}</h1>
              <p className="text-muted-foreground">
                {t('coupons.description')}
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="text-lg font-semibold">{t('picks.loadError')}</h3>
            <p className="text-muted-foreground">{t('picks.loadErrorDesc')}</p>
          </div>
        ) : !coupons || coupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Ticket className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">{t('coupons.noCoupons')}</h3>
            <p className="text-muted-foreground">
              {t('coupons.noCouponsDesc')}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {coupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} />
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
};

export default Coupons;
