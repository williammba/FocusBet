import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Dribbble, Ticket, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

// Custom football icon
const FootballIcon = () => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className="h-5 w-5"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2v4m0 12v4M2 12h4m12 0h4" />
    <path d="M6.34 6.34l2.83 2.83m5.66 5.66l2.83 2.83M6.34 17.66l2.83-2.83m5.66-5.66l2.83-2.83" />
  </svg>
);

export const BottomNav = () => {
  const { t } = useTranslation();
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  // Don't show if not logged in
  if (!user) return null;

  const navItems = [
    { to: '/', labelKey: 'nav.football', icon: FootballIcon },
    { to: '/basketball', labelKey: 'nav.basketball', icon: Dribbble },
    { to: '/coupons', labelKey: 'nav.coupons', icon: Ticket },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="flex items-center justify-around h-14">
        {navItems.map(({ to, labelKey, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
              isActive(to)
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon />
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
