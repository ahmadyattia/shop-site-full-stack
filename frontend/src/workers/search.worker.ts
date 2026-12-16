import { pipeline, env } from "@huggingface/transformers";

// Skip local server model checks so Transformers.js pulls directly from Hugging Face's CDN
env.allowLocalModels = false;

const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";
const INDEX_URL = "/products-embedded.json";

let extractor: any = null;
let productIndex: any = null;
let initPromise: any = null;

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
