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

// --- MOCK DATA FOR DEMO ---
const MOCK_LIGHT_POSTS: LightPost[] = [
  { id: '1', code: 'LP-101', location: 'Parque Central - Zona Norte', latitude: 4.6097, longitude: -74.0817, status: 'active', power_consumption: 150, last_maintenance: '2023-11-15T10:00:00Z', installation_date: '2020-01-10', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '2', code: 'LP-102', location: 'Parque Central - Zona Sur', latitude: 4.6095, longitude: -74.0815, status: 'active', power_consumption: 150, last_maintenance: '2023-10-20T14:30:00Z', installation_date: '2020-01-10', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '3', code: 'LP-103', location: 'Av. Principal - Calle 26', latitude: 4.6100, longitude: -74.0820, status: 'faulty', power_consumption: 0, last_maintenance: '2023-09-05T09:15:00Z', installation_date: '2019-05-15', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '4', code: 'LP-104', location: 'Av. Principal - Calle 27', latitude: 4.6105, longitude: -74.0825, status: 'maintenance', power_consumption: 0, last_maintenance: '2023-12-01T08:00:00Z', installation_date: '2019-05-15', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '5', code: 'LP-105', location: 'Plaza de Mercado - Entrada', latitude: 4.6110, longitude: -74.0830, status: 'active', power_consumption: 120, last_maintenance: '2023-11-25T11:45:00Z', installation_date: '2021-03-20', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '6', code: 'LP-106', location: 'Barrio Los Alamos - Cra 4', latitude: 4.6120, longitude: -74.0840, status: 'active', power_consumption: 100, last_maintenance: '2023-08-10T16:20:00Z', installation_date: '2022-06-01', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '7', code: 'LP-107', location: 'Barrio Los Alamos - Cra 5', latitude: 4.6125, longitude: -74.0845, status: 'inactive', power_consumption: 0, last_maintenance: '2023-01-15T13:10:00Z', installation_date: '2022-06-01', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: '8', code: 'LP-108', location: 'Polideportivo Municipal', latitude: 4.6130, longitude: -74.0850, status: 'active', power_consumption: 200, last_maintenance: '2023-11-30T09:00:00Z', installation_date: '2021-11-15', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

const MOCK_MAINTENANCE_LOGS: MaintenanceLog[] = [
  { id: '1', light_post_id: '4', technician_name: 'Carlos Ruiz', description: 'Cambio de bombilla LED y revisión de cableado por corto circuito.', maintenance_date: '2023-12-01T08:00:00Z', created_at: new Date().toISOString() },
  { id: '2', light_post_id: '5', technician_name: 'Ana Gomez', description: 'Limpieza de fotocelda y verificación de encendido automático.', maintenance_date: '2023-11-25T11:45:00Z', created_at: new Date().toISOString() },
  { id: '3', light_post_id: '1', technician_name: 'Carlos Ruiz', description: 'Mantenimiento preventivo anual. Limpieza general.', maintenance_date: '2023-11-15T10:00:00Z', created_at: new Date().toISOString() },
  { id: '4', light_post_id: '3', technician_name: 'Pedro Martinez', description: 'Reporte de falla: luz intermitente. Se requiere cambio de balasto.', maintenance_date: '2023-09-05T09:15:00Z', created_at: new Date().toISOString() },
  { id: '5', light_post_id: '2', technician_name: 'Ana Gomez', description: 'Revisión de conexiones tras tormenta eléctrica.', maintenance_date: '2023-10-20T14:30:00Z', created_at: new Date().toISOString() },
];

const MOCK_ENERGY_DATA: EnergyConsumption[] = [
  { id: '1', light_post_id: 'all', consumption_kwh: 1250.5, cost: 450000, period_start: '2023-11-01T00:00:00Z', period_end: '2023-11-30T23:59:59Z', created_at: new Date().toISOString() },
  { id: '2', light_post_id: 'all', consumption_kwh: 1180.2, cost: 425000, period_start: '2023-10-01T00:00:00Z', period_end: '2023-10-31T23:59:59Z', created_at: new Date().toISOString() },
  { id: '3', light_post_id: 'all', consumption_kwh: 1300.0, cost: 468000, period_start: '2023-09-01T00:00:00Z', period_end: '2023-09-30T23:59:59Z', created_at: new Date().toISOString() },
  { id: '4', light_post_id: 'all', consumption_kwh: 1210.8, cost: 435000, period_start: '2023-08-01T00:00:00Z', period_end: '2023-08-31T23:59:59Z', created_at: new Date().toISOString() },
];
// ----------------------------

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

    // DEMO MODE: Load mock data instead of failing Supabase calls
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    setLightPosts(MOCK_LIGHT_POSTS);
    setMaintenanceLogs(MOCK_MAINTENANCE_LOGS);
    setEnergyData(MOCK_ENERGY_DATA);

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
