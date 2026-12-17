import React, { useState, useRef } from "react";
import styles from "@/styles/search-bar/SearchEngine.module.css";
import searchItemStyles from "@/styles/search-bar/SearchItem.module.css";
import useClickOutside from "@/hooks/useClickOutside";
import { useSemanticSearch } from "@/hooks/useSemanticSearch";
import SearchItem from "./SearchItem";

const SearchEngine = () => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLElement>(null);
  const {
    query,
    setQuery,
    results,
    loadingProgress,
    error,
    isSearching,
    warmUpModel,
  } = useSemanticSearch();

  useClickOutside(setIsOpen, containerRef);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);

    if (e.target.value) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }

  return (
    <search id={styles.searchBar} ref={containerRef}>
      <input
        id={styles.searchInput}
        type="text"
        placeholder="Search..."
        aria-label="Search..."
        role="search"
        onChange={handleChange}
        value={query}
        onFocus={warmUpModel}
      />
      {isOpen && (
        <div id={`${styles.searchDropdown}`}>
          {loadingProgress && (
            <p className={searchItemStyles.searchItem}>
              Loading {Number(loadingProgress.toFixed(2))}%
            </p>
          )}

          {error && (
            <p className={searchItemStyles.searchItem}>
              Error encountered. Try again later...
            </p>
          )}

          {results.map((item) => {
            return <SearchItem key={item.id} item={item} query={query} />;
          })}

          {results?.length === 0 && !isSearching && query && (
            <p className={searchItemStyles.searchItem}>
              Empty list. Try typing a more relevent search term...
            </p>
          )}
        </div>
      )}
    </search>
  );
};

export default SearchEngine;
