import { Navbar } from '@/components/layout/Navbar';
import { PicksList } from '@/components/picks/PicksList';
import { Dribbble } from 'lucide-react';

const Basketball = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20">
              <Dribbble className="h-6 w-6 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Pronostics Basketball</h1>
              <p className="text-muted-foreground">
                Découvrez nos meilleurs pronostics pour les matchs de basketball
              </p>
            </div>
          </div>
        </div>
        <PicksList sport="basketball" />
      </main>
    </div>
  );
};

export default Basketball;
