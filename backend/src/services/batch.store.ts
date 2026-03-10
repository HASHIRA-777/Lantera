type Batch = {
  id: number;
  items: Record<string, number>;
  status: string;
};

const batches: Batch[] = [];

let batchCounter = 1;

export function saveBatch(items: Record<string, number>) {
  const batch = {
    id: batchCounter++,
    items,
    status: "PENDING"
  };

  batches.push(batch);

  return batch;
}

export function getBatch(id: number) {
  return batches.find(b => b.id === id);
}

export function getAllBatches() {
  return batches;
}

export function updateBatchStatus(id: number, status: string) {
  const batch = batches.find(b => b.id === id);

  if (!batch) {
    return null;
  }

  batch.status = status;

  return batch;
}