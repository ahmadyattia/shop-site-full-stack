import React, { useMemo } from "react";
import styles from "@/styles/search-bar/SearchItem.module.css";
import { Link } from "react-router-dom";
import { highlightSearchTerm } from "@/utils/highlightSearchTerm";
import { SearchProduct } from "@/hooks/useSemanticSearch";
import slugify from "@/utils/slugify";

interface SearchItemProps {
  item: SearchProduct;
  query: string;
}

const SearchItem = ({ item, query }: SearchItemProps) => {
  // useMemo prevents re-splitting the string unless the item or query changes
  const parts = useMemo(() => {
    return highlightSearchTerm(item.title, query);
  }, [item.title, query]);

  const itemCategorySlug = slugify(item.category);

  return (
    <Link
      className={styles.searchItem}
      to={`/shop/${itemCategorySlug}/${item.slug}?product_id=${item.id}`}
      aria-label={`Result: ${item.title}`}
    >
      {/* aria-hidden hides the fragmented text blocks from screen readers */}
      <span aria-hidden="true">
        {parts.map((part, index) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <mark key={`${part}-${index}`}>{part}</mark>
          ) : (
            <React.Fragment key={`${part}-${index}`}>{part}</React.Fragment>
          ),
        )}
      </span>
    </Link>
  );
};

export default SearchItem;
