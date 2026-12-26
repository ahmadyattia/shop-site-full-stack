import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import styles from "@/styles/Cart/AddToCartBtn.module.css";
import { Product } from "@/types/product";
import cartIcon from "@/assets/images/icons/shopping_cart.svg";

interface AddToCartBtnProps {
  product: Product;
}

const AddToCartBtn = ({ product }: AddToCartBtnProps) => {
  const { cart, handleAddToCart, handleRemoveFromCart } = useCart();
  const [isInCart, setIsInCart] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // if the cart gets updated, update the UI
  useEffect(() => {
    setIsInCart(cart.some((item) => item.id == product.id));
  }, [cart]);

  return (
    <div>
      {isInCart ? (
        <button
          className={styles.addedToCartBtn}
          onClick={() => {
            // remove entirely from the cart
            handleRemoveFromCart(product, 0, true);
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {isHovered ? (
            <span className={styles.label}>Remove -</span>
          ) : (
            <span className={styles.label}>-</span>
          )}
          <img src={cartIcon} alt="" />
        </button>
      ) : (
        <button
          className={styles.addToCartBtn}
          onClick={() => {
            handleAddToCart(product, 1);
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {isHovered ? (
            <span className={styles.label}>Add to cart +</span>
          ) : (
            <span className={styles.label}>+</span>
          )}
          <img src={cartIcon} alt="" />
        </button>
      )}
    </div>
  );
};

export default AddToCartBtn;
