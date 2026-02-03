import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CouponWithPicks, Pick } from '@/types/database';
import { Trophy, DollarSign, Clock, CheckCircle2, XCircle, Ban } from 'lucide-react';
import { format, Locale } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

interface CouponCardProps {
  coupon: CouponWithPicks;
}

const CouponPickItem = ({ pick, locale }: { pick: Pick; locale: Locale }) => {
  const { t } = useTranslation();
  const matchDate = new Date(pick.match_date);
  
  const statusConfig = {
    pending: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    won: { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' },
    lost: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
    void: { icon: Ban, color: 'text-gray-500', bg: 'bg-gray-500/10' },
  };

  const status = statusConfig[pick.status];
  const StatusIcon = status.icon;

  return (
    <div className={`flex items-center justify-between py-2 sm:py-3 px-2.5 sm:px-4 rounded-lg ${status.bg} border-l-4 ${
      pick.status === 'won' ? 'border-l-success' :
      pick.status === 'lost' ? 'border-l-destructive' :
      pick.status === 'void' ? 'border-l-muted-foreground' : 'border-l-warning'
    }`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
          <span className="text-[10px] sm:text-xs font-medium text-muted-foreground truncate">{pick.league}</span>
          <span className="text-[10px] sm:text-xs text-muted-foreground shrink-0">
            {format(matchDate, 'dd/MM HH:mm', { locale })}
          </span>
        </div>
        <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
          <span className="font-semibold text-xs sm:text-sm truncate max-w-[100px] sm:max-w-none">{pick.home_team}</span>
          <span className="text-muted-foreground text-[10px] sm:text-xs shrink-0">vs</span>
          <span className="font-semibold text-xs sm:text-sm truncate max-w-[100px] sm:max-w-none">{pick.away_team}</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 sm:mt-1">
          <Badge variant="outline" className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0">
            {pick.bet_type}
          </Badge>
          <span className="text-[10px] sm:text-xs font-bold text-primary">{pick.odds.toFixed(2)}</span>
        </div>
      </div>
      <StatusIcon className={`h-5 w-5 sm:h-6 sm:w-6 shrink-0 ${status.color}`} />
    </div>
  );
};

export const CouponCard = ({ coupon }: CouponCardProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'fr' ? fr : enUS;

  const statusConfig = {
    active: { label: t('coupons.active'), bg: 'bg-primary', text: 'text-primary-foreground' },
    won: { label: t('coupons.won'), bg: 'bg-success', text: 'text-success-foreground' },
    lost: { label: t('coupons.lost'), bg: 'bg-destructive', text: 'text-destructive-foreground' },
    void: { label: t('coupons.void'), bg: 'bg-muted', text: 'text-muted-foreground' },
  };

  const status = statusConfig[coupon.status];

  // Calculate won/total
  const wonCount = coupon.picks.filter(p => p.status === 'won').length;
  const totalCount = coupon.picks.length;

  return (
    <Card className="overflow-hidden bg-card rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
      {/* Header - Style 1xBet */}
      <div className="bg-gradient-to-r from-primary/20 via-primary/10 to-transparent p-3 sm:p-4">
        <div className="flex items-center justify-between mb-1 sm:mb-2 gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Trophy className="h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
            <h3 className="font-bold text-base sm:text-lg truncate">{coupon.name}</h3>
          </div>
          <Badge className={`${status.bg} ${status.text} shrink-0 text-xs`}>
            {status.label}
          </Badge>
        </div>
        {coupon.description && (
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">{coupon.description}</p>
        )}
      </div>

      {/* Picks List */}
      <div className="p-2 sm:p-4 space-y-1.5 sm:space-y-2">
        {coupon.picks.length === 0 ? (
          <p className="text-center text-muted-foreground py-4 text-sm">
            {t('coupons.noPicks')}
          </p>
        ) : (
          coupon.picks.map((pick) => (
            <CouponPickItem key={pick.id} pick={pick} locale={dateLocale} />
          ))
        )}
      </div>

      {/* Footer - Total Odds */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between px-3 sm:px-4 py-2 sm:py-3 bg-muted/50 border-t gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-xs sm:text-sm text-muted-foreground">{t('coupons.progress')}:</span>
          <span className="font-semibold text-sm sm:text-base">{wonCount}/{totalCount}</span>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 bg-primary/20 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg">
          <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          <span className="text-xs sm:text-sm text-muted-foreground">{t('coupons.totalOdds')}:</span>
          <span className="font-bold text-base sm:text-lg text-primary">{coupon.total_odds.toFixed(2)}</span>
        </div>
      </div>
    </Card>
  );
};
