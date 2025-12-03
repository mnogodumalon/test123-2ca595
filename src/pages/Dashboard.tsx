import { useState, useEffect } from 'react';
import { LivingAppsService } from '@/services/livingAppsService';
import type { GaesteAnmeldung } from '@/types/app';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Users, UserCheck, Mail, Phone, MessageSquare, PlusCircle, Loader2, AlertCircle, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

interface FormData {
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
  anzahl_personen: number;
  besondere_wuensche: string;
  bestaetigung: boolean;
}

export default function Dashboard() {
  const [gaeste, setGaeste] = useState<GaesteAnmeldung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
    anzahl_personen: 1,
    besondere_wuensche: '',
    bestaetigung: false,
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const data = await LivingAppsService.getGaesteAnmeldung();
      setGaeste(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!formData.bestaetigung) {
      setError('Bitte bestätige deine Teilnahme');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      await LivingAppsService.createGaesteAnmeldungEntry({
        vorname: formData.vorname,
        nachname: formData.nachname,
        email: formData.email,
        telefon: formData.telefon,
        anzahl_personen: formData.anzahl_personen,
        besondere_wuensche: formData.besondere_wuensche || undefined,
        bestaetigung: formData.bestaetigung,
      });

      // Reset form
      setFormData({
        vorname: '',
        nachname: '',
        email: '',
        telefon: '',
        anzahl_personen: 1,
        besondere_wuensche: '',
        bestaetigung: false,
      });

      setDialogOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Speichern');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Möchtest du diese Anmeldung wirklich löschen?')) return;

    try {
      await LivingAppsService.deleteGaesteAnmeldungEntry(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Löschen');
    }
  }

  // Berechnungen
  const totalGaeste = gaeste.length;
  const totalPersonen = gaeste.reduce((sum, g) => sum + (g.fields.anzahl_personen || 0), 0);
  const bestaetigteGaeste = gaeste.filter(g => g.fields.bestaetigung).length;
  const mitBesonderen = gaeste.filter(g => g.fields.besondere_wuensche?.trim()).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Lade Anmeldungen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-yellow-50 to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-green-600 to-orange-600 bg-clip-text text-transparent">
            🌻 Gartenparty Anmeldung
          </h1>
          <p className="text-lg text-muted-foreground">
            Verwalte alle Anmeldungen für deine Gartenparty
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Anmeldungen
              </CardTitle>
              <Users className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-900 dark:text-blue-100">{totalGaeste}</div>
              <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                Registrierte Gäste
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-green-900 dark:text-green-100">
                Gesamt Personen
              </CardTitle>
              <UserCheck className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900 dark:text-green-100">{totalPersonen}</div>
              <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                Inkl. Begleitpersonen
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-purple-900 dark:text-purple-100">
                Bestätigt
              </CardTitle>
              <UserCheck className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-900 dark:text-purple-100">{bestaetigteGaeste}</div>
              <p className="text-xs text-purple-700 dark:text-purple-300 mt-1">
                Teilnahme bestätigt
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-orange-900 dark:text-orange-100">
                Besondere Wünsche
              </CardTitle>
              <MessageSquare className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-900 dark:text-orange-100">{mitBesonderen}</div>
              <p className="text-xs text-orange-700 dark:text-orange-300 mt-1">
                Gäste mit Anmerkungen
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Action Button */}
        <div className="flex justify-center">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-gradient-to-r from-green-600 to-orange-600 hover:from-green-700 hover:to-orange-700">
                <PlusCircle className="mr-2 h-5 w-5" />
                Neue Anmeldung
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Neue Gartenparty-Anmeldung</DialogTitle>
                <DialogDescription>
                  Bitte fülle alle Felder aus, um dich für die Gartenparty anzumelden.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vorname">Vorname *</Label>
                    <Input
                      id="vorname"
                      required
                      value={formData.vorname}
                      onChange={(e) => setFormData({ ...formData, vorname: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nachname">Nachname *</Label>
                    <Input
                      id="nachname"
                      required
                      value={formData.nachname}
                      onChange={(e) => setFormData({ ...formData, nachname: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">E-Mail-Adresse *</Label>
                  <Input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telefon">Telefonnummer *</Label>
                  <Input
                    id="telefon"
                    type="tel"
                    required
                    value={formData.telefon}
                    onChange={(e) => setFormData({ ...formData, telefon: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="anzahl_personen">Anzahl Personen *</Label>
                  <Input
                    id="anzahl_personen"
                    type="number"
                    min="1"
                    required
                    value={formData.anzahl_personen}
                    onChange={(e) => setFormData({ ...formData, anzahl_personen: parseInt(e.target.value) || 1 })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="besondere_wuensche">Besondere Wünsche oder Allergien</Label>
                  <Textarea
                    id="besondere_wuensche"
                    placeholder="z.B. vegetarisch, glutenfrei, etc."
                    value={formData.besondere_wuensche}
                    onChange={(e) => setFormData({ ...formData, besondere_wuensche: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="bestaetigung"
                    checked={formData.bestaetigung}
                    onCheckedChange={(checked) => setFormData({ ...formData, bestaetigung: checked as boolean })}
                  />
                  <Label htmlFor="bestaetigung" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Ich bestätige meine Teilnahme an der Gartenparty *
                  </Label>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Wird gespeichert...
                      </>
                    ) : (
                      'Anmelden'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Gästeliste */}
        <Card>
          <CardHeader>
            <CardTitle>Gästeliste</CardTitle>
            <CardDescription>Alle angemeldeten Gäste im Überblick</CardDescription>
          </CardHeader>
          <CardContent>
            {gaeste.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Noch keine Anmeldungen</h3>
                <p className="text-muted-foreground mb-4">
                  Klicke auf "Neue Anmeldung" um den ersten Gast hinzuzufügen.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {gaeste.map((gast) => (
                  <Card key={gast.record_id} className="border-l-4 border-l-green-500">
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-xl font-semibold">
                              {gast.fields.vorname} {gast.fields.nachname}
                            </h3>
                            {gast.fields.bestaetigung && (
                              <Badge variant="default" className="bg-green-500">
                                <UserCheck className="h-3 w-3 mr-1" />
                                Bestätigt
                              </Badge>
                            )}
                            <Badge variant="secondary">
                              <Users className="h-3 w-3 mr-1" />
                              {gast.fields.anzahl_personen} {gast.fields.anzahl_personen === 1 ? 'Person' : 'Personen'}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Mail className="h-4 w-4" />
                              <span>{gast.fields.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Phone className="h-4 w-4" />
                              <span>{gast.fields.telefon}</span>
                            </div>
                          </div>

                          {gast.fields.besondere_wuensche && (
                            <div className="bg-orange-50 dark:bg-orange-950 p-3 rounded-md">
                              <div className="flex items-start gap-2">
                                <MessageSquare className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                                <div>
                                  <p className="text-sm font-medium text-orange-900 dark:text-orange-100 mb-1">
                                    Besondere Wünsche:
                                  </p>
                                  <p className="text-sm text-orange-700 dark:text-orange-300">
                                    {gast.fields.besondere_wuensche}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="text-xs text-muted-foreground">
                            Angemeldet am: {format(new Date(gast.createdat), 'PPP', { locale: de })}
                          </div>
                        </div>

                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={() => handleDelete(gast.record_id)}
                          className="flex-shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
