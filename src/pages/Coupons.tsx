import { useTranslation } from 'react-i18next';
import { Navbar } from '@/components/layout/Navbar';
import { BottomNav } from '@/components/layout/BottomNav';
import { CouponCard } from '@/components/coupons/CouponCard';
import { useActiveCoupons } from '@/hooks/useCoupons';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle } from 'lucide-react';
import ticketIcon from '@/assets/icons/ticket.jpg';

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
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="mb-4 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-primary/20 shrink-0 overflow-hidden">
              <img src={ticketIcon} alt="Coupons" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-3xl font-bold truncate">{t('coupons.title')}</h1>
              <p className="text-sm sm:text-base text-muted-foreground line-clamp-2">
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
            <img src={ticketIcon} alt="Coupons" className="h-12 w-12 rounded-full object-cover mb-4" />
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
