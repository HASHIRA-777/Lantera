  import { Request, Response } from "express";
  import { pickItem, executePicklist } from "../services/warehouse.service";


  /* ===============================
    PICK SINGLE ITEM
  ================================ */

  export const pickItemController = async (req: Request, res: Response) => {

    try {

      const picklistItemId = Number(req.params.id);
      const { pickedQty } = req.body;

      const result = await pickItem(picklistItemId, pickedQty);

      res.json(result);

    } catch (error: any) {

      res.status(500).json({
        message: "Picking failed",
        error: error.message
      });

    }

  };


  /* ===============================
    EXECUTE FULL PICKLIST
  ================================ */

  export const executePicklistController = async (req: Request, res: Response) => {

    try {

      const picklistId = Number(req.params.id);

      const result = await executePicklist(picklistId);

      res.json(result);

    } catch (error: any) {

      res.status(500).json({
        message: "Execution failed",
        error: error.message
      });

    }

  };