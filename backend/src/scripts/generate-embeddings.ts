import pool from "../lib/db.js";
import fs from "node:fs/promises";
import path from "node:path";
import PG from "pg";
import { pipeline } from "@huggingface/transformers";

const OUTPUT_PATH = path.resolve(
  process.cwd(),
  "../frontend/public/products-embedded.json",
);
const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";
