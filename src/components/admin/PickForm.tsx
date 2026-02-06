import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCreatePick, useUpdatePick } from '@/hooks/usePicks';
import { Pick } from '@/types/database';
import { Loader2, Plus, Save } from 'lucide-react';

const pickSchema = z.object({
  sport: z.enum(['football', 'basketball']),
  home_team: z.string().min(1, 'Équipe domicile requise'),
  away_team: z.string().min(1, 'Équipe extérieur requise'),
  league: z.string().min(1, 'Ligue requise'),
  match_date: z.string().min(1, 'Date du match requise'),
  bet_type: z.string().min(1, 'Type de pari requis'),
  odds: z.string().min(1, 'Cote requise'),
  confidence: z.number().min(0).max(100),
  analysis: z.string().optional(),
  status: z.enum(['pending', 'won', 'lost', 'void']),
});

type PickFormValues = z.infer<typeof pickSchema>;

interface PickFormProps {
  editPick?: Pick;
  onSuccess?: () => void;
}

export const PickForm = ({ editPick, onSuccess }: PickFormProps) => {
  const createPick = useCreatePick();
  const updatePick = useUpdatePick();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<PickFormValues>({
    resolver: zodResolver(pickSchema),
    defaultValues: editPick
      ? {
          sport: editPick.sport,
          home_team: editPick.home_team,
          away_team: editPick.away_team,
          league: editPick.league,
          match_date: editPick.match_date.slice(0, 16),
          bet_type: editPick.bet_type,
          odds: editPick.odds.toString(),
          confidence: editPick.confidence,
          analysis: editPick.analysis || '',
          status: editPick.status,
        }
      : {
          sport: 'football' as const,
          home_team: '',
          away_team: '',
          league: '',
          match_date: '',
          bet_type: '',
          odds: '',
          confidence: 50,
          analysis: '',
          status: 'pending' as const,
        },
  });

  const confidenceValue = form.watch('confidence');

  const getConfidenceColor = (value: number) => {
    if (value >= 70) return 'text-emerald-500';
    if (value >= 40) return 'text-blue-500';
    return 'text-amber-500';
  };

  const onSubmit = async (data: PickFormValues) => {
    setIsSubmitting(true);
    try {
      const pickData = {
        ...data,
        odds: parseFloat(data.odds),
        match_date: new Date(data.match_date).toISOString(),
        analysis: data.analysis || null,
      };

      if (editPick) {
        await updatePick.mutateAsync({ id: editPick.id, ...pickData } as any);
      } else {
        await createPick.mutateAsync(pickData as any);
        form.reset();
      }
      onSuccess?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {editPick ? (
            <>
              <Save className="h-5 w-5" />
              Modifier le pronostic
            </>
          ) : (
            <>
              <Plus className="h-5 w-5" />
              Nouveau pronostic
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="sport"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sport</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un sport" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="football">Football</SelectItem>
                        <SelectItem value="basketball">Basketball</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="league"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ligue / Compétition</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Ligue 1, NBA, etc." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="home_team"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Équipe Domicile</FormLabel>
                    <FormControl>
                      <Input placeholder="Équipe à domicile" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="away_team"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Équipe Extérieur</FormLabel>
                    <FormControl>
                      <Input placeholder="Équipe à l'extérieur" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="match_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date et Heure du Match</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bet_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type de Pari</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Victoire domicile, +2.5 buts" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="odds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cote</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min="1" placeholder="1.50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confidence"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Niveau de Confiance:{' '}
                      <span className={`font-bold ${getConfidenceColor(confidenceValue)}`}>
                        {confidenceValue}%
                      </span>
                    </FormLabel>
                    <FormControl>
                      <div className="pt-2 pb-1">
                        <Slider
                          min={0}
                          max={100}
                          step={1}
                          value={[field.value]}
                          onValueChange={(vals) => field.onChange(vals[0])}
                          className="w-full"
                        />
                        <div className="flex justify-between mt-1 text-[10px] text-muted-foreground">
                          <span>0%</span>
                          <span>25%</span>
                          <span>50%</span>
                          <span>75%</span>
                          <span>100%</span>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="pending">En attente</SelectItem>
                        <SelectItem value="won">Gagné</SelectItem>
                        <SelectItem value="lost">Perdu</SelectItem>
                        <SelectItem value="void">Annulé</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="analysis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Analyse (optionnel)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Votre analyse et justification du pronostic..."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {editPick ? 'Modification...' : 'Création...'}
                </>
              ) : (
                <>
                  {editPick ? <Save className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
                  {editPick ? 'Enregistrer les modifications' : 'Ajouter le pronostic'}
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
