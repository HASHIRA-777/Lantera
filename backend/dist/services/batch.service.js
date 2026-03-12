"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mergeOrders = mergeOrders;
function mergeOrders(orders) {
    const merged = {};
    orders.forEach(order => {
        order.items.forEach((item) => {
            if (!merged[item.name]) {
                merged[item.name] = 0;
            }
            merged[item.name] += item.quantity;
        });
    });
    return merged;
}
