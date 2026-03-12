"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.saveBatch = saveBatch;
exports.getBatch = getBatch;
exports.getAllBatches = getAllBatches;
exports.updateBatchStatus = updateBatchStatus;
const batches = [];
let batchCounter = 1;
function saveBatch(items) {
    const batch = {
        id: batchCounter++,
        items,
        status: "PENDING"
    };
    batches.push(batch);
    return batch;
}
function getBatch(id) {
    return batches.find(b => b.id === id);
}
function getAllBatches() {
    return batches;
}
function updateBatchStatus(id, status) {
    const batch = batches.find(b => b.id === id);
    if (!batch) {
        return null;
    }
    batch.status = status;
    return batch;
}
