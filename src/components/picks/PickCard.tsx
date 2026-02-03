import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Pick } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites';
import { Star, Clock, Trophy, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

interface PickCardProps {
  pick: Pick;
  showFavoriteButton?: boolean;
}

export const PickCard = ({ pick, showFavoriteButton = true }: PickCardProps) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { data: favorites = [] } = useFavorites();
  const { mutate: toggleFavorite, isPending } = useToggleFavorite();

  const isFavorite = favorites.includes(pick.id);
  const dateLocale = i18n.language === 'fr' ? fr : enUS;

  const statusConfig = {
    pending: { labelKey: 'admin.pending', bg: 'bg-amber-400', text: 'text-amber-950' },
    won: { labelKey: 'admin.won', bg: 'bg-success', text: 'text-success-foreground', suffix: ' ✓' },
    lost: { labelKey: 'admin.lost', bg: 'bg-destructive', text: 'text-destructive-foreground', suffix: ' ✗' },
    void: { labelKey: 'admin.void', bg: 'bg-muted', text: 'text-muted-foreground' },
  };

  const confidenceConfig = {
    low: { labelKey: 'picks.confidenceLow', bars: 1, color: 'bg-warning' },
    medium: { labelKey: 'picks.confidenceMedium', bars: 2, color: 'bg-info' },
    high: { labelKey: 'picks.confidenceHigh', bars: 3, color: 'bg-success' },
  };

  const sportConfig = {
    football: {
      gradient: 'from-football/10 via-transparent to-transparent',
      accent: 'text-football',
      border: 'border-l-4 border-l-football',
      icon: '⚽',
    },
    basketball: {
      gradient: 'from-basketball/10 via-transparent to-transparent',
      accent: 'text-basketball',
      border: 'border-l-4 border-l-basketball',
      icon: '🏀',
    },
  };

  const sport = sportConfig[pick.sport];
  const confidence = confidenceConfig[pick.confidence];
  const status = statusConfig[pick.status];
  
  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    toggleFavorite({ pickId: pick.id, isFavorite });
  };

  const matchDate = new Date(pick.match_date);

  return (
    <Card className={`group overflow-hidden bg-gradient-to-br ${sport.gradient} bg-card rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${sport.border}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 sm:px-4 pt-3 sm:pt-4 pb-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="text-lg sm:text-xl shrink-0">{sport.icon}</span>
          <Trophy className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500 shrink-0" />
          <span className={`font-semibold text-sm sm:text-base truncate ${sport.accent}`}>{pick.league}</span>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm text-muted-foreground">
            <span className="bg-destructive text-destructive-foreground text-[10px] sm:text-xs px-1 sm:px-1.5 py-0.5 rounded font-medium">
              {format(matchDate, 'dd/MM', { locale: dateLocale })}
            </span>
            <span className="flex items-center gap-0.5 sm:gap-1">
              <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
              {format(matchDate, 'HH:mm')}
            </span>
          </div>
          
          {showFavoriteButton && user && (
            <button
              onClick={handleToggleFavorite}
              disabled={isPending}
              className="transition-transform hover:scale-110 disabled:opacity-50"
              aria-label={isFavorite ? t('picks.removeFromFavorites') : t('picks.addToFavorites')}
            >
              <Star 
                className={`h-5 w-5 sm:h-6 sm:w-6 transition-colors ${
                  isFavorite 
                    ? 'fill-amber-400 text-amber-400' 
                    : 'text-amber-400 hover:fill-amber-400/50'
                }`} 
              />
            </button>
          )}
        </div>
      </div>

      {/* Teams */}
      <div className="px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between text-sm sm:text-lg font-bold gap-1">
          <span className="flex-1 text-foreground truncate">{pick.home_team}</span>
          <span className="px-2 sm:px-4 text-muted-foreground font-normal text-xs sm:text-base shrink-0">vs</span>
          <span className="flex-1 text-right text-foreground truncate">{pick.away_team}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-3 sm:px-4 pb-3 gap-2 sm:gap-3">
        {/* Odds */}
        <div className="flex items-center gap-1 sm:gap-1.5 bg-amber-500/20 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg shrink-0">
          <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500" />
          <span className="font-bold text-sm sm:text-base text-foreground">{pick.odds.toFixed(2)}</span>
        </div>

        {/* Bet Type */}
        <div className="flex-1 text-center px-2 sm:px-3 py-1.5 sm:py-2 border border-border rounded-lg min-w-0">
          <span className="font-medium text-foreground text-xs sm:text-sm truncate block">{pick.bet_type}</span>
        </div>

        {/* Status */}
        <div className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg shrink-0 ${status.bg}`}>
          <span className={`font-semibold text-xs sm:text-sm ${status.text}`}>
            {t(status.labelKey)}{'suffix' in status ? status.suffix : ''}
          </span>
        </div>
      </div>

      {/* Confidence Indicator */}
      <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 pb-3 sm:pb-4">
        <span className="text-[10px] sm:text-xs text-muted-foreground font-medium">{t('picks.confidence')}:</span>
        <div className="flex items-center gap-0.5 sm:gap-1">
          {[1, 2, 3].map((bar) => (
            <div
              key={bar}
              className={`h-2.5 sm:h-3 w-4 sm:w-6 rounded-sm transition-all ${
                bar <= confidence.bars 
                  ? confidence.color 
                  : 'bg-muted'
              }`}
            />
          ))}
        </div>
        <span className={`text-[10px] sm:text-xs font-semibold ${
          pick.confidence === 'high' ? 'text-success' :
          pick.confidence === 'medium' ? 'text-info' : 'text-warning'
        }`}>
          {t(confidence.labelKey)}
        </span>
      </div>

      {/* Analysis (collapsible) */}
      {pick.analysis && (
        <div className="px-3 sm:px-4 pb-3 sm:pb-4">
          <div className="bg-muted/50 rounded-lg p-2 sm:p-3 text-xs sm:text-sm text-muted-foreground">
            {pick.analysis}
          </div>
        </div>
      )}
    </Card>
  );
};
