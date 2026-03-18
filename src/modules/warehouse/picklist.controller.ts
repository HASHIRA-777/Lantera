import { Request, Response } from 'express';
import { buildPicklist } from './picklist.service';

export const generatePicklist = async (req: Request, res: Response) => {
  try {
    const { batchId } = req.params;

    const picklist = await buildPicklist(batchId);

    res.json(picklist);
  } catch (error: any) {
  console.error("Picklist generation error:", error);
  res.status(500).json({
    error: "Failed to generate picklist",
    details: error.message
  });
}

};