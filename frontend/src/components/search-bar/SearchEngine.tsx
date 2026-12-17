import React, { useState, useRef, useEffect } from "react";
import styles from "@/styles/search-bar/SearchEngine.module.css";
import searchItemStyles from "@/styles/search-bar/SearchItem.module.css";
import useClickOutside from "@/hooks/useClickOutside";
import { useSemanticSearch } from "@/hooks/useSemanticSearch";
import SearchItem from "./SearchItem";

const SearchEngine = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputPlaceholder, setInputPlaceholder] = useState("Search...");
  const containerRef = useRef<HTMLElement>(null);
  const {
    query,
    setQuery,
    results,
    loadingProgress,
    error,
    isSearching,
    warmUpModel,
    isModelReady,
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

  useEffect(() => {
    if (!isModelReady) {
      setInputPlaceholder("Search...");
      return;
    }

    setInputPlaceholder("AI model loaded...");

    const timer = setTimeout(() => {
      setInputPlaceholder("Search...");
    }, 5000);

    return () => clearTimeout(timer);
  }, [isModelReady]);

  return (
    <search id={styles.searchBar} ref={containerRef}>
      <input
        id={styles.searchInput}
        type="text"
        placeholder={inputPlaceholder}
        aria-label="Search..."
        role="search"
        onChange={handleChange}
        value={query}
        onFocus={warmUpModel}
      />
      {!isModelReady && (
        <span
          className={styles.loadingProgress}
          style={{ width: `${loadingProgress}%` }}
        />
      )}
      {isOpen && (
        <div id={`${styles.searchDropdown}`}>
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
