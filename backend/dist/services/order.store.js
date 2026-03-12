"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.getOrders = getOrders;
const orders = [];
let orderCounter = 1;
function createOrder(pharmacy, items) {
    const order = {
        id: orderCounter++,
        pharmacy,
        items,
        status: "PENDING"
    };
    orders.push(order);
    return order;
}
function getOrders() {
    return orders;
}
