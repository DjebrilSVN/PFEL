import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { FileUploadZone } from '@/components/feedback/FileUploadZone';
import { StudentLayout } from '@/components/layout/StudentLayout';
import { TeacherLayout } from '@/components/layout/TeacherLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import {
  GraduationCap,
  Award,
  BookOpen,
  Info,
  CheckCircle2,
  Building,
} from 'lucide-react';

export const DesignSystemShowcase: React.FC = () => {
  const [activeRoleView, setActiveRoleView] = useState<'student' | 'teacher' | 'admin'>('student');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmDestructiveOpen, setConfirmDestructiveOpen] = useState(false);
  const [progressValue, setProgressValue] = useState(68);

  const sampleAcademicRecords = [
    {
      code: 'PFEL-501',
      name: 'Plateformes de Formation En Ligne (PFEL)',
      coeff: 2.0,
      credits: 4.0,
      cc: 15.5,
      exam: 14.0,
      final: 14.6,
      status: 'validated',
    },
    {
      code: 'IAA-502',
      name: 'Apprentissage Profond & Vision Artificielle',
      coeff: 3.0,
      credits: 6.0,
      cc: 13.0,
      exam: 11.5,
      final: 12.1,
      status: 'validated',
    },
    {
      code: 'SYS-503',
      name: 'Systèmes Distribués & Cloud Computing',
      coeff: 2.0,
      credits: 4.0,
      cc: 11.0,
      exam: 8.5,
      final: 9.5,
      status: 'compensated',
    },
    {
      code: 'ENG-504',
      name: 'Anglais Scientifique & Rédaction de Thèse',
      coeff: 1.0,
      credits: 2.0,
      cc: 16.0,
      exam: 15.0,
      final: 15.4,
      status: 'validated',
    },
  ];

  const content = (
    <div className="space-y-10 pb-16">
      {/* Role Viewport Switcher Banner */}
      <div className="rounded-lg border bg-card p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Building className="h-5 w-5 text-primary" />
            Sélecteur d’Environnement de Démonstration (Phase 1)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Basculez instantanément pour visualiser ce système de design à travers les 3 expériences dédiées.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-muted/60 p-1.5 rounded-lg border">
          <Button
            size="sm"
            variant={activeRoleView === 'student' ? 'default' : 'ghost'}
            onClick={() => setActiveRoleView('student')}
            className="text-xs font-semibold gap-1.5"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Portail Étudiant
          </Button>
          <Button
            size="sm"
            variant={activeRoleView === 'teacher' ? 'default' : 'ghost'}
            onClick={() => setActiveRoleView('teacher')}
            className="text-xs font-semibold gap-1.5"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Espace Enseignant
          </Button>
          <Button
            size="sm"
            variant={activeRoleView === 'admin' ? 'default' : 'ghost'}
            onClick={() => setActiveRoleView('admin')}
            className="text-xs font-semibold gap-1.5"
          >
            <Award className="h-3.5 w-3.5" />
            Portail Administration
          </Button>
        </div>
      </div>

      {/* Typography & Design Philosophy */}
      <section className="space-y-4">
        <div className="border-b pb-2">
          <h3 className="text-xl font-bold tracking-tight text-foreground">
            1. Philosophie Visuelle & Échelle Typographique
          </h3>
          <p className="text-sm text-muted-foreground">
            Design épuré, universitaire, sans décorations superflues, calibré pour de longues sessions d’étude.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Hiérarchie des Titres</CardTitle>
              <CardDescription>Échelle typographique basée sur la police Inter</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <h1 className="text-2xl font-bold">H1. Faculté des Sciences Exactes (24px)</h1>
              <h2 className="text-xl font-semibold">H2. Département d’Informatique (20px)</h2>
              <h3 className="text-lg font-medium">H3. Module : PFEL - E-Learning (18px)</h3>
              <p className="text-sm text-muted-foreground">
                Corps de texte standard (14px). Confort de lecture optimal et contrastes validés WCAG AA.
              </p>
              <p className="text-xs font-mono text-muted-foreground">
                Mono : Code cours PFEL-501 • ECTS : 4.0 • Coefficient : 2.0
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Composants d’Alertes Universitaires</CardTitle>
              <CardDescription>Retours visuels contextualisés</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Alert variant="academic">
                <Info className="h-4 w-4" />
                <AlertTitle>Période d'Examen en Cours</AlertTitle>
                <AlertDescription>
                  Les épreuves écrites du Semestre 3 sont programmées du 22 au 30 Novembre 2026.
                </AlertDescription>
              </Alert>

              <Alert variant="success">
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Validation Officielle</AlertTitle>
                <AlertDescription>
                  Semestre 3 validé par le jury avec 30 crédits ECTS acquis.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* UI Primitives & Academic Buttons */}
      <section className="space-y-4">
        <div className="border-b pb-2">
          <h3 className="text-xl font-bold tracking-tight text-foreground">
            2. Primitives d’Interface & Badges Académiques
          </h3>
          <p className="text-sm text-muted-foreground">
            Boutons, badges d'état d'évaluation, et jauges de progression.
          </p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-6">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Variantes de Boutons
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="default">Bouton Principal</Button>
                <Button variant="secondary">Bouton Secondaire</Button>
                <Button variant="outline">Contour (Outline)</Button>
                <Button variant="academic">Sceau Académique</Button>
                <Button variant="destructive">Action Destructive</Button>
                <Button variant="ghost">Fantôme (Ghost)</Button>
                <Button variant="link">Lien Textuel</Button>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Badges de Statut Académique & Délibération
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="default">Inscrit</Badge>
                <Badge variant="success">Module Validé (&gt;= 10/20)</Badge>
                <Badge variant="warning">Compensé par Moyenne</Badge>
                <Badge variant="destructive">Note Éliminatoire (&lt; 05/20)</Badge>
                <Badge variant="academic">Mention Très Bien</Badge>
                <Badge variant="outline">Session Rattrapage</Badge>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1.5">
                <span>Progression Pédagogique du Cours : 68% complété</span>
                <span className="font-mono">{progressValue}%</span>
              </div>
              <Progress value={progressValue} />
              <div className="flex gap-2 mt-2">
                <Button size="sm" variant="outline" onClick={() => setProgressValue(Math.max(0, progressValue - 10))}>-10%</Button>
                <Button size="sm" variant="outline" onClick={() => setProgressValue(Math.min(100, progressValue + 10))}>+10%</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Dense Academic Data Table */}
      <section className="space-y-4">
        <div className="border-b pb-2">
          <h3 className="text-xl font-bold tracking-tight text-foreground">
            3. Grille de Données Académiques & Relevé de Notes
          </h3>
          <p className="text-sm text-muted-foreground">
            Présentation haute densité pour étudiants, jurys d'examen et administration.
          </p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Relevé des Notes du Semestre 3 (M2 IAA)</CardTitle>
                <CardDescription>
                  Calculé selon les coefficients et le système 0–20 officiel.
                </CardDescription>
              </div>
              <div className="flex items-center gap-3">
                <Tabs defaultValue="s3" className="w-auto">
                  <TabsList>
                    <TabsTrigger value="s1">S1</TabsTrigger>
                    <TabsTrigger value="s2">S2</TabsTrigger>
                    <TabsTrigger value="s3">S3 (En cours)</TabsTrigger>
                  </TabsList>
                </Tabs>
                <Badge variant="academic">Moyenne Générale : 13.82 / 20</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px]">Code</TableHead>
                  <TableHead>Intitulé du Module</TableHead>
                  <TableHead className="text-center">Coeff.</TableHead>
                  <TableHead className="text-center">Crédits</TableHead>
                  <TableHead className="text-center">Contrôle Continu</TableHead>
                  <TableHead className="text-center">Examen</TableHead>
                  <TableHead className="text-center font-bold">Moyenne</TableHead>
                  <TableHead className="text-right">Statut Jury</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sampleAcademicRecords.map((rec) => (
                  <TableRow key={rec.code}>
                    <TableCell className="font-mono text-xs font-semibold">
                      {rec.code}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {rec.name}
                    </TableCell>
                    <TableCell className="text-center font-mono">{rec.coeff.toFixed(1)}</TableCell>
                    <TableCell className="text-center font-mono">{rec.credits.toFixed(1)}</TableCell>
                    <TableCell className="text-center font-mono">{rec.cc.toFixed(2)}</TableCell>
                    <TableCell className="text-center font-mono">{rec.exam.toFixed(2)}</TableCell>
                    <TableCell className="text-center font-mono font-bold text-primary">
                      {rec.final.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      {rec.status === 'validated' && (
                        <Badge variant="success">Validé</Badge>
                      )}
                      {rec.status === 'compensated' && (
                        <Badge variant="warning">Compensé</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="border-t bg-muted/20 flex justify-between text-xs text-muted-foreground py-3">
            <span>Total Crédits Acquis : 16.0 / 16.0 ECTS</span>
            <span>Décision Pré-Jury : Admis en S4</span>
          </CardFooter>
        </Card>
      </section>

      {/* Forms, Uploads, Dialogs & Empty States */}
      <section className="space-y-4">
        <div className="border-b pb-2">
          <h3 className="text-xl font-bold tracking-tight text-foreground">
            4. Formulaires, Téléversements & Boîtes de Dialogue
          </h3>
          <p className="text-sm text-muted-foreground">
            Composants interactifs avec confirmation d'actions critiques.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Composant de Dépôt de Fichier</CardTitle>
              <CardDescription>Support drag-and-drop avec validation de taille</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUploadZone
                label="Déposer le TP ou le document de cours"
                helperText="Fichiers PDF ou ZIP autorisés (max 50 Mo)"
                onFileSelected={(file) => alert(`Fichier sélectionné : ${file.name}`)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Confirmation d'Action Sécurisée</CardTitle>
              <CardDescription>Prévention des erreurs et actions critiques</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Champ de Saisie / Clé d’Inscription Sécurisée
                </label>
                <Input placeholder="Ex: REG-2026-M2IAA-9F8K-4A2D" />
              </div>
              <p className="text-xs text-muted-foreground">
                Toutes les opérations sensibles (clôture d'examen, suppression de clé d'accès) requièrent une confirmation explicite.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setConfirmOpen(true)} variant="default" size="sm">
                  Tester "Soumettre l'Examen"
                </Button>
                <Button onClick={() => setConfirmDestructiveOpen(true)} variant="destructive" size="sm">
                  Tester "Révoquer la Clé d'Accès"
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Skeletons & Empty State Showcase */}
      <section className="space-y-4">
        <div className="border-b pb-2">
          <h3 className="text-xl font-bold tracking-tight text-foreground">
            5. États de Chargement (Skeletons) & États Vides (Empty States)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Skeleton Loader</CardTitle>
              <CardDescription>Pour chargements asynchrones fluides sans à-coups</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-24" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>État Vide Informatif</CardTitle>
            </CardHeader>
            <CardContent>
              <EmptyState
                title="Aucune soumission en attente"
                description="Tous les examens de cette promotion ont été évalués par l'enseignant."
                actionLabel="Générer le Procès-Verbal"
                onAction={() => alert('Génération du PV de jury...')}
              />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Dialog Modals */}
      <ConfirmationDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Soumettre définitivement l'épreuve ?"
        description="Une fois l'examen validé, vos réponses seront verrouillées et transmises pour notation. Vous ne pourrez plus modifier vos choix."
        confirmLabel="Confirmer et Soumettre"
        onConfirm={() => {
          setConfirmOpen(false);
          alert('Examen soumis avec succès !');
        }}
      />

      <ConfirmationDialog
        open={confirmDestructiveOpen}
        onOpenChange={setConfirmDestructiveOpen}
        variant="destructive"
        title="Révoquer cette clé d'inscription ?"
        description="Cette clé d'accès sera immédiatement invalidée. Aucun nouvel étudiant ne pourra l'utiliser pour s'inscrire à ce programme."
        confirmLabel="Révoquer Définitivement"
        onConfirm={() => {
          setConfirmDestructiveOpen(false);
          alert('Clé révoquée.');
        }}
      />
    </div>
  );

  if (activeRoleView === 'student') {
    return <StudentLayout>{content}</StudentLayout>;
  }
  if (activeRoleView === 'teacher') {
    return <TeacherLayout>{content}</TeacherLayout>;
  }
  return <AdminLayout>{content}</AdminLayout>;
};
