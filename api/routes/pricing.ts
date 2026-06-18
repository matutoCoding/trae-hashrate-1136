import { Router, Request, Response } from 'express';
import {
  getAllPricingTiers,
  getPricingTierById,
  createPricingTier,
  updatePricingTier,
  deletePricingTier,
  calculatePrice,
} from '../services/pricing.js';
import { getScenePlanById } from '../services/scenePlans.js';

const router = Router();

router.get('/tiers', (_req: Request, res: Response) => {
  try {
    const tiers = getAllPricingTiers();
    res.json(tiers);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/tiers', (req: Request, res: Response) => {
  try {
    const tier = createPricingTier(req.body);
    res.status(201).json(tier);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/tiers/:id', (req: Request, res: Response) => {
  try {
    const tier = updatePricingTier(parseInt(req.params.id), req.body);
    if (!tier) {
      res.status(404).json({ error: '档位不存在' });
      return;
    }
    res.json(tier);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/tiers/:id', (req: Request, res: Response) => {
  try {
    const deleted = deletePricingTier(parseInt(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: '档位不存在' });
      return;
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/calculate', (req: Request, res: Response) => {
  try {
    const { totalHours, scenePlanId } = req.body;
    let scenePlanFee = 0;
    if (scenePlanId) {
      const scenePlan = getScenePlanById(scenePlanId);
      if (scenePlan) {
        scenePlanFee = scenePlan.extraFee;
      }
    }
    const result = calculatePrice(totalHours, scenePlanFee);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
