import { Router, Request, Response } from 'express';
import {
  getAllScenePlans,
  getScenePlanById,
  createScenePlan,
  updateScenePlan,
  deleteScenePlan,
} from '../services/scenePlans.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  try {
    const scenes = getAllScenePlans();
    res.json(scenes);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const scene = getScenePlanById(parseInt(req.params.id));
    if (!scene) {
      res.status(404).json({ error: '布景方案不存在' });
      return;
    }
    res.json(scene);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const scene = createScenePlan(req.body);
    res.status(201).json(scene);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const scene = updateScenePlan(parseInt(req.params.id), req.body);
    if (!scene) {
      res.status(404).json({ error: '布景方案不存在' });
      return;
    }
    res.json(scene);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const deleted = deleteScenePlan(parseInt(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: '布景方案不存在' });
      return;
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
