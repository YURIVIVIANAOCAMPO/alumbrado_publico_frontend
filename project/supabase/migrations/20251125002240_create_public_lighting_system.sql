/*
  # Public Lighting Management System

  ## Overview
  Creates tables for managing a public lighting infrastructure system with authentication support.

  ## New Tables
  
  ### `light_posts`
  - `id` (uuid, primary key) - Unique identifier for each light post
  - `code` (text, unique) - Human-readable code (e.g., "LP-001")
  - `location` (text) - Street address or location description
  - `latitude` (numeric) - GPS latitude coordinate
  - `longitude` (numeric) - GPS longitude coordinate
  - `status` (text) - Current status: 'active', 'inactive', 'maintenance', 'faulty'
  - `power_consumption` (numeric) - Current power consumption in watts
  - `last_maintenance` (timestamptz) - Date of last maintenance
  - `installation_date` (timestamptz) - Date when installed
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ### `maintenance_logs`
  - `id` (uuid, primary key) - Unique identifier
  - `light_post_id` (uuid, foreign key) - Reference to light post
  - `technician_name` (text) - Name of technician who performed maintenance
  - `description` (text) - Description of maintenance performed
  - `maintenance_date` (timestamptz) - When maintenance was performed
  - `created_at` (timestamptz) - Record creation timestamp

  ### `energy_consumption`
  - `id` (uuid, primary key) - Unique identifier
  - `light_post_id` (uuid, foreign key) - Reference to light post
  - `consumption_kwh` (numeric) - Energy consumed in kWh
  - `cost` (numeric) - Cost in currency
  - `period_start` (timestamptz) - Start of measurement period
  - `period_end` (timestamptz) - End of measurement period
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on all tables
  - Authenticated users can read all records
  - Only authenticated users can insert/update/delete records
  
  ## Demo Data
  - Populates sample light posts with various statuses
  - Adds maintenance logs for demonstration
  - Includes energy consumption data
*/

-- Create light_posts table
CREATE TABLE IF NOT EXISTS light_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  location text NOT NULL,
  latitude numeric,
  longitude numeric,
  status text NOT NULL DEFAULT 'active',
  power_consumption numeric DEFAULT 0,
  last_maintenance timestamptz,
  installation_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create maintenance_logs table
CREATE TABLE IF NOT EXISTS maintenance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  light_post_id uuid REFERENCES light_posts(id) ON DELETE CASCADE,
  technician_name text NOT NULL,
  description text NOT NULL,
  maintenance_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Create energy_consumption table
CREATE TABLE IF NOT EXISTS energy_consumption (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  light_post_id uuid REFERENCES light_posts(id) ON DELETE CASCADE,
  consumption_kwh numeric NOT NULL DEFAULT 0,
  cost numeric NOT NULL DEFAULT 0,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE light_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE energy_consumption ENABLE ROW LEVEL SECURITY;

-- RLS Policies for light_posts
CREATE POLICY "Authenticated users can view light posts"
  ON light_posts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert light posts"
  ON light_posts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update light posts"
  ON light_posts FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete light posts"
  ON light_posts FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for maintenance_logs
CREATE POLICY "Authenticated users can view maintenance logs"
  ON maintenance_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert maintenance logs"
  ON maintenance_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update maintenance logs"
  ON maintenance_logs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete maintenance logs"
  ON maintenance_logs FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for energy_consumption
CREATE POLICY "Authenticated users can view energy consumption"
  ON energy_consumption FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert energy consumption"
  ON energy_consumption FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update energy consumption"
  ON energy_consumption FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete energy consumption"
  ON energy_consumption FOR DELETE
  TO authenticated
  USING (true);

-- Insert demo data for light posts
INSERT INTO light_posts (code, location, latitude, longitude, status, power_consumption, last_maintenance, installation_date) VALUES
  ('LP-001', 'Av. Principal con Calle 1', 10.4806, -66.9036, 'active', 150, now() - interval '15 days', now() - interval '2 years'),
  ('LP-002', 'Av. Principal con Calle 2', 10.4810, -66.9040, 'active', 150, now() - interval '20 days', now() - interval '2 years'),
  ('LP-003', 'Av. Principal con Calle 3', 10.4815, -66.9045, 'maintenance', 0, now() - interval '5 days', now() - interval '2 years'),
  ('LP-004', 'Calle Secundaria #45', 10.4820, -66.9050, 'active', 150, now() - interval '30 days', now() - interval '1 year'),
  ('LP-005', 'Calle Secundaria #67', 10.4825, -66.9055, 'faulty', 0, now() - interval '60 days', now() - interval '1 year'),
  ('LP-006', 'Plaza Central Norte', 10.4830, -66.9060, 'active', 200, now() - interval '10 days', now() - interval '3 years'),
  ('LP-007', 'Plaza Central Sur', 10.4835, -66.9065, 'active', 200, now() - interval '10 days', now() - interval '3 years'),
  ('LP-008', 'Parque Municipal Este', 10.4840, -66.9070, 'active', 150, now() - interval '25 days', now() - interval '1 year'),
  ('LP-009', 'Parque Municipal Oeste', 10.4845, -66.9075, 'inactive', 0, now() - interval '90 days', now() - interval '1 year'),
  ('LP-010', 'Av. Comercial #123', 10.4850, -66.9080, 'active', 150, now() - interval '18 days', now() - interval '2 years');

-- Insert demo maintenance logs
INSERT INTO maintenance_logs (light_post_id, technician_name, description, maintenance_date)
SELECT 
  id,
  CASE (random() * 3)::int
    WHEN 0 THEN 'Juan Pérez'
    WHEN 1 THEN 'María González'
    WHEN 2 THEN 'Carlos Rodríguez'
    ELSE 'Ana Martínez'
  END,
  CASE (random() * 4)::int
    WHEN 0 THEN 'Reemplazo de lámpara LED'
    WHEN 1 THEN 'Limpieza general y revisión'
    WHEN 2 THEN 'Reparación de cableado'
    WHEN 3 THEN 'Ajuste de sensor fotoeléctrico'
    ELSE 'Mantenimiento preventivo'
  END,
  now() - (random() * 90 || ' days')::interval
FROM light_posts
WHERE random() < 0.7;

-- Insert demo energy consumption data
INSERT INTO energy_consumption (light_post_id, consumption_kwh, cost, period_start, period_end)
SELECT 
  id,
  (random() * 50 + 30)::numeric(10,2),
  (random() * 15 + 10)::numeric(10,2),
  date_trunc('month', now() - interval '1 month'),
  date_trunc('month', now()) - interval '1 day'
FROM light_posts;

INSERT INTO energy_consumption (light_post_id, consumption_kwh, cost, period_start, period_end)
SELECT 
  id,
  (random() * 50 + 30)::numeric(10,2),
  (random() * 15 + 10)::numeric(10,2),
  date_trunc('month', now() - interval '2 months'),
  date_trunc('month', now() - interval '1 month') - interval '1 day'
FROM light_posts;