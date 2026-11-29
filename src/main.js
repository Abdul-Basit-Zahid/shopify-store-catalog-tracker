/**
 * Shopify Store Catalog Tracker
 * Apify Actor Main Entrypoint
 */
import { Actor } from 'apify';
import { fetchShopifyProducts, cleanShopifyOrigin } from './shopify.js';

await Actor.init();

try {
  const input = (await Actor.getInput()) || {};
  const {
    storeUrls = ['https://allbirds.com'],
    maxProductsPerStore = 100,
    inStockOnly = false,
  } = input;

  const rawStores = Array.isArray(storeUrls) ? storeUrls : [storeUrls].filter(Boolean);
  const stores = [...new Set(rawStores)].map((s) => cleanShopifyOrigin(s)).filter(Boolean);

  if (stores.length === 0) {
    console.log('No valid store URLs provided in input.');
    await Actor.exit();
  }

  console.log(`Starting Shopify Store Catalog Tracker for ${stores.length} store(s)...`);
  console.log(`Max Products/Store: ${maxProductsPerStore} | In-Stock Only: ${inStockOnly}`);

  // Restart safety
  const kvStore = await Actor.openKeyValueStore();
  const stateKey = 'STATE_PROCESSED_STORES';
  const processedStores = new Set((await kvStore.getValue(stateKey)) || []);

  let totalProductsPushed = 0;

  for (let i = 0; i < stores.length; i++) {
    const storeOrigin = stores[i];
    if (processedStores.has(storeOrigin)) {
      console.log(`[${i + 1}/${stores.length}] Skipping previously completed store: "${storeOrigin}"`);
      continue;
    }

    console.log(`\n[${i + 1}/${stores.length}] Scraping catalog from: "${storeOrigin}"...`);
    const result = await fetchShopifyProducts(storeOrigin, {
      maxProducts: maxProductsPerStore,
      inStockOnly,
    });

    if (result.success && result.products.length > 0) {
      console.log(`✓ Retrieved ${result.products.length} products from ${storeOrigin}.`);

      for (const product of result.products) {
        // Spending limit guard
        try {
          const chargingManager = Actor.getChargingManager();
          if (chargingManager && typeof chargingManager.calculateMaxEventChargeCountWithinLimit === 'function') {
            const canCharge = chargingManager.calculateMaxEventChargeCountWithinLimit('shopify-product');
            if (canCharge < 1) {
              console.warn('Reached maximum spending limit. Stopping further processing.');
              break;
            }
          }
        } catch {
          // Local runs
        }

        await Actor.pushData(product, 'shopify-product');
        totalProductsPushed++;
      }
    } else {
      console.log(`No products found on ${storeOrigin}.`);
    }

    processedStores.add(storeOrigin);
    await kvStore.setValue(stateKey, Array.from(processedStores));
  }

  console.log(`\n======================================================`);
  console.log(`Shopify catalog extraction completed successfully!`);
  console.log(`Total Products Pushed: ${totalProductsPushed}`);
  console.log(`======================================================`);
} catch (err) {
  console.error('Fatal error during execution:', err);
  Actor.exit({ exitCode: 1 });
} finally {
  await Actor.exit();
}
