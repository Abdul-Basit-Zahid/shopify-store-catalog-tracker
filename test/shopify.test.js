import { describe, it, test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanShopifyOrigin, normalizeShopifyProduct, fetchShopifyProducts } from '../src/shopify.js';

describe('Shopify Store Catalog Tracker Tests', () => {
  it('should clean and normalize store origins', () => {
    assert.equal(cleanShopifyOrigin('allbirds.com'), 'https://allbirds.com');
    assert.equal(cleanShopifyOrigin('https://gymshark.com/collections/all'), 'https://gymshark.com');
    assert.equal(cleanShopifyOrigin('http://shop.example.com/'), 'http://shop.example.com');
  });

  it('should normalize product data with variants and price ranges', () => {
    const raw = {
      id: 1234567,
      title: 'Classic Wool Runner',
      handle: 'classic-wool-runner',
      vendor: 'Allbirds',
      product_type: 'Shoes',
      tags: 'men, wool, running',
      variants: [
        { id: 101, title: 'Size 8', price: '95.00', compare_at_price: '110.00', available: true, sku: 'WR-8' },
        { id: 102, title: 'Size 9', price: '105.00', compare_at_price: null, available: true, sku: 'WR-9' },
        { id: 103, title: 'Size 10', price: '95.00', compare_at_price: null, available: false, sku: 'WR-10' },
      ],
      images: [
        { src: 'https://cdn.shopify.com/image1.jpg' },
        { src: 'https://cdn.shopify.com/image2.jpg' },
      ],
    };

    const product = normalizeShopifyProduct(raw, 'https://allbirds.com');
    assert.equal(product.id, '1234567');
    assert.equal(product.title, 'Classic Wool Runner');
    assert.equal(product.productUrl, 'https://allbirds.com/products/classic-wool-runner');
    assert.equal(product.minPrice, 95);
    assert.equal(product.maxPrice, 105);
    assert.equal(product.hasDiscount, true);
    assert.equal(product.isAvailable, true);
    assert.equal(product.variantCount, 3);
    assert.equal(product.images.length, 2);
    assert.equal(product.featuredImage, 'https://cdn.shopify.com/image1.jpg');
    assert.deepEqual(product.tags, ['men', 'wool', 'running']);
  });

  it('should fetch products from Shopify store', async () => {
    const res = await fetchShopifyProducts('allbirds.com', { maxProducts: 5 });
    assert.equal(res.success, true);
    assert.ok(res.products.length > 0);
    assert.ok(res.products[0].title);
    assert.ok(res.products[0].variants.length > 0);
  });
});

test('refuses private network addresses', async () => {
  for (const url of ['http://127.0.0.1:9/x', 'http://[::ffff:127.0.0.1]/x', 'http://localtest.me/x']) {
    const res = await fetchShopifyProducts(url);
    assert.equal(res.success, false, url);
    assert.match(res.error, /private network/, url);
    assert.equal((res.products || []).length, 0);
  }
});
