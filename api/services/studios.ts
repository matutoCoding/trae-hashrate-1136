import db from '../db.js';
import type { Studio } from '../../shared/types.js';

function rowToStudio(row: any): Studio {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    area: row.area,
    facilities: JSON.parse(row.facilities || '[]'),
    basePrice: row.base_price,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function getAllStudios(): Studio[] {
  const rows = db.prepare('SELECT * FROM studios ORDER BY id ASC').all();
  return rows.map(rowToStudio);
}

export function getStudioById(id: number): Studio | null {
  const row = db.prepare('SELECT * FROM studios WHERE id = ?').get(id);
  if (!row) return null;
  return rowToStudio(row);
}

export function createStudio(data: {
  name: string;
  description?: string;
  area: number;
  facilities: string[];
  basePrice: number;
  status?: 'active' | 'inactive';
}): Studio {
  const result = db
    .prepare(
      `INSERT INTO studios (name, description, area, facilities, base_price, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.name,
      data.description || '',
      data.area,
      JSON.stringify(data.facilities || []),
      data.basePrice,
      data.status || 'active',
    );
  return getStudioById(result.lastInsertRowid as number)!;
}

export function updateStudio(
  id: number,
  data: {
    name?: string;
    description?: string;
    area?: number;
    facilities?: string[];
    basePrice?: number;
    status?: 'active' | 'inactive';
  },
): Studio | null {
  const existing = getStudioById(id);
  if (!existing) return null;

  const merged = { ...existing, ...data };
  db.prepare(
    `UPDATE studios SET name = ?, description = ?, area = ?, facilities = ?, base_price = ?, status = ? WHERE id = ?`,
  ).run(
    merged.name,
    merged.description,
    merged.area,
    JSON.stringify(merged.facilities),
    merged.basePrice,
    merged.status,
    id,
  );

  return getStudioById(id);
}

export function deleteStudio(id: number): boolean {
  const result = db.prepare('DELETE FROM studios WHERE id = ?').run(id);
  return result.changes > 0;
}
