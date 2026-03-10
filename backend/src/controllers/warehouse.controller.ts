import { Request, Response } from 'express';
import { pickItem } from '../services/warehouse.service';

export const pickProduct = async (req: Request, res: Response) => {

  try {

    const { picklistItemId, pickedQty } = req.body;

    const result = await pickItem(picklistItemId, pickedQty);

    res.json({
      message: 'Item picked successfully',
      data: result
    });

  } catch (error) {

    res.status(500).json({
      message: 'Picking failed',
      error
    });

  }

};