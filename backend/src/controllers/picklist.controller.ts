import { Request, Response } from 'express';
import { buildPicklist } from '../services/picklist.service';

export const generatePicklist = async (req: Request, res: Response) => {
  try {
    const { batchId } = req.params;

    const picklist = await buildPicklist(batchId);

    res.json(picklist);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate picklist' });
  }
};