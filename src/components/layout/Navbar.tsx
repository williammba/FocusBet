import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';

export const Navbar = () => {
  const { user, signOut, loading } = useAuth();
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth';

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 safe-area-pt">
      <div className="container mx-auto px-4">
        <div className="flex h-14 items-center justify-center relative">
          {/* Theme & Language toggle - positionné à gauche */}
          <div className="absolute left-0 flex items-center gap-1">
            <ThemeToggle />
            <LanguageToggle />
          </div>

          {/* Logo centré - masqué sur la page auth */}
          {!isAuthPage && (
            <Link to="/" className="flex items-center gap-2">
              <img 
                src="/logo_focusbet.jpeg" 
                alt="FocusBet FB Logo" 
                className="h-10 w-10 rounded-xl object-cover"
              />
              <span className="text-xl font-bold text-[hsl(200,95%,45%)]">FocusBet FB</span>
            </Link>
          )}

          {/* User info & logout (only when logged in) - positionné à droite */}
          {user && !loading && (
            <div className="absolute right-0 flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
