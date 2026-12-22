import { useAuth } from "@/context/AuthContext";
import { api } from "@/server/api";
import { Product, RecentlyViewedProduct } from "@/types/product";
import { useEffect, useState } from "react";
export function useRecentlyViewed(product?: Product | null) {
  const { user } = useAuth();
  const [recentlyViewedProducts, setRecentlyViewedProducts] = useState<
    RecentlyViewedProduct[] | undefined
  >([]);
  const [error, setError] = useState<string | null>(null);
  const [isMerged, setIsMerged] = useState(true);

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

    // 2. Append the new item, recents first
    existingData = [productId, ...existingData];

    // 3. Remove the ID if it already exists, then put it at the front
    existingData = [productId, ...existingData.filter((id) => id != productId)];

    // 4. Cap the list to 10 products
    existingData = existingData.slice(0, 10);

    // 5. Save the updated array back to localStorage
    localStorage.setItem("recently-viewed", JSON.stringify(existingData));
  }, [user, product]);

  useEffect(() => {
    if (!user) {
      if (!localStorage.getItem("recently-viewed")) {
        setIsMerged(true);
      } else {
        setIsMerged(false);
      }
      return;
    }

    // merge on login (local storage to db) and clear local storage after merge
    const mergeRecentlyViewed = async () => {
      if (localStorage.getItem("recently-viewed")) {
        // user just logged in and local storage populated

        setIsMerged(false);
        let productIds: string[] = JSON.parse(
          localStorage.getItem("recently-viewed") || "[]",
        );
        if (productIds.length === 0) return;

        try {
          await api.post("/recently-viewed/merge", { productIds });

          setIsMerged(true);
        } catch (error) {
          setError("Error merging recently viewed products...");
        }

        localStorage.removeItem("recently-viewed");
      }
    };

    // merge on login (local storage to db)
    mergeRecentlyViewed();
  }, [user]);

  // fetch recently viewed on mount and on user change
  useEffect(() => {
    setError(null);

    async function fetchRecentlyViewedFromDB() {
      try {
        const response = await api.get("/recently-viewed/logged-in");
        setRecentlyViewedProducts(response.data.products);
      } catch (error) {
        setError("Error while fetching data. Sorry for the inconvenience!");
        setRecentlyViewedProducts(undefined);
      }
    }

    async function fetchRecentlyViewedFromLocalStorage() {
      if (!localStorage.getItem("recently-viewed")) {
        // user logged out and empty local storage

        setRecentlyViewedProducts([]);
        return;
      }

      let productIds: string[] = JSON.parse(
        localStorage.getItem("recently-viewed") || "[]",
      );

      if (productIds.length === 0) return;

      try {
        const response = await api.post("/recently-viewed/logged-out", {
          productIds,
        });

        setRecentlyViewedProducts(response.data.products);
      } catch (error) {
        setError("Error while fetching data. Sorry for the inconvenience!");
        setRecentlyViewedProducts(undefined);
      }
    }

    if (user && isMerged) {
      fetchRecentlyViewedFromDB();
      return;
    }
    if (!user) {
      fetchRecentlyViewedFromLocalStorage();
      return;
    }
  }, [user, isMerged]);

  return { recentlyViewedProducts, error };
}
