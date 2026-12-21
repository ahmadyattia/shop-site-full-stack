import { useAuth } from "@/context/AuthContext";
import { api } from "@/server/api";
import { Product } from "@/types/product";
import { useEffect, useState } from "react";

export function useRecentlyViewed(product?: Product | null) {
  const { user } = useAuth();
  //   const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<
  //     Product[] | null
  //   >(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;

    const productId = product.id;

    const postProductToAccount = async () => {
      try {
        await api.post("/recently-viewed", { productId });
      } catch (error) {
        setError("Error saving product as recently viewed...");
      }
    };

    // add product to recently viewed if user logged in
    if (user) {
      postProductToAccount();
      return;
    }

    // user logged out, save in local storage

    // 1. Get existing data (default to an empty array if the key doesn't exist yet)
    let existingData: string[] = JSON.parse(
      localStorage.getItem("recently-viewed") || "[]",
    );

    // 2. Append the new item
    existingData.push(productId);

    // 3. recents first
    existingData.reverse();

    // 4. Remove the ID if it already exists, then put it at the front
    existingData = [productId, ...existingData.filter((id) => id != productId)];

    // 5. Cap the list to 10 products
    existingData = existingData.slice(0, 10);

    // 6. Save the updated array back to localStorage
    localStorage.setItem("recently-viewed", JSON.stringify(existingData));
  }, [user, product]);

  useEffect(() => {
    if (!user || !localStorage.getItem("recently-viewed")) return;

    // merge on login (local storage to db) and clear local storage after merge
    const mergeRecentlyViewed = async () => {
      if (localStorage.getItem("recently-viewed")) {
        let productIds: string[] = JSON.parse(
          localStorage.getItem("recently-viewed") || "[]",
        );
        if (productIds.length === 0) return;

        try {
          await api.post("/recently-viewed/merge", { productIds });
        } catch (error) {
          setError("Error merging recently viewed products...");
        }

        localStorage.removeItem("recently-viewed");
      }
    };

    // merge on login (local storage to db)
    mergeRecentlyViewed();
  }, [user]);
}
