
import { Request, Response } from 'express';
import { prisma } from '../db/prisma';

export const createOrder = async (req: Request, res: Response) => {
try {

const { retailerId, items } = req.body;
let total = 0;

const orderItems = items.map((i:any)=>{
total += i.product.ptr * i.qty;
return {
productId: i.product.id,
quantity: i.qty,
price: i.product.ptr
};
});

const order = await prisma.order.create({
data:{
retailerId,
totalValue: total,
items:{ create: orderItems }
}
});

res.json(order);

}catch{
res.status(500).json({error:"Order failed"});
}
};
