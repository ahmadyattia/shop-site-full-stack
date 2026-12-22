import ProductCard from "@/components/ProductCard";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import styles from "@/styles/Homepage/recently-viewed/RecentlyViewed.module.css";
import { useRef, useState, useEffect, useCallback } from "react";

const RecentlyViewed = () => {
  const { recentlyViewedProducts, error } = useRecentlyViewed();

  const carousalRef = useRef<HTMLDivElement | null>(null);
  const [hasOverflowLeft, setHasOverflowLeft] = useState(false);
  const [hasOverflowRight, setHasOverflowRight] = useState(false);

  // check overflow position for displaying a shadow when there's more content to see
  const checkOverflow = useCallback((): void => {
    const element = carousalRef.current;

    if (!element) return;

    const { scrollLeft, scrollWidth, clientWidth } = element;

    setHasOverflowLeft(scrollLeft > 1);
    setHasOverflowRight(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);

  useEffect(() => {
    const element = carousalRef.current;

    if (!element) return;

    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);

    observer.observe(element);

    element.addEventListener("scroll", checkOverflow);

    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", checkOverflow);
    };
  }, [checkOverflow]);

  return (
    <section id={styles["main"]}>
      <h1 id={styles["title"]}>Recently Viewed Products</h1>

      <div
        className={`${styles.carouselWrapper} ${hasOverflowLeft ? styles.hasOverflowLeft : ""} ${hasOverflowRight ? styles.hasOverflowRight : ""}`}
      >
        <div className={`${styles.products}`} ref={carousalRef}>
          {recentlyViewedProducts?.map((product) => {
            return <ProductCard product={product} key={product.id} />;
          })}
        </div>
      </div>

      <div>
        {(recentlyViewedProducts?.length === 0 || error) && (
          <div className={styles.messageBox}>
            {recentlyViewedProducts?.length === 0 && (
              <p>
                Browse products to view them here! Log into your account to view
                saved list.
              </p>
            )}
            {error && <p>{error}</p>}
            {!error && !recentlyViewedProducts && (
              <p>An unknown error occurred. Sorry for the inconvenience!</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecentlyViewed;
