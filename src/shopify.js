/**
 * Shopify Store Catalog Extractor
 * Queries Shopify's open /products.json endpoint to extract complete store catalogs.
 */

import { safeFetch } from './safe-http.js';

/**
 * Normalizes input domain into a clean origin URL
 */
export function cleanShopifyOrigin(input) {
  let domain = String(input).trim();
  if (!/^https?:\/\//i.test(domain)) {
    domain = `https://${domain}`;
  }
  try {
    const parsed = new URL(domain);
    return parsed.origin;
  } catch {
    return `https://${domain.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')}`;
  }
}

/**
 * Normalizes a raw Shopify product object into a clean structured record
 */
export function normalizeShopifyProduct(raw, origin) {
  const id = String(raw.id || '');
  const title = String(raw.title || '').trim();
  const handle = String(raw.handle || '').trim();
  const productUrl = `${origin}/products/${handle}`;
  const vendor = String(raw.vendor || '').trim();
  const productType = String(raw.product_type || '').trim();

  // Parse tags
  let tags = [];
  if (Array.isArray(raw.tags)) {
    tags = raw.tags;
  } else if (typeof raw.tags === 'string') {
    tags = raw.tags.split(',').map((t) => t.trim()).filter(Boolean);
  }

  // Parse variants
  const rawVariants = Array.isArray(raw.variants) ? raw.variants : [];
  let minPrice = Infinity;
  let maxPrice = -Infinity;
  let isAvailable = false;
  let hasDiscount = false;

  const variants = rawVariants.map((v) => {
    const price = parseFloat(v.price) || 0;
    const comparePrice = v.compare_at_price ? parseFloat(v.compare_at_price) : null;
    const available = v.available !== false;

    if (price < minPrice) minPrice = price;
    if (price > maxPrice) maxPrice = price;
    if (available) isAvailable = true;
    if (comparePrice && comparePrice > price) hasDiscount = true;

    return {
      id: String(v.id || ''),
      title: v.title || 'Default Title',
      price,
      compareAtPrice: comparePrice,
      sku: v.sku || '',
      available,
      option1: v.option1 || null,
      option2: v.option2 || null,
      option3: v.option3 || null,
    };
  });

  if (minPrice === Infinity) minPrice = 0;
  if (maxPrice === -Infinity) maxPrice = 0;

  // Images
  const rawImages = Array.isArray(raw.images) ? raw.images : [];
  const imageUrls = rawImages
    .map((img) => (typeof img === 'string' ? img : img.src))
    .filter(Boolean);

  return {
    id,
    title,
    handle,
    productUrl,
    vendor,
    productType,
    tags,
    minPrice,
    maxPrice,
    hasDiscount,
    isAvailable,
    variantCount: variants.length,
    variants,
    images: imageUrls,
    featuredImage: imageUrls[0] || null,
    publishedAt: raw.published_at || null,
    updatedAt: raw.updated_at || null,
    extractedAt: new Date().toISOString(),
  };
}

/**
 * Fetches products from a Shopify store using /products.json pagination
 */
export async function fetchShopifyProducts(targetUrl, options = {}) {
  const { maxProducts = 100, inStockOnly = false } = options;
  const origin = cleanShopifyOrigin(targetUrl);
  const products = [];
  const limitPerPage = 250;
  let page = 1;
  let hasMore = true;
  let answered = false; // a real product list was received
  let problem = 'no product list in the reply';

  try {
    while (hasMore && products.length < maxProducts) {
      const endpoint = `${origin}/products.json?limit=${limitPerPage}&page=${page}`;
      const resp = await safeFetch(endpoint, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; OpenWebCheck/2.0)',
          'Accept': 'application/json',
        },
        timeoutMs: 10000,
        maxBytes: 20 * 1024 * 1024,
      });

      if (!resp.ok) {
        problem = `HTTP ${resp.status}`;
        break;
      }

      const data = JSON.parse(await resp.text());
      if (!Array.isArray(data?.products)) break;
      answered = true;
      const rawList = data.products;
      if (rawList.length === 0) {
        hasMore = false;
        break;
      }

      for (const item of rawList) {
        const product = normalizeShopifyProduct(item, origin);
        if (inStockOnly && !product.isAvailable) continue;
        products.push(product);
        if (products.length >= maxProducts) break;
      }

      if (rawList.length < limitPerPage) {
        hasMore = false;
      } else {
        page++;
      }
    }

  } catch (err) {
    problem = err.message;
  }

  // Keep any real products we already read, even if a later page failed.
  if (products.length > 0 || answered) {
    return { success: true, origin, totalExtracted: products.length, products };
  }

  return {
    success: false,
    origin,
    totalExtracted: 0,
    products: [],
    error: `Could not read ${origin}/products.json (${problem}). The site may not be a Shopify store or may block this.`,
  };
}
