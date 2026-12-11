import styles from "@/styles/Homepage/categories/HomepageCategoryCardSkeleton.module.css";

const HomepageCategoryCardSkeleton = () => {
  return (
    <>
      <div className={styles.cardSkeleton}></div>
      <div className={styles.cardSkeleton}></div>
      <div className={styles.cardSkeleton}></div>
    </>
  );
};

export default HomepageCategoryCardSkeleton;
