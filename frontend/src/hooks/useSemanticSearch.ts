import { useState, useEffect, useRef, useCallback } from "react";

export interface SearchProduct {
  id: string;
  title: string;
  description: string;
  slug: string;
  category: string;
  score: number;
}

interface WorkerProgress {
  status: string;
  file?: string;
  progress?: number;
}
