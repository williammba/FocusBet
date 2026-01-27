import { useTranslation } from 'react-i18next';
import { usePicks } from '@/hooks/usePicks';
import { PickCard } from './PickCard';
import { SportType } from '@/types/database';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Calendar } from 'lucide-react';

interface PicksListProps {
  sport: SportType;
}

export const PicksList = ({ sport }: PicksListProps) => {
  const { t } = useTranslation();
  const { data: picks, isLoading, error } = usePicks(sport);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-semibold">{t('picks.loadError')}</h3>
        <p className="text-muted-foreground">{t('picks.loadErrorDesc')}</p>
      </div>
    );
  }

  if (!picks || picks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold">{t('picks.noPicksAvailable')}</h3>
        <p className="text-muted-foreground">
          {sport === 'football' ? t('picks.noFootballPicks') : t('picks.noBasketballPicks')}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {picks.map((pick) => (
        <PickCard key={pick.id} pick={pick} />
      ))}
    </div>
  );
};
