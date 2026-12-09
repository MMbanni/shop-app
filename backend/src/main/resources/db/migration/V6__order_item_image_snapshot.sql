-- Existing orders receive the current first product image where available.
-- Future orders save the URL when the order item is created.
ALTER TABLE order_item
    ADD COLUMN product_image_url_snapshot VARCHAR(2048);

UPDATE order_item AS item
SET product_image_url_snapshot = image.url
FROM (
    SELECT DISTINCT ON (product_id) product_id, url, position, id
    FROM product_image
    WHERE url IS NOT NULL AND btrim(url) <> ''
    ORDER BY product_id, position, id
) AS image
WHERE item.product_id_snapshot = image.product_id
  AND item.product_image_url_snapshot IS NULL;
