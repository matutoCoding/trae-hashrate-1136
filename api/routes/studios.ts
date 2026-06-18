import { Router, Request, Response } from 'express';
import {
  getAllStudios,
  getStudioById,
  createStudio,
  updateStudio,
  deleteStudio,
} from '../services/studios.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  try {
    const studios = getAllStudios();
    res.json(studios);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const studio = getStudioById(parseInt(req.params.id));
    if (!studio) {
      res.status(404).json({ error: '影棚不存在' });
      return;
    }
    res.json(studio);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const studio = createStudio(req.body);
    res.status(201).json(studio);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const studio = updateStudio(parseInt(req.params.id), req.body);
    if (!studio) {
      res.status(404).json({ error: '影棚不存在' });
      return;
    }
    res.json(studio);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const deleted = deleteStudio(parseInt(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: '影棚不存在' });
      return;
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
