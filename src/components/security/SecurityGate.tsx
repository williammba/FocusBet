import { useSecurityCheck } from '@/hooks/useSecurityCheck';
import { useTranslation } from 'react-i18next';
import { Shield, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SecurityGateProps {
  children: React.ReactNode;
}

export const SecurityGate = ({ children }: SecurityGateProps) => {
  const { isSecure, threats, isChecking } = useSecurityCheck();
  const { t } = useTranslation();

  if (isChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Shield className="h-12 w-12 text-primary animate-pulse" />
          <p className="text-muted-foreground">{t('security.checking')}</p>
        </div>
      </div>
    );
  }

  // For now, we log threats but don't block (can be configured)
  if (!isSecure && threats.length > 0) {
    console.warn('Security threats detected:', threats);
    
    // Optional: Block access for serious threats
    const seriousThreats = threats.filter(t => 
      ['tampering_detected', 'automation_detected'].includes(t)
    );
    
    if (seriousThreats.length > 0) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/20 mb-6">
                <AlertTriangle className="h-8 w-8 text-destructive" />
              </div>
              <h2 className="text-xl font-bold mb-2">{t('security.threatDetected')}</h2>
              <p className="text-muted-foreground mb-6">
                {t('security.threatDescription')}
              </p>
              <Button onClick={() => window.location.reload()}>
                {t('security.retry')}
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  return <>{children}</>;
};
