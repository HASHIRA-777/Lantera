export function mergeOrders(orders: any[]) {
  const merged: Record<string, number> = {};

  orders.forEach(order => {
    order.items.forEach((item: any) => {

      if (!merged[item.name]) {
        merged[item.name] = 0;
      }

      merged[item.name] += item.quantity;

    });
  });

  return merged;
}