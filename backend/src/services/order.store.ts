type Order = {
  id: number;
  pharmacy: string;
  items: { name: string; quantity: number }[];
  status: string;
};

const orders: Order[] = [];

let orderCounter = 1;

export function createOrder(pharmacy: string, items: any[]) {
  const order = {
    id: orderCounter++,
    pharmacy,
    items,
    status: "PENDING"
  };

  orders.push(order);

  return order;
}

export function getOrders() {
  return orders;
}