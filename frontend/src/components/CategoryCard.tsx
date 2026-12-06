import { Link } from "react-router-dom";
import styles from "@/styles/CategoryCard.module.css";

interface CategoryCardProps {
  slug: string;
  name: string;
  image: string | undefined;
}

const CategoryCard = ({ slug, name, image }: CategoryCardProps) => {
  return (
    <Link className={styles.card} to={`/shop/${slug}`}>
      <h3 className={styles.name}>{name}</h3>
      {image && <img className={styles.image} src={image} alt={name} />}
    </Link>
  );
};

export default CategoryCard;
