import { prisma } from '../db/prisma';

export const pickItem = async (
  picklistItemId: number,
  pickedQty: number
) => {

  const item = await prisma.picklistItem.findUnique({
    where: { id: picklistItemId }
  });

  if (!item) {
    throw new Error('Picklist item not found');
  }

  const updated = await prisma.picklistItem.update({
    where: { id: picklistItemId },
    data: {
      pickedQty
    }
  });

  return updated;
};