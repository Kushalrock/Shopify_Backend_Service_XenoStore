import { Request, Response } from 'express';
import { inventoryService } from './inventory.service';

export const inventoryController = {
  async getInventorySnapshot(req: Request, res: Response) {
  const tenantId = req.params['tenantId'] as string;
  const snapshot = await inventoryService.getInventorySnapshot(tenantId);
  res.json({ success: true, data: snapshot });
  },

  async getLowInventory(req: Request, res: Response) {
  const tenantId = req.params['tenantId'] as string;
  const threshold = parseInt(req.query['threshold'] as string) || 10;
  const lowInventory = await inventoryService.getLowInventory(tenantId, threshold);
  res.json({ success: true, data: lowInventory });
  },
};
