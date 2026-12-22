import styles from "@/styles/Homepage/categories/HomepageCategories.module.css";
import HomeCategoryCard from "./HomeCategoryCard";
import { useState, useEffect } from "react";
import { Category } from "@/types/category";
import { api } from "@/server/api";
import backArrow from "@/assets/images/icons/arrow_back_white_20px.svg";
import forwardArrow from "@/assets/images/icons/arrow_forward_white_20px.svg";
import HomepageCategoryCardSkeleton from "./HomepageCategoryCardSkeleton";

const HomepageCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    async function fetchCategories() {
      setLoading(true);
      setError(null);

      try {
        const response = await api.get("/categories");

        const categories = response.data.categories;
        setCategories(categories);
      } catch (error) {
        setError("Error loading categories...");
        console.error("Error fetching categories:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCategories();
  }, []);

  if (error) return;

  // number of slides according to categories' count
  const slidesCount = categories ? Math.ceil(categories.length / 3) : 0;

  const nextSlide = () => {
    // Loop back to start if at the end
    setCurrentIndex((prev) => (prev + 1) % slidesCount);
  };

  const prevSlide = () => {
    // Loop to end if at the start
    setCurrentIndex((prev) => (prev === 0 ? slidesCount - 1 : prev - 1));
  };

  return (
    <section id={styles.main}>
      <h1 id={styles.title}>Shop by Category</h1>
      <div id={styles.carousel}>
        <button id={styles.backBtn} onClick={prevSlide}>
          <img src={backArrow} alt="back_arrow" />
        </button>
        <div id={styles.trackWrapper}>
          <div
            id={styles.track}
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {loading ? (
              <HomepageCategoryCardSkeleton />
            ) : (
              categories.map((category) => {
                return (
                  <HomeCategoryCard key={category.name} category={category} />
                );
              })
            )}
          </div>
        </div>
        <button id={styles.forwardBtn} onClick={nextSlide}>
          <img src={forwardArrow} alt="forward_arrow" />
        </button>
      </div>
    </section>
  );
};

export default HomepageCategories;
