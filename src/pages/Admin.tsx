import { useTranslation } from 'react-i18next';
import { Navbar } from '@/components/layout/Navbar';
import { BottomNav } from '@/components/layout/BottomNav';
import { PickForm } from '@/components/admin/PickForm';
import { AdminPicksList } from '@/components/admin/AdminPicksList';
import { CouponForm } from '@/components/admin/CouponForm';
import { AdminCouponsList } from '@/components/admin/AdminCouponsList';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import adminIcon from '@/assets/icons/admin.jpg';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Admin = () => {
  const { t } = useTranslation();
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Card className="max-w-md mx-auto">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
              <h2 className="text-xl font-semibold mb-2">{t('admin.accessDenied')}</h2>
              <p className="text-muted-foreground">
                {t('admin.accessDeniedDesc')}
              </p>
            </CardContent>
          </Card>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 overflow-hidden">
              <img src={adminIcon} alt="Admin" className="h-full w-full object-cover" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{t('admin.title')}</h1>
              <p className="text-muted-foreground">
                {t('admin.description')}
              </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="picks" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="picks">{t('admin.picks')}</TabsTrigger>
            <TabsTrigger value="coupons">{t('admin.coupons')}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="picks" className="space-y-8">
            <PickForm />
            <AdminPicksList />
          </TabsContent>
          
          <TabsContent value="coupons" className="space-y-8">
            <CouponForm />
            <AdminCouponsList />
          </TabsContent>
        </Tabs>
      </main>
      <BottomNav />
    </div>
  );
};

export default Admin;
