# Shopify Public Product Feed Reader

Reads the public product list that many Shopify stores publish at /products.json.

It returns what the source sends at the time of the run. If the source cannot be read, you get an error. No example data is substituted.

## What you get

One row per product: ID, title, link, vendor, type, tags, lowest and highest price, discount and availability flags, variants and image links.

## Limits

- It obeys the store's robots.txt. If the feed is ruled out or switched off, you get an error.
- The feed gives no currency.
- It reads one run at a time and does not track changes over time.
- Check each store's terms before collecting or reusing its data. Images and text belong to their owners.

## Input

| Field | Meaning |
|---|---|
| `storeUrls` | Store domains or links. |
| `maxProductsPerStore` | Most products per store. |
| `inStockOnly` | Keep only products with an available variant. |

## Status

Not yet published on Apify Store. No price is set.
