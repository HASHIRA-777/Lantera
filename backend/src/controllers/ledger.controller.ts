
import { Request, Response } from 'express';
import { prisma } from '../db/prisma';

export const getOutstanding = async (req:Request,res:Response)=>{

const retailer = await prisma.retailer.findUnique({
where:{ id: req.params.retailerId },
select:{ outstanding:true, creditLimit:true }
});

res.json(retailer);

};
