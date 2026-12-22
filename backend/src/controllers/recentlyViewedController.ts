import { Response, Request } from "express";
import { AuthenticatedRequest } from "../middleware/verifyToken.js";
import { Product, RecentlyViewedProduct } from "../types/product.js";
import pool from "../lib/db.js";

export async function postRecentlyViewed(
  req: AuthenticatedRequest,
  res: Response,
) {
  const { productId } = req.body;
  const userId = req.user?.id;

  console.log(productId);

  if (!productId || !userId) {
    return res.status(400).json({
      success: false,
      error: "Missing product id or unauthenticated user.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query(
      `
            INSERT INTO recently_viewed_products (user_id, product_id, viewed_at)
            VALUES ($1, $2, NOW())
            ON CONFLICT (user_id, product_id)
            DO UPDATE SET viewed_at = NOW()
            `,
      [userId, productId],
    );

    return res.status(200).json({
      success: true,
      message: "Product added successfully as recently viewed.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error:
        "Server error encountered while trying to add the product to the db as a recently viewed.",
    });
  } finally {
    client.release();
  }
}

// merge from local storage to account
export async function mergeRecentlyViewed(
  req: AuthenticatedRequest,
  res: Response,
) {
  const { productIds } = req.body; // local storage data
  const userId = req.user?.id;

  if (!productIds || !userId) {
    return res.status(400).json({
      success: false,
      error:
        "Failed to merge from local storage due to missing or invalid product ids from the local storage or unauthenticated user.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query(
      `
        INSERT INTO recently_viewed_products (user_id, product_id, viewed_at)
        SELECT $1, u.product_id, NOW() - (u.ord * INTERVAL '1 millisecond')
        FROM UNNEST($2::uuid[]) WITH ORDINALITY AS u(product_id, ord)
        ON CONFLICT (user_id, product_id)
        DO UPDATE SET viewed_at = EXCLUDED.viewed_at
        `,
      [userId, productIds],
    );

    return res.status(200).json({
      success: true,
      message: "Recently viewed products merged successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error:
        "Server error encountered while trying to merge the local storage data into the db.",
    });
  } finally {
    client.release();
  }
}

export async function getRecentlyViewedLoggedIn(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(400).json({
      success: false,
      error: "Unauthenticated user. Failed to fetch recently viewed products.",
    });
  }

  const client = await pool.connect();

  try {
    const results = await client.query(
      `
        select p.id, 
	        p.title, 
	        p.price, 
	        p.discount_percentage, 
	        p.description, 
	        p.slug, 
	        p.creation_at, 
	        p.updated_at, 
	        json_build_object('id', c.id, 'name', c.name, 'slug', c.slug, 'image', c.image) AS category, 
            COALESCE(
                json_agg(
                json_build_object('url', pi.image)
                ) FILTER (WHERE pi.image_id IS NOT NULL), 
                '[]'::json
            ) AS images,
            rvp.viewed_at 
        from products p
        left join product_images pi ON p.id = pi.product_id
        left join categories c on p.category_id = c.id 
        left join recently_viewed_products rvp on p.id = rvp.product_id 
        where rvp.user_id = $1
        group by p.id, c.id, rvp.viewed_at 
        order by rvp.viewed_at DESC
        limit 10
        `,
      [userId],
    );

    const products: RecentlyViewedProduct[] = results.rows;

    return res.status(200).json({
      success: true,
      products,
      message: "Recently viewed products merged successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error:
        "Server error encountered while trying to fetch recently viewed from the db.",
    });
  } finally {
    client.release();
  }
}

export async function postRecentlyViewedLoggedOut(req: Request, res: Response) {
  const { productIds } = req.body;

  if (!productIds) {
    return res.status(400).json({
      success: false,
      error:
        "Failed to fetch recently viewed products. Product ids missing or corrupted.",
    });
  }

  const client = await pool.connect();

  try {
    // ordered products array according to the product ids sent from the frontend
    const results = await client.query(
      `
        select p.id, 
	        p.title, 
	        p.price, 
	        p.discount_percentage, 
	        p.description, 
	        p.slug, 
	        p.creation_at, 
	        p.updated_at, 
	        json_build_object('id', c.id, 'name', c.name, 'slug', c.slug, 'image', c.image) AS category, 
            COALESCE(
                json_agg(
                json_build_object('url', pi.image)
                ) FILTER (WHERE pi.image_id IS NOT NULL), 
                '[]'::json
            ) AS images
        from UNNEST($1::uuid[]) WITH ORDINALITY AS u(id, ord)
        join products p ON p.id = u.id
        left join product_images pi ON p.id = pi.product_id
        left join categories c on p.category_id = c.id 
        group by p.id, c.id, u.ord
        order by u.ord
        limit 10
        `,
      [productIds],
    );

    const products: Product[] = results.rows;

    return res.status(200).json({
      success: true,
      products,
      message: "Recently viewed products fetched successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error:
        "Server error encountered while trying to fetch recently viewed products from the db.",
    });
  } finally {
    client.release();
  }
}
