# Publishing Checklist: shopify-store-catalog-tracker

## 1. Actor Metadata
- **Name:** `shopify-store-catalog-tracker`
- **Title:** `Shopify Store Catalog & Price Tracker`
- **Description:** `Extract complete product catalogs, prices, variants, inventory stock, and image links from any Shopify storefront.`
- **Version:** `0.1.0`
- **Category:** E-Commerce / Competitive Pricing / Product Scrapers

## 2. Tested Performance
- Unit & Live Tests: 3/3 passed via `node --test "test/*.test.js"`.
- Tested against real store (`allbirds.com`), extracting 5 products with variants in 1.5 seconds.

## 3. PPE Pricing Setup
- **Primary Event:** `shopify-product`
  - Title: `Shopify Product`
  - Price: `$0.001`
  - Description: `Charged for each Shopify product record extracted with variants, pricing, and images.`
- **Start Event:** `apify-actor-start`
  - Title: `Actor Start`
  - Price: `$0.00005`
  - Description: `Charged once per run start.`
- **Minimum Run Limit:** `$0.01`
- Remove default `apify-default-dataset-item` result charge.
