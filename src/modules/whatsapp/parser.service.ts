import { prisma } from "../../core/db/prisma";

/* ===============================
   NORMALIZE
================================ */

const normalize = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

/* ===============================
   ALIAS MAP
================================ */

const aliasMap: Record<string, string> = {
  pcm: "paracetamol",
  calpol: "paracetamol",
  dolo: "dolo",
  crocin: "crocin"
};

/* ===============================
   LEVENSHTEIN
================================ */

const levenshtein = (a: string, b: string): number => {

  const matrix: number[][] = [];

  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {

      if (b[i - 1] === a[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }

    }
  }

  return matrix[b.length][a.length];
};

/* ===============================
   QUANTITY + UNIT
================================ */

const extractQuantity = (text: string) => {

  const match = text.match(/\d+/);
  if (!match) return { qty: 0 };

  let qty = parseInt(match[0]);

  if (text.includes("box")) qty *= 10;
  if (text.includes("strip")) qty *= 1;

  return { qty };
};

/* ===============================
   GET RETAILER HISTORY
================================ */

const getRetailerHistory = async (retailerId: string) => {

  const history = await prisma.orderItem.findMany({
    where: {
      order: {
        retailerId
      }
    },
    include: {
      product: true
    }
  });

  const frequencyMap: Record<string, number> = {};

  for (const item of history) {
    frequencyMap[item.productId] =
      (frequencyMap[item.productId] || 0) + item.quantity;
  }

  return frequencyMap;
};

/* ===============================
   STRICT MATCH (EXACT)
================================ */

const strictMatch = (input: string, products: any[]) => {
  return products.find(p =>
    p.name.toLowerCase() === input
  );
};

/* ===============================
   SEMI MATCH (CONTAINS)
================================ */

const semiMatch = (input: string, products: any[]) => {
  return products.find(p =>
    p.name.toLowerCase().includes(input)
  );
};

/* ===============================
   SMART MATCH (AI)
================================ */

const smartMatch = (
  input: string,
  products: any[],
  history: Record<string, number>
) => {

  let bestProduct = null;
  let bestScore = -999;

  for (const product of products) {

    let score = 0;
    const name = product.name.toLowerCase();

    /* FUZZY */
    const dist = levenshtein(input, name);
    score -= dist;

    /* CONTAINS */
    if (name.includes(input)) score += 10;

    /* HISTORY BOOST */
    if (history[product.id]) {
      score += history[product.id] * 0.5;
    }

    if (score > bestScore) {
      bestScore = score;
      bestProduct = product;
    }

  }

  return bestProduct;
};

/* ===============================
   MAIN AI PARSER (UPGRADED)
================================ */

export const parseOrderMessage = async (
  message: string,
  retailerId?: string
) => {

  const cleaned = normalize(message);

  const parts = cleaned.split(/,|\n|and/);

  const products = await prisma.product.findMany();

  let history: Record<string, number> = {};

  if (retailerId) {
    history = await getRetailerHistory(retailerId);
  }

  const items: any[] = [];

  for (const part of parts) {

    let text = part.trim();
    if (!text) continue;

    /* ------------------
       APPLY ALIAS
    ------------------ */

    for (const key in aliasMap) {
      if (text.includes(key)) {
        text = text.replace(key, aliasMap[key]);
      }
    }

    /* ------------------
       QUANTITY
    ------------------ */

    const { qty } = extractQuantity(text);
    if (!qty) continue;

    /* ------------------
       PRODUCT NAME
    ------------------ */

    const nameOnly = text.replace(/\d+/g, "").trim();

    /* ===============================
       MATCH PRIORITY SYSTEM
    =============================== */

    let product = strictMatch(nameOnly, products);

    if (!product) {
      product = semiMatch(nameOnly, products);
    }

    if (!product) {
      product = smartMatch(nameOnly, products, history);
    }

    if (!product) continue;

    items.push({
      productId: product.id,
      quantity: qty
    });

  }

  return items;
};