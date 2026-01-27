import { useTranslation } from 'react-i18next';
import { Navbar } from '@/components/layout/Navbar';
import { BottomNav } from '@/components/layout/BottomNav';
import { PicksList } from '@/components/picks/PicksList';
import { Trophy } from 'lucide-react';

const Index = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Trophy className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{t('picks.footballTitle')}</h1>
              <p className="text-muted-foreground">
                {t('picks.footballDesc')}
              </p>
            </div>
          </div>
        </div>
        <PicksList sport="football" />
      </main>
      <BottomNav />
    </div>
  );
};

export default Index;
