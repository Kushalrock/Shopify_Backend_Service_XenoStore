import { Request, Response } from 'express';
import { topSellingService } from './topSelling.service';

export const topSellingController = {
  async getTopSellingProducts(req: Request, res: Response) {
  const tenantId = req.params['tenantId'] as string;
  const limit = parseInt(req.query['limit'] as string) || 5;
  const data = await topSellingService.getTopSellingProducts(tenantId, limit);
  res.json({ success: true, data });
  },
};
