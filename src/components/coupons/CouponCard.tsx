import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CouponWithPicks, Pick } from '@/types/database';
import { Trophy, DollarSign, Clock, CheckCircle2, XCircle, Ban, TrendingUp, Zap } from 'lucide-react';
import { computeCouponStatus } from '@/lib/couponUtils';
import { format, Locale } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

interface CouponCardProps {
  coupon: CouponWithPicks;
}

const CouponPickItem = ({ pick, locale, isEn }: { pick: Pick; locale: Locale; isEn: boolean }) => {
  const matchDate = new Date(pick.match_date);

  const statusConfig = {
    pending: { icon: Clock, color: 'text-amber-500', border: 'border-l-amber-500' },
    won: { icon: CheckCircle2, color: 'text-emerald-500', border: 'border-l-emerald-500' },
    lost: { icon: XCircle, color: 'text-red-500', border: 'border-l-red-500' },
    void: { icon: Ban, color: 'text-muted-foreground', border: 'border-l-muted-foreground' },
  };

  const status = statusConfig[pick.status];
  const StatusIcon = status.icon;

  return (
    <div className={`flex items-center justify-between py-2.5 px-3 rounded-lg bg-muted/40 border-l-[3px] ${status.border} transition-all hover:bg-muted/70`}>
      <div className="flex-1 min-w-0 mr-2">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] sm:text-xs font-semibold text-primary/80 uppercase tracking-wide truncate">
            {pick.league}
          </span>
          <span className="text-[10px] sm:text-xs text-muted-foreground shrink-0">
            {format(matchDate, 'dd/MM · HH:mm', { locale })}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold">
          <span className="truncate max-w-[90px] sm:max-w-none">{pick.home_team}</span>
          <span className="text-muted-foreground font-normal text-[10px]">vs</span>
          <span className="truncate max-w-[90px] sm:max-w-none">{pick.away_team}</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="outline" className="text-[10px] sm:text-xs px-1.5 py-0 h-5 font-medium border-primary/30 text-foreground">
            {isEn && pick.bet_type_en ? pick.bet_type_en : pick.bet_type}
          </Badge>
          <span className="text-[10px] sm:text-xs font-bold text-accent">{pick.odds.toFixed(2)}</span>
        </div>
      </div>
      <div className={`flex items-center justify-center w-8 h-8 rounded-full bg-background/60 ${status.color}`}>
        <StatusIcon className="h-4 w-4" />
      </div>
    </div>
  );
};

export const CouponCard = ({ coupon }: CouponCardProps) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const dateLocale = i18n.language === 'fr' ? fr : enUS;

  const computedStatus = computeCouponStatus(coupon);

  const statusConfig = {
    won: { label: t('coupons.won'), className: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
    lost: { label: t('coupons.lost'), className: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30' },
    void: { label: t('coupons.void'), className: 'bg-muted text-muted-foreground border-border' },
    pending: { label: t('coupons.pending', 'En cours'), className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  };

  const status = statusConfig[computedStatus];
  const resolvedCount = coupon.picks.filter(p => p.status !== 'pending').length;
  const totalCount = coupon.picks.length;
  const progressPercent = totalCount > 0 ? (resolvedCount / totalCount) * 100 : 0;

  return (
    <Card className="overflow-hidden rounded-2xl border-border/50 shadow-md hover:shadow-lg transition-all duration-300 bg-card">
      {/* Header */}
      <div className="relative p-4 pb-3">
        {/* Decorative accent line */}
        <div className="absolute top-0 left-0 right-0 h-1 gradient-sports" />
        
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary/15 shrink-0">
              <Trophy className="h-4.5 w-4.5 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-sm sm:text-base truncate">
                {isEn && coupon.name_en ? coupon.name_en : coupon.name}
              </h3>
              {(isEn ? coupon.description_en || coupon.description : coupon.description) && (
                <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                  {isEn && coupon.description_en ? coupon.description_en : coupon.description}
                </p>
              )}
            </div>
          </div>
          <Badge variant="outline" className={`shrink-0 text-[10px] sm:text-xs font-semibold ${status.className}`}>
            {status.label}
          </Badge>
        </div>
      </div>

      {/* Picks List */}
      <div className="px-3 sm:px-4 pb-2 space-y-1.5">
        {coupon.picks.length === 0 ? (
          <p className="text-center text-muted-foreground py-6 text-sm">
            {t('coupons.noPicks')}
          </p>
        ) : (
          coupon.picks.map((pick) => (
            <CouponPickItem key={pick.id} pick={pick} locale={dateLocale} isEn={isEn} />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mx-3 sm:mx-4 mb-3 sm:mb-4 mt-2 p-3 rounded-xl bg-muted/50 border border-border/50">
        <div className="flex items-center justify-between gap-3">
          {/* Progress */}
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{t('coupons.progress')}</span>
              <span className="font-bold text-sm">{resolvedCount}/{totalCount}</span>
            </div>
            {/* Mini progress bar */}
            {totalCount > 0 && (
              <div className="hidden sm:block w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
          </div>

          {/* Total Odds */}
          <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-lg">
            <Zap className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs text-muted-foreground">{t('coupons.totalOdds')}</span>
            <span className="font-black text-sm sm:text-base text-primary">{coupon.total_odds.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
