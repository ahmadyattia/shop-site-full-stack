import pool from "../lib/db.js";
import fs from "node:fs/promises";
import path from "node:path";
import PG from "pg";
import { pipeline } from "@huggingface/transformers";
