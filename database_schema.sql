-- Script para crear las tablas en Supabase SQL Editor

-- Tabla de Tours
CREATE TABLE tours (
    id TEXT PRIMARY KEY,
    guide_name TEXT NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT DEFAULT 'active'
);

-- Tabla de Locaciones
-- Usaremos la misma estructura pero con relación hacia "tours"
CREATE TABLE locations (
    tour_id TEXT PRIMARY KEY REFERENCES tours(id) ON DELETE CASCADE,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Habilitar RLS (Row Level Security) para permitir acceso anónimo
-- Nota: En producción real deberías ajustar estas políticas,
-- pero para este PWA usaremos políticas públicas para demostración.

ALTER TABLE tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir todo el acceso anónimo a tours" 
ON tours FOR ALL USING (true);

CREATE POLICY "Permitir todo el acceso anónimo a locations" 
ON locations FOR ALL USING (true);
