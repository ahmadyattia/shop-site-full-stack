import pool from "../lib/db.js";
import fs from "node:fs/promises";
import path from "node:path";
import { pipeline } from "@huggingface/transformers";

const OUTPUT_PATH = path.resolve(
  process.cwd(),
  "../frontend/public/products-embedded.json",
);
const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";

async function generateEmbeddings() {
  console.log("1. Connecting to PostgreSQL...");
  const client = await pool.connect();

  try {
    const response = await client.query(
      `SELECT 
                p.id,
                p.title,
                p.description,
                p.slug,
                c.name AS category
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id`,
    );

    const products = response.rows;

    if (products.length === 0) {
      console.warn("No products found in the database.");
      return;
    }

    console.log(
      `2. Loaded ${products.length} products. Initializing AI model (${MODEL_NAME})...`,
    );
    const extractor = await pipeline("feature-extraction", MODEL_NAME, {
      device: "cpu",
    });

    console.log("3. Generating vector embeddings...");
    const slimSearchIndex = [];

    for (const product of products) {
      // Combine key attributes into one descriptive string so the model captures full meaning
      const textToEmbed = [
        product.id,
        product.title,
        product.description,
        product.slug,
        product.category,
      ]
        .filter(Boolean)
        .join(" - ");

      // pooling: 'mean' and normalize: true are required for fast dot-product similarity later
      const output = await extractor(textToEmbed, {
        pooling: "mean",
        normalize: true,
      });

      // Round floats to 5 decimal places to shrink JSON file size by ~40% with negligible accuracy loss
      const compactEmbedding = Array.from(output.data).map((num) =>
        Number(num.toFixed(5)),
      );

      // Push ONLY the slim fields needed by the Web Worker and dropdown UI
      slimSearchIndex.push({
        id: product.id,
        title: product.title,
        description: product.description,
        slug: product.slug,
        category: product.category,
        embedding: compactEmbedding,
      });
    }

    // Ensure the target directory exists, then write minified JSON (no extra whitespace)
    await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
    await fs.writeFile(OUTPUT_PATH, JSON.stringify(slimSearchIndex));

    const stats = await fs.stat(OUTPUT_PATH);
    const fileSizeKB = (stats.size / 1024).toFixed(1);

    console.log(
      `✅ Success! Saved ${slimSearchIndex.length} embedded products to ${OUTPUT_PATH} (${fileSizeKB} KB)`,
    );
  } catch (error) {
    console.error("❌ Error generating embeddings:", error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

generateEmbeddings();
