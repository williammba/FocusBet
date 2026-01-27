import { useTranslation } from 'react-i18next';
import { Navbar } from '@/components/layout/Navbar';
import { BottomNav } from '@/components/layout/BottomNav';
import { PickCard } from '@/components/picks/PickCard';
import { useFavoritePicks } from '@/hooks/useFavorites';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, AlertCircle } from 'lucide-react';

const Favoris = () => {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const { data: picks, isLoading, error } = useFavoritePicks();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full rounded-lg" />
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
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20">
              <Star className="h-6 w-6 text-accent fill-accent" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{t('favorites.title')}</h1>
              <p className="text-muted-foreground">
                {t('favorites.description')}
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="text-lg font-semibold">{t('picks.loadError')}</h3>
            <p className="text-muted-foreground">{t('picks.loadErrorDesc')}</p>
          </div>
        ) : !picks || picks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Star className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">{t('favorites.noFavorites')}</h3>
            <p className="text-muted-foreground">
              {t('favorites.noFavoritesDesc')}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {picks.map((pick) => (
              <PickCard key={pick.id} pick={pick} />
            ))}
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  );
};

export default Favoris;
