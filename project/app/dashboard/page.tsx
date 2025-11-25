'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { supabase, LightPost, MaintenanceLog, EnergyConsumption } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Lightbulb,
  LogOut,
  Activity,
  AlertTriangle,
  Zap,
  DollarSign,
  MapPin,
  Wrench,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const [lightPosts, setLightPosts] = useState<LightPost[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [energyData, setEnergyData] = useState<EnergyConsumption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);

    const [postsResult, logsResult, energyResult] = await Promise.all([
      supabase.from('light_posts').select('*').order('code'),
      supabase
        .from('maintenance_logs')
        .select('*')
        .order('maintenance_date', { ascending: false })
        .limit(10),
      supabase.from('energy_consumption').select('*').order('period_start', { ascending: false }),
    ]);

    if (postsResult.data) setLightPosts(postsResult.data);
    if (logsResult.data) setMaintenanceLogs(logsResult.data);
    if (energyResult.data) setEnergyData(energyResult.data);

    setLoading(false);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Lightbulb className="h-12 w-12 animate-pulse mx-auto mb-4 text-amber-500" />
          <p className="text-muted-foreground">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const activeCount = lightPosts.filter((p) => p.status === 'active').length;
  const faultyCount = lightPosts.filter((p) => p.status === 'faulty').length;
  const maintenanceCount = lightPosts.filter((p) => p.status === 'maintenance').length;
  const totalConsumption = energyData.reduce((sum, e) => sum + Number(e.consumption_kwh), 0);
  const totalCost = energyData.reduce((sum, e) => sum + Number(e.cost), 0);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      active: { variant: 'default', label: 'Activo' },
      inactive: { variant: 'secondary', label: 'Inactivo' },
      maintenance: { variant: 'outline', label: 'Mantenimiento' },
      faulty: { variant: 'destructive', label: 'Fallando' },
    };

    const config = variants[status] || variants.inactive;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b bg-white dark:bg-slate-900 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
              <Lightbulb className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Sistema de Alumbrado Público</h1>
              <p className="text-sm text-muted-foreground">Panel de Control</p>
            </div>
          </div>
          <Button variant="outline" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar Sesión
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Postes Activos</CardTitle>
              <Activity className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeCount}</div>
              <p className="text-xs text-muted-foreground">
                de {lightPosts.length} totales
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Postes con Fallas</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{faultyCount}</div>
              <p className="text-xs text-muted-foreground">
                {maintenanceCount} en mantenimiento
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Consumo Total</CardTitle>
              <Zap className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalConsumption.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">kWh (histórico)</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Costo Total</CardTitle>
              <DollarSign className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalCost.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">histórico acumulado</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="posts" className="space-y-4">
          <TabsList>
            <TabsTrigger value="posts">
              <MapPin className="h-4 w-4 mr-2" />
              Postes de Luz
            </TabsTrigger>
            <TabsTrigger value="maintenance">
              <Wrench className="h-4 w-4 mr-2" />
              Mantenimiento
            </TabsTrigger>
            <TabsTrigger value="energy">
              <Zap className="h-4 w-4 mr-2" />
              Consumo Energético
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Postes de Alumbrado Público</CardTitle>
                <CardDescription>
                  Listado completo de postes y su estado actual
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Código</TableHead>
                      <TableHead>Ubicación</TableHead>
                      <TableHead>Estado</TableHead>
                      <TableHead>Consumo (W)</TableHead>
                      <TableHead>Último Mantenimiento</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lightPosts.map((post) => (
                      <TableRow key={post.id}>
                        <TableCell className="font-medium">{post.code}</TableCell>
                        <TableCell>{post.location}</TableCell>
                        <TableCell>{getStatusBadge(post.status)}</TableCell>
                        <TableCell>{post.power_consumption}W</TableCell>
                        <TableCell>
                          {post.last_maintenance
                            ? new Date(post.last_maintenance).toLocaleDateString('es-ES')
                            : 'N/A'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Registros de Mantenimiento</CardTitle>
                <CardDescription>
                  Historial de trabajos de mantenimiento realizados
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Técnico</TableHead>
                      <TableHead>Descripción</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {maintenanceLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>
                          {new Date(log.maintenance_date).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </TableCell>
                        <TableCell className="font-medium">{log.technician_name}</TableCell>
                        <TableCell>{log.description}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="energy" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Consumo Energético</CardTitle>
                <CardDescription>
                  Datos de consumo y costos por periodo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Periodo Inicio</TableHead>
                      <TableHead>Periodo Fin</TableHead>
                      <TableHead>Consumo (kWh)</TableHead>
                      <TableHead>Costo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {energyData.slice(0, 20).map((energy) => (
                      <TableRow key={energy.id}>
                        <TableCell>
                          {new Date(energy.period_start).toLocaleDateString('es-ES')}
                        </TableCell>
                        <TableCell>
                          {new Date(energy.period_end).toLocaleDateString('es-ES')}
                        </TableCell>
                        <TableCell>{Number(energy.consumption_kwh).toFixed(2)} kWh</TableCell>
                        <TableCell>${Number(energy.cost).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
