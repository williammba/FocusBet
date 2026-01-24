import { usePicks } from '@/hooks/usePicks';
import { PickCard } from './PickCard';
import { SportType } from '@/types/database';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Calendar } from 'lucide-react';

interface PicksListProps {
  sport: SportType;
}

export const PicksList = ({ sport }: PicksListProps) => {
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
        <h3 className="text-lg font-semibold">Erreur de chargement</h3>
        <p className="text-muted-foreground">Impossible de charger les pronostics.</p>
      </div>
    );
  }

  if (!picks || picks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold">Aucun pronostic disponible</h3>
        <p className="text-muted-foreground">
          Les pronostics {sport === 'football' ? 'de football' : 'de basketball'} seront bientôt disponibles.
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
