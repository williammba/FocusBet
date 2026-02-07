import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Pick } from '@/types/database';
import { useAuth } from '@/contexts/AuthContext';
import { useFavorites, useToggleFavorite } from '@/hooks/useFavorites';
import { Star, Clock, Trophy, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { useState } from 'react';

interface PickCardProps {
  pick: Pick;
  showFavoriteButton?: boolean;
}

export const PickCard = ({ pick, showFavoriteButton = true }: PickCardProps) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { data: favorites = [] } = useFavorites();
  const { mutate: toggleFavorite, isPending } = useToggleFavorite();
  const [showAnalysis, setShowAnalysis] = useState(false);

  const isFavorite = favorites.includes(pick.id);
  const dateLocale = i18n.language === 'fr' ? fr : enUS;

  const statusConfig = {
    pending: { labelKey: 'admin.pending', className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
    won: { labelKey: 'admin.won', className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30', suffix: ' ✓' },
    lost: { labelKey: 'admin.lost', className: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30', suffix: ' ✗' },
    void: { labelKey: 'admin.void', className: 'bg-muted text-muted-foreground border-border' },
  };

  const getConfidenceColor = (value: number) => {
    if (value >= 70) return 'bg-emerald-500';
    if (value >= 40) return 'bg-blue-500';
    return 'bg-amber-500';
  };

  const getConfidenceTextColor = (value: number) => {
    if (value >= 70) return 'text-emerald-500';
    if (value >= 40) return 'text-blue-500';
    return 'text-amber-500';
  };

  const sportConfig = {
    football: { accent: 'text-emerald-500', icon: '⚽', barColor: 'bg-emerald-500' },
    basketball: { accent: 'text-orange-500', icon: '🏀', barColor: 'bg-orange-500' },
  };

  const sport = sportConfig[pick.sport];
  const status = statusConfig[pick.status];

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) return;
    toggleFavorite({ pickId: pick.id, isFavorite });
  };

  const matchDate = new Date(pick.match_date);

  return (
    <Card className="overflow-hidden rounded-2xl border-border/50 shadow-md hover:shadow-lg transition-all duration-300 bg-card">
      {/* Sport accent bar */}
      <div className={`h-1 ${sport.barColor}`} />

      {/* Header: League + Date + Favorite */}
      <div className="flex items-center justify-between px-3 sm:px-4 pt-3 pb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base sm:text-lg shrink-0">{sport.icon}</span>
          <span className={`font-semibold text-xs sm:text-sm uppercase tracking-wide truncate ${sport.accent}`}>
            {pick.league}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 text-muted-foreground text-[10px] sm:text-xs">
            <Clock className="h-3 w-3" />
            <span>{format(matchDate, 'dd/MM · HH:mm', { locale: dateLocale })}</span>
          </div>
          {showFavoriteButton && user && (
            <button
              onClick={handleToggleFavorite}
              disabled={isPending}
              className="transition-transform hover:scale-110 disabled:opacity-50"
              aria-label={isFavorite ? t('picks.removeFromFavorites') : t('picks.addToFavorites')}
            >
              <Star
                className={`h-5 w-5 transition-colors ${
                  isFavorite
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-muted-foreground hover:text-amber-400'
                }`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Teams */}
      <div className="px-3 sm:px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex-1 font-bold text-sm sm:text-lg truncate">{pick.home_team}</span>
          <span className="text-muted-foreground font-normal text-[10px] sm:text-xs shrink-0">vs</span>
          <span className="flex-1 text-right font-bold text-sm sm:text-lg truncate">{pick.away_team}</span>
        </div>
      </div>

      {/* Info row: Bet type + Odds + Status */}
      <div className="flex items-center justify-between px-3 sm:px-4 pb-2.5">
        <Badge variant="outline" className="text-[10px] sm:text-xs font-medium border-primary/30 h-6 px-2 shrink-0">
          {pick.bet_type}
        </Badge>
        <div className="flex items-center gap-1 bg-primary/10 px-2 py-0.5 rounded-md shrink-0">
          <Zap className="h-3 w-3 text-primary" />
          <span className="font-black text-xs sm:text-sm text-primary">{pick.odds.toFixed(2)}</span>
        </div>
        <Badge variant="outline" className={`text-[10px] sm:text-xs font-semibold shrink-0 ${status.className}`}>
          {t(status.labelKey)}{'suffix' in status ? status.suffix : ''}
        </Badge>
      </div>

      {/* Footer: Confidence + Analysis toggle */}
      <div className="mx-3 sm:mx-4 mb-3 p-2.5 rounded-xl bg-muted/40 border border-border/50">
        <div className="flex items-center justify-between">
          {/* Confidence */}
          <div className="flex items-center gap-2 flex-1">
            <Trophy className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-[10px] sm:text-xs text-muted-foreground">{t('picks.confidence')}</span>
            <div className="flex-1 max-w-[80px] sm:max-w-[100px] h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${getConfidenceColor(pick.confidence)}`}
                style={{ width: `${pick.confidence}%` }}
              />
            </div>
            <span className={`text-[10px] sm:text-xs font-bold ${getConfidenceTextColor(pick.confidence)}`}>
              {pick.confidence}%
            </span>
          </div>

          {/* Analysis toggle */}
          {pick.analysis && (
            <button
              onClick={() => setShowAnalysis(!showAnalysis)}
              className="flex items-center gap-0.5 text-[10px] sm:text-xs text-primary font-medium hover:underline"
            >
              {showAnalysis ? t('picks.hideAnalysis', 'Masquer') : t('picks.showAnalysis', 'Analyse')}
              {showAnalysis ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
        </div>

        {/* Analysis content */}
        {showAnalysis && pick.analysis && (
          <div className="mt-2 pt-2 border-t border-border/50 text-xs sm:text-sm text-muted-foreground leading-relaxed animate-fade-in">
            {pick.analysis}
          </div>
        )}
      </div>
    </Card>
  );
};
