import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

// Import realistic icons
import footballIcon from '@/assets/icons/football.jpg';
import basketballIcon from '@/assets/icons/basketball.jpg';
import ticketIcon from '@/assets/icons/ticket.jpg';

interface NavIconProps {
  src: string;
  alt: string;
  isActive: boolean;
}

const NavIcon = ({ src, alt, isActive }: NavIconProps) => (
  <div className={`relative w-6 h-6 rounded-full overflow-hidden transition-transform ${isActive ? 'scale-110' : ''}`}>
    <img 
      src={src} 
      alt={alt} 
      className="w-full h-full object-cover"
    />
  </div>
);

export const BottomNav = () => {
  const { t } = useTranslation();
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  // Don't show if not logged in
  if (!user) return null;

  const navItems = [
    { to: '/', labelKey: 'nav.football', icon: footballIcon, alt: 'Football' },
    { to: '/basketball', labelKey: 'nav.basketball', icon: basketballIcon, alt: 'Basketball' },
    { to: '/coupons', labelKey: 'nav.coupons', icon: ticketIcon, alt: 'Coupons' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="flex items-center justify-around h-14">
        {navItems.map(({ to, labelKey, icon, alt }) => (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
              isActive(to)
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <NavIcon src={icon} alt={alt} isActive={isActive(to)} />
            <span className="text-xs font-medium">{t(labelKey)}</span>
          </Link>
        ))}
        {isAdmin && (
          <Link
            to="/admin"
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
              isActive('/admin')
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Shield className="h-5 w-5" />
            <span className="text-xs font-medium">{t('nav.admin')}</span>
          </Link>
        )}
      </div>
    </nav>
  );
};
