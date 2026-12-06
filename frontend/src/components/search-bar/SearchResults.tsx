import { useEffect, useState } from "react";
import SearchItem from "./SearchItem";
import { api } from "@/server/api";
import { Product } from "@/types/product";
import styles from "@/styles/search-bar/SearchItem.module.css";

interface SearchResultsProps {
  searchTerm: string;
}

const SearchResults = ({ searchTerm }: SearchResultsProps) => {
  const [searchResults, setSearchResults] = useState<Product[] | undefined>(
    undefined,
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    async function fetchSearchResults() {
      if (!searchTerm.trim()) {
        setSearchResults([]);
        return;
      }
      setLoading(true);
      setError(null);

      try {
        const response = await api.post("/products/search", {
          searchTerm,
        });

        setSearchResults(response.data.products);
      } catch (error) {
        setError("Error fetching results...");
        console.error("Error fetching search results:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchSearchResults();
  }, [searchTerm]);

  if (!searchResults) return;
  if (error) return <p className={styles.searchItem}>{error}</p>;
  if (loading) return <p className={styles.searchItem}>Loading results...</p>;

  if (searchResults?.length === 0 && searchTerm)
    return <p className={styles.searchItem}>Empty products list...</p>;

  return (
    <div>
      {searchResults?.map((item) => {
        return <SearchItem key={item.id} item={item} searchTerm={searchTerm} />;
      })}
    </div>
  );
};

export default SearchResults;
