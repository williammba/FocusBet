import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePicks, useDeletePick } from '@/hooks/usePicks';
import { PickForm } from './PickForm';
import { Pick } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Edit2, Trash2, AlertCircle, ListChecks } from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

export const AdminPicksList = () => {
  const { t, i18n } = useTranslation();
  const dateLocale = i18n.language === 'fr' ? fr : enUS;
  const { data: picks, isLoading, error } = usePicks();
  const deletePick = useDeletePick();
  const [editingPick, setEditingPick] = useState<Pick | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm(t('admin.deleteConfirm'))) {
      await deletePick.mutateAsync(id);
    }
  };

  const statusColors = {
    pending: 'bg-muted text-muted-foreground',
    won: 'bg-green-500/10 text-green-600',
    lost: 'bg-red-500/10 text-red-600',
    void: 'bg-gray-500/10 text-gray-600',
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('common.loading')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-8">
          <AlertCircle className="h-8 w-8 text-destructive mb-2" />
          <p className="text-muted-foreground">{t('picks.loadError')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListChecks className="h-5 w-5" />
            {t('admin.picksList')} ({picks?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!picks || picks.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {t('admin.noPicksAdmin')}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('admin.sport')}</TableHead>
                    <TableHead>{t('admin.match')}</TableHead>
                    <TableHead>{t('admin.date')}</TableHead>
                    <TableHead>{t('picks.bet', 'Pari')}</TableHead>
                    <TableHead>{t('picks.odds')}</TableHead>
                    <TableHead>{t('admin.status')}</TableHead>
                    <TableHead className="text-right">{t('admin.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {picks.map((pick) => (
                    <TableRow key={pick.id}>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {pick.sport}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {pick.home_team} vs {pick.away_team}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(pick.match_date), 'dd/MM/yyyy HH:mm', { locale: dateLocale })}
                      </TableCell>
                      <TableCell>{pick.bet_type}</TableCell>
                      <TableCell className="font-semibold">{pick.odds.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[pick.status]}>
                          {t(`admin.${pick.status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setEditingPick(pick)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleDelete(pick.id)}
                            disabled={deletePick.isPending}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingPick} onOpenChange={() => setEditingPick(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('admin.editPick')}</DialogTitle>
          </DialogHeader>
          {editingPick && (
            <PickForm
              editPick={editingPick}
              onSuccess={() => setEditingPick(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
