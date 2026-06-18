import { Router, Request, Response } from 'express';
import { getAllBills, getBillById, markBillPaid, getDashboardStats } from '../services/bills.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  try {
    const bills = getAllBills();
    res.json(bills);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/stats', (_req: Request, res: Response) => {
  try {
    const stats = getDashboardStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const bill = getBillById(parseInt(req.params.id));
    if (!bill) {
      res.status(404).json({ error: '账单不存在' });
      return;
    }
    res.json(bill);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/pay', (req: Request, res: Response) => {
  try {
    const bill = markBillPaid(parseInt(req.params.id));
    if (!bill) {
      res.status(404).json({ error: '账单不存在' });
      return;
    }
    res.json(bill);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
