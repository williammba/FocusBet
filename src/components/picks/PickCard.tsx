import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pick } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites';
import { Star, Calendar, TrendingUp, Info } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface PickCardProps {
  pick: Pick;
  showFavoriteButton?: boolean;
}

export const PickCard = ({ pick, showFavoriteButton = true }: PickCardProps) => {
  const { user } = useAuth();
  const { data: favorites = [] } = useFavorites();
  const { mutate: toggleFavorite, isPending } = useToggleFavorite();

  const isFavorite = favorites.includes(pick.id);

  const confidenceColors = {
    low: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
    medium: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    high: 'bg-green-500/10 text-green-600 border-green-500/20',
  };

  const confidenceLabels = {
    low: 'Confiance Faible',
    medium: 'Confiance Moyenne',
    high: 'Confiance Élevée',
  };

  const statusColors = {
    pending: 'bg-muted text-muted-foreground',
    won: 'bg-green-500/10 text-green-600',
    lost: 'bg-red-500/10 text-red-600',
    void: 'bg-gray-500/10 text-gray-600',
  };

  const statusLabels = {
    pending: 'En attente',
    won: 'Gagné ✓',
    lost: 'Perdu ✗',
    void: 'Annulé',
  };

  const handleToggleFavorite = () => {
    if (!user) return;
    toggleFavorite({ pickId: pick.id, isFavorite });
  };

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1">
      <CardContent className="p-0">
        {/* Header with league and date */}
        <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-3">
          <Badge variant="outline" className="font-medium">
            {pick.league}
          </Badge>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {format(new Date(pick.match_date), 'PPP à HH:mm', { locale: fr })}
          </div>
        </div>

        {/* Teams */}
        <div className="px-4 py-5">
          <div className="flex items-center justify-center gap-4 text-lg font-semibold">
            <span className="text-right flex-1">{pick.home_team}</span>
            <span className="text-muted-foreground text-sm font-normal">vs</span>
            <span className="text-left flex-1">{pick.away_team}</span>
          </div>
        </div>

        {/* Bet info */}
        <div className="border-t bg-muted/20 px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="font-semibold text-primary">{pick.bet_type}</span>
              </div>
              <div className="rounded-lg bg-accent/20 px-3 py-1.5">
                <span className="font-bold text-accent-foreground">@ {pick.odds.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={confidenceColors[pick.confidence]} variant="outline">
                {confidenceLabels[pick.confidence]}
              </Badge>
              <Badge className={statusColors[pick.status]}>
                {statusLabels[pick.status]}
              </Badge>
            </div>
          </div>

          {/* Analysis */}
          {pick.analysis && (
            <div className="mt-4 flex gap-2 rounded-lg bg-muted/50 p-3">
              <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">{pick.analysis}</p>
            </div>
          )}

          {/* Favorite button */}
          {showFavoriteButton && user && (
            <div className="mt-4 flex justify-end">
              <Button
                variant={isFavorite ? 'default' : 'outline'}
                size="sm"
                onClick={handleToggleFavorite}
                disabled={isPending}
                className="gap-2"
              >
                <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                {isFavorite ? 'Dans vos favoris' : 'Ajouter aux favoris'}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
