import React, { useState, useRef, useEffect } from "react";
import styles from "@/styles/search-bar/SearchEngine.module.css";
import searchItemStyles from "@/styles/search-bar/SearchItem.module.css";
import useClickOutside from "@/hooks/useClickOutside";
import { useSemanticSearch } from "@/hooks/useSemanticSearch";
import SearchItem from "./SearchItem";
import clearSearchIcon from "@/assets/images/icons/close-icon-white.svg";
import clearSearchIconDark from "@/assets/images/icons/close_20dp_121212_FILL0_wght400_GRAD0_opsz20.svg";
import searchIcon from "@/assets/images/icons/search_20dp_808080_FILL0_wght400_GRAD0_opsz20.svg";
import { useTheme } from "@/context/ThemeContext";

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
    clearSearch,
    embeddedProducts,
  } = useSemanticSearch();

  const { theme } = useTheme();

  useClickOutside(setIsOpen, containerRef);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);

    if (e.target.value) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }

  // warm up AI model on page load
  useEffect(() => {
    warmUpModel();
  }, []);

  useEffect(() => {
    if (!isModelReady) {
      if (!loadingProgress) {
        setInputPlaceholder("Search...");
        return;
      }

      setInputPlaceholder("Loading AI model...");
      return;
    }

    setInputPlaceholder("AI model loaded...");

    const timer = setTimeout(() => {
      embeddedProducts
        ? setInputPlaceholder(`Search ${embeddedProducts.length} products...`)
        : setInputPlaceholder("Search...");
    }, 3000);

    return () => clearTimeout(timer);
  }, [isModelReady, loadingProgress, embeddedProducts?.length]);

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
      />
      {!isModelReady && (
        <span
          className={styles.loadingProgress}
          style={{ width: `${loadingProgress}%` }}
        />
      )}
      {query ? (
        <img
          src={theme === "light" ? clearSearchIconDark : clearSearchIcon}
          className={styles.searchInputIcon}
          onClick={clearSearch}
          title="clear search"
        />
      ) : (
        // label for bringing input into focus on icon click
        <label htmlFor={styles.searchInput}>
          <img
            src={searchIcon}
            className={styles.searchInputIcon}
            title="search"
          />
        </label>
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

          {results?.length === 0 &&
            !isSearching &&
            query &&
            !error &&
            !loadingProgress && (
              <p className={searchItemStyles.searchItem}>Empty list...</p>
            )}
        </div>
      )}
    </search>
  );
};

export default SearchEngine;
