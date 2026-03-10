import { Request, Response } from "express";
import { completeDispatch } from "../services/dispatch.service";

export const dispatchBatch = async (req: Request, res: Response) => {

  try {

    const { batchId } = req.params;

    const result = await completeDispatch(batchId);

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Dispatch failed",
      error
    });

  }

};
