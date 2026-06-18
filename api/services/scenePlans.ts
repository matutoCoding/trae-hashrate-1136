import db from '../db.js';
import type { ScenePlan } from '../../shared/types.js';

function rowToScenePlan(row: any): ScenePlan {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    studioId: row.studio_id,
    thumbnail: row.thumbnail || '',
    style: row.style || '',
    extraFee: row.extra_fee,
  };
}

export function getAllScenePlans(): ScenePlan[] {
  const rows = db.prepare('SELECT * FROM scene_plans ORDER BY id ASC').all();
  return rows.map(rowToScenePlan);
}

export function getScenePlanById(id: number): ScenePlan | null {
  const row = db.prepare('SELECT * FROM scene_plans WHERE id = ?').get(id);
  if (!row) return null;
  return rowToScenePlan(row);
}

export function createScenePlan(data: {
  name: string;
  description?: string;
  studioId: number;
  thumbnail?: string;
  style?: string;
  extraFee?: number;
}): ScenePlan {
  const result = db
    .prepare(
      `INSERT INTO scene_plans (name, description, studio_id, thumbnail, style, extra_fee) 
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.name,
      data.description || '',
      data.studioId,
      data.thumbnail || '',
      data.style || '',
      data.extraFee || 0,
    );
  return getScenePlanById(result.lastInsertRowid as number)!;
}

export function updateScenePlan(
  id: number,
  data: {
    name?: string;
    description?: string;
    studioId?: number;
    thumbnail?: string;
    style?: string;
    extraFee?: number;
  },
): ScenePlan | null {
  const existing = getScenePlanById(id);
  if (!existing) return null;

  const merged = { ...existing, ...data };
  db.prepare(
    `UPDATE scene_plans SET name = ?, description = ?, studio_id = ?, thumbnail = ?, style = ?, extra_fee = ? WHERE id = ?`,
  ).run(
    merged.name,
    merged.description,
    merged.studioId,
    merged.thumbnail,
    merged.style,
    merged.extraFee,
    id,
  );

  return getScenePlanById(id);
}

export function deleteScenePlan(id: number): boolean {
  const result = db.prepare('DELETE FROM scene_plans WHERE id = ?').run(id);
  return result.changes > 0;
}
