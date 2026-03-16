import { fetcher } from "@/lib/api";

export const getOrders = () => {
  return fetcher("/orders");
};

export const approveOrder = (id: string) => {
  return fetcher(`/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      status: "APPROVED"
    })
  });
};

export const rejectOrder = (id: string) => {
  return fetcher(`/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({
      status: "REJECTED"
    })
  });
};