import { SearchProduct } from "@/hooks/useSemanticSearch";
import { pipeline, env } from "@huggingface/transformers";
import { FeatureExtractionPipeline } from "@huggingface/transformers";

interface EmbeddedProduct {
  id: string;
  title: string;
  description: string;
  slug: string;
  category: string;
  embedding: number[];
}

// Skip local server model checks so Transformers.js pulls directly from Hugging Face's CDN
env.allowLocalModels = false;

const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";
const INDEX_URL = "/products-embedded.json";

let extractor: FeatureExtractionPipeline | null = null;
let productIndex: any = null;

let initPromise: any = null;

let indexPromise: any = null;
let modelPromise: any = null;

/**
 * 1. Fast Path: Loads ONLY the lightweight JSON catalog (~100ms).
 * Enables instant keyword search while the heavier Wasm model downloads.
 */
async function loadProductIndex() {
  if (productIndex) return productIndex;

  if (!indexPromise) {
    indexPromise = fetch(INDEX_URL)
      .then((res) => {
        if (!res.ok)
          throw new Error(`Failed to fetch search index ${res.status}`);

        return res.json();
      })
      .then((data) => {
        productIndex = data;
        return data;
      })
      .catch((error) => {
        indexPromise = null;
        throw error;
      });
  }

  return indexPromise;
}

/**
 * 2. AI Path: Downloads & initializes the quantized Wasm model in parallel.
 */
async function loadAIModel() {
  if (extractor) return extractor;

  if (!modelPromise) {
    modelPromise = pipeline("feature-extraction", MODEL_NAME, {
      dtype: "q8", // Smaller quantized footprint for faster mobile downloads
      device: "webgpu",
      progress_callback: (progress) => {
        self.postMessage({ type: "MODEL_PROGRESS", progress });
      },
    })
      .then((loadedExtractor) => {
        extractor = loadedExtractor;
        self.postMessage({ type: "READY" });
        return loadedExtractor;
      })
      .catch((error) => {
        modelPromise = null;
        throw error;
      });
  }

  return modelPromise;
}

/**
 * Computes a normalized keyword match score (0 to 1) across title and category.
 */
function getKeywordScore(product: EmbeddedProduct, queryTokens: any) {
  const titleLower = product.title.toLowerCase();
  const categoryLower = (product.category || "").toLowerCase();

  let matchedTokens = 0;
  let titlePrefixBoost = 0;

  for (const token in queryTokens) {
    if (titleLower.includes(token)) {
      matchedTokens += 1;

      // Extra boost if a word in the title starts with the typed token (great for autocomplete)
      if (titleLower.startsWith(token) || titleLower.includes(` ${token}`)) {
        titlePrefixBoost += 0.15;
      }
    } else if (categoryLower.includes(token)) {
      matchedTokens += 0.6;
    }
  }

  if (matchedTokens === 0) return 0;

  const baseRatio = matchedTokens / queryTokens.length;
  return Math.min(1, baseRatio + titlePrefixBoost);
}

/**
 * Fast keyword-only search used immediately while Wasm is still warming up.
 */
function runKeywordSearch(
  products: EmbeddedProduct[],
  trimmedQuery: string,
  topK: number,
) {
  const queryTokens = trimmedQuery.toLowerCase().split(/\s+/).filter(Boolean);
  const scored = [];

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const kwScore = getKeywordScore(product, queryTokens);

    if (kwScore > 0) {
      const { embedding, ...productPreview } = product;
      scored.push({
        ...productPreview,
        score: Number(kwScore.toFixed(3)),
        matchType: "keyword",
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

/**
 * Full Hybrid Search: Combines semantic cosine similarity + keyword boost.
 */
async function runHybridSearch(
  products: any[],
  trimmedQuery: string,
  topK: number,
  minScore: number,
) {
  const queryTokens = trimmedQuery.toLowerCase().split(/\s+/).filter(Boolean);

  if (!extractor) return;

  const output = await extractor(trimmedQuery, {
    pooling: "mean",
    normalize: true,
  });
  const queryVector = output.data;

  const scored = [];

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    const semanticScore = dotProduct(queryVector, product.embedding);
    const keywordScore = getKeywordScore(product, queryTokens);

    // Hybrid weighting: 75% semantic meaning + 25% exact keyword boost
    // Ensures exact brand/title matches jump to #1 while conceptual matches still surface
    const hybridScore = semanticScore * 0.75 + keywordScore * 0.25;

    // Keep item if either its semantic similarity is strong OR it directly matches keywords
    if (semanticScore >= minScore || keywordScore >= 0.5) {
      const { embedding, ...productPreview } = product;

      scored.push({
        ...productPreview,
        score: Number(Math.min(1, hybridScore).toFixed(3)),
        matchType:
          keywordScore > 0 && semanticScore >= minScore
            ? "hybrid"
            : keywordScore > 0
              ? "keyword"
              : "semantic",
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

/**
 * Loads both the Wasm model and the pre-computed JSON index in parallel.
 * Uses a singleton promise so multiple rapid calls don't trigger duplicate downloads.
 */
async function initializeSearchEngine() {
  if (extractor && productIndex) return;

  if (!initPromise) {
    initPromise = (async () => {
      try {
        const [loadedExtractor, loadedProducts] = await Promise.all([
          pipeline("feature-extraction", MODEL_NAME, {
            // Optional: uses WebGPU if available and automatically falls back to Wasm CPU
            device: "webgpu",
            dtype: "q8",
            progress_callback: (progress) => {
              self.postMessage({
                type: "MODEL_PROGRESS",
                progress,
              });
            },
          }),
          fetch(INDEX_URL).then((res) => {
            if (!res.ok)
              throw new Error(`Failed to fetch search index ${res.status}`);

            return res.json();
          }),
        ]);

        extractor = loadedExtractor;
        productIndex = loadedProducts;

        self.postMessage({ type: "READY" });
      } catch (error) {
        initPromise = null; // Allow retry on failure
        throw error;
      }
    })();
  }

  return initPromise;
}

/**
 * Calculates how similar two text embeddings are, returning a score from -1 to 1.
 * Because both embeddings are already normalized (scaled to a length of 1),
 * this fast multiplication gives the exact same result as full cosine similarity.
 */
function dotProduct(vecA: any, vecB: any) {
  let sum = 0;
  for (let i = 0; i < vecA.length; i++) {
    sum += vecA[i] * vecB[i];
  }

  return sum;
}

self.addEventListener("message", async (event) => {
  const { type, query, topK = 5, minScore = 0.25 } = event.data; // topK: number of top matching products

  // 1. Pre-warm the model when the user focuses the search input
  if (type === "INIT") {
    try {
      await initializeSearchEngine();
    } catch (error: any) {
      self.postMessage({ type: "ERROR", error: error.message });
    }
    return;
  }

  // 2. Run semantic search on user query
  if (type === "SEARCH") {
    const trimmedQuery = query?.trim();

    if (!trimmedQuery) {
      self.postMessage({ type: "RESULTS", query, results: [] });
      return;
    }

    try {
      // Ensure model & JSON are loaded (in case user typed before INIT finished)
      await initializeSearchEngine();
      if (!extractor || !productIndex)
        throw Error("Missing extractor or products index");

      // Convert user query into a 384-dim vector using the exact same settings as the build script
      const output = await extractor(trimmedQuery, {
        pooling: "mean",
        normalize: true,
      });

      const queryVector = output.data;

      // score every product in memory
      const scored = [];
      for (let i = 0; i < productIndex.length; i++) {
        const product = productIndex[i];
        const score = dotProduct(queryVector, product.embedding);

        // Filter out weak/unrelated matches
        if (score >= minScore) {
          // Omit the raw embedding array when sending results back to the UI thread
          const { embedding, ...productPreview } = product;
          scored.push({
            ...productPreview,
            score: Number(score.toFixed(3)),
          });
        }
      }

      // Sort highest similarity first and return top K
      scored.sort((a, b) => b.score - a.score);

      self.postMessage({
        type: "RESULTS",
        query,
        results: scored.slice(0, topK),
      });
    } catch (error: any) {
      self.postMessage({ type: "ERROR", query, error: error.message });
    }
  }
});
