import { prisma } from "../../core/db/prisma";

const MAX_ORDERS_PER_BATCH = 20;

export const autoAssignSlot = async (distributorId: string) => {

  const hour = new Date().getHours();

  const slots = ["MORNING", "AFTERNOON", "EVENING"];

  const slotScores: Record<string, number> = {};

  for (const slot of slots) {

    /* ===============================
       TIME SCORE
    =============================== */
    let timeScore = 0;

    if (slot === "MORNING" && hour < 12) timeScore = 3;
    else if (slot === "AFTERNOON" && hour >= 12 && hour < 17) timeScore = 3;
    else if (slot === "EVENING" && hour >= 17) timeScore = 3;
    else timeScore = 1;

    /* ===============================
       LOAD SCORE (less load = better)
    =============================== */

    const batch = await prisma.dispatchBatch.findFirst({
      where: {
        distributorId,
        status: "PENDING",
        orders: {
          some: {
            dispatchSlot: slot
          }
        }
      },
      include: {
        orders: true
      }
    });

    const currentLoad = batch?.orders.length || 0;

    let loadScore = 0;

    if (currentLoad < MAX_ORDERS_PER_BATCH * 0.5) loadScore = 3;
    else if (currentLoad < MAX_ORDERS_PER_BATCH) loadScore = 2;
    else loadScore = 0;

    /* ===============================
       FINAL SCORE
    =============================== */

    slotScores[slot] = timeScore + loadScore;

  }

  /* ===============================
     PICK BEST SLOT
  =============================== */

  const bestSlot = Object.entries(slotScores)
    .sort((a, b) => b[1] - a[1])[0][0];

  return bestSlot;

};