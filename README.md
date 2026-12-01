# Shopify Public Product Feed Reader

Read the public product list that many Shopify stores publish at `/products.json`: one row per product with its prices, variants, availability and images.

It returns what the source sends at the time of the run. If a source cannot be read, you get an error instead. No example data is substituted.

## What you get

| Field | What it is |
| --- | --- |
| `title`, `vendor`, `productType`, `tags` | As the store publishes them |
| `minPrice`, `maxPrice`, `hasDiscount` | From the variant prices. **The feed does not say the currency** |
| `variants`, `variantCount` | Each variant with price, SKU and availability |
| `isAvailable` | Yes or no. The feed does not give stock quantities |
| `images`, `featuredImage`, `productUrl` | Image and product links |

## How to use it

1. Paste store addresses one per line.
2. Choose how many products you want from each.
3. Start the run, then open the **Output** tab.

## Input

| Field | What it does |
| --- | --- |
| `storeUrls` | Store addresses or domains, one per line |
| `maxProductsPerStore` | Most products per store (default 100, up to 5,000) |
| `inStockOnly` | Keep only products with an available variant |

## Input example

```json
{
  "storeUrls": [
    "allbirds.com"
  ],
  "maxProductsPerStore": 50
}
```

## Output example

One row from a test run on 1 December 2026. Long text and lists are shortened here with `…`.

```json
{
  "id": "6864321642576",
  "title": "Women's Recycled Tee - Logo - Heathered Grey",
  "handle": "womens-recycled-tee-logo",
  "productUrl": "https://allbirds.com/products/womens-recycled-tee-logo",
  "vendor": "Allbirds",
  "productType": "Apparel",
  "tags": [
    "allbirds::carbon-score => 5.9",
    "allbirds::cfId => color-womens-allgd-ctn-script-tee-heathered-grey",
    "…"
  ],
  "minPrice": 12,
  "maxPrice": 12,
  "hasDiscount": true,
  "isAvailable": true,
  "variantCount": 5,
  "variants": [
    {
      "id": "40260395532368",
      "title": "XS",
      "price": 12,
      "compareAtPrice": 25,
      "sku": "A10700W000",
      "available": true,
      "option1": "XS",
      "option2": null,
      "option3": null
    },
    {
      "id": "40260395565136",
      "title": "S",
      "price": 12,
      "compareAtPrice": 25,
      "sku": "A10700W001",
      "available": false,
      "option1": "S",
      "option2": null,
      "option3": null
    },
    "…"
  ],
  "images": [
    "https://cdn.shopify.com/s/files/1/1104/4168/products/A10700W001-Graphic_SS-Logo-Tee-Front-…"
  ],
  "featuredImage": "https://cdn.shopify.com/s/files/1/1104/4168/products/A10700W001-Graphic_SS-Logo-Tee-Front-…",
  "publishedAt": "2026-11-27T16:08:50-08:00",
  "updatedAt": "2026-11-30T23:02:04-08:00",
  "extractedAt": "2026-12-01T07:02:05.152Z"
}
```

## Limits

- Not every Shopify store publishes this list, and non-Shopify sites will not work.
- Prices have no currency, and may differ from what a shopper in another country sees.
- It reads the list as it is at run time. It does not keep history or send price alerts.
- It obeys the site's robots.txt.
- A store that cannot be read is named in the run log and gets no row.

## Rules and privacy

- Check each store's terms. Product text and images belong to their owners.
- This tool is independent and isn't affiliated with or endorsed by Shopify or any store.

## FAQ

**Why did a store fail?**
It may not be a Shopify store, may block the list, or its robots.txt may rule it out. The run log says which.

**Can I track price changes?**
Run it on a schedule and compare the datasets yourself.

**Does it show stock numbers?**
No, only whether a variant is available.
