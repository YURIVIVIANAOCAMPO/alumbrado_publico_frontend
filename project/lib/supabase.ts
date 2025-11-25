import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type LightPost = {
  id: string;
  code: string;
  location: string;
  latitude: number;
  longitude: number;
  status: 'active' | 'inactive' | 'maintenance' | 'faulty';
  power_consumption: number;
  last_maintenance: string;
  installation_date: string;
  created_at: string;
  updated_at: string;
};

export type MaintenanceLog = {
  id: string;
  light_post_id: string;
  technician_name: string;
  description: string;
  maintenance_date: string;
  created_at: string;
};

export type EnergyConsumption = {
  id: string;
  light_post_id: string;
  consumption_kwh: number;
  cost: number;
  period_start: string;
  period_end: string;
  created_at: string;
};
