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
    <div className={`flex items-center justify-between py-3 px-4 rounded-lg ${status.bg} border-l-4 ${
      pick.status === 'won' ? 'border-l-green-500' :
      pick.status === 'lost' ? 'border-l-red-500' :
      pick.status === 'void' ? 'border-l-gray-500' : 'border-l-amber-500'
    }`}>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-muted-foreground">{pick.league}</span>
          <span className="text-xs text-muted-foreground">
            {format(matchDate, 'dd/MM HH:mm', { locale })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm">{pick.home_team}</span>
          <span className="text-muted-foreground text-xs">vs</span>
          <span className="font-semibold text-sm">{pick.away_team}</span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="outline" className="text-xs">
            {pick.bet_type}
          </Badge>
          <span className="text-xs font-bold text-primary">{pick.odds.toFixed(2)}</span>
        </div>
      </div>
      <StatusIcon className={`h-6 w-6 ${status.color}`} />
    </div>
  );
};

export const CouponCard = ({ coupon }: CouponCardProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'fr' ? fr : enUS;

  const statusConfig = {
    active: { label: t('coupons.active'), bg: 'bg-primary', text: 'text-primary-foreground' },
    won: { label: t('coupons.won'), bg: 'bg-green-500', text: 'text-white' },
    lost: { label: t('coupons.lost'), bg: 'bg-red-500', text: 'text-white' },
    void: { label: t('coupons.void'), bg: 'bg-gray-500', text: 'text-white' },
  };

  const status = statusConfig[coupon.status];

  // Calculate won/total
  const wonCount = coupon.picks.filter(p => p.status === 'won').length;
  const totalCount = coupon.picks.length;

  return (
    <Card className="overflow-hidden bg-card rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
      {/* Header - Style 1xBet */}
      <div className="bg-gradient-to-r from-primary/20 via-primary/10 to-transparent p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-lg">{coupon.name}</h3>
          </div>
          <Badge className={`${status.bg} ${status.text}`}>
            {status.label}
          </Badge>
        </div>
        {coupon.description && (
          <p className="text-sm text-muted-foreground">{coupon.description}</p>
        )}
      </div>

      {/* Picks List */}
      <div className="p-4 space-y-2">
        {coupon.picks.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">
            {t('coupons.noPicks')}
          </p>
        ) : (
          coupon.picks.map((pick) => (
            <CouponPickItem key={pick.id} pick={pick} locale={dateLocale} />
          ))
        )}
      </div>

      {/* Footer - Total Odds */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-t">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{t('coupons.progress')}:</span>
          <span className="font-semibold">{wonCount}/{totalCount}</span>
        </div>
        <div className="flex items-center gap-2 bg-primary/20 px-4 py-2 rounded-lg">
          <DollarSign className="h-5 w-5 text-primary" />
          <span className="text-sm text-muted-foreground">{t('coupons.totalOdds')}:</span>
          <span className="font-bold text-lg text-primary">{coupon.total_odds.toFixed(2)}</span>
        </div>
      </div>
    </Card>
  );
};
