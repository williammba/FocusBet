import { useTranslation } from 'react-i18next';
import { Navbar } from '@/components/layout/Navbar';
import { BottomNav } from '@/components/layout/BottomNav';
import { PicksList } from '@/components/picks/PicksList';
import basketballIcon from '@/assets/icons/basketball.jpg';

const Basketball = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="mb-4 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-accent/20 shrink-0 overflow-hidden">
              <img src={basketballIcon} alt="Basketball" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-3xl font-bold truncate">{t('picks.basketballTitle')}</h1>
              <p className="text-sm sm:text-base text-muted-foreground line-clamp-2">
                {t('picks.basketballDesc')}
              </p>
            </div>
          </div>
        </div>
        <PicksList sport="basketball" />
      </main>
      <BottomNav />
    </div>
  );
};

export default Basketball;
