import styles from "../styles/Order.module.css";
import OrderItem from "./OrderItem";
import orderIcon from "@/assets/images/icons/order-icon.svg";
import orderIconWhite from "@/assets/images/icons/orders_20dp_FFFFFF_FILL0_wght400_GRAD0_opsz20.svg";
import { useTheme } from "@/context/ThemeContext";
import { Order as OrderType } from "@/types/order";

const Order = ({ order }: { order: OrderType }) => {
  if (!order) return;

  const { theme } = useTheme();

  return (
    <article className={styles.mainBox}>
      <div className={styles.idSection}>
        <img src={theme === "light" ? orderIcon : orderIconWhite} alt="Order" />
        <div className={styles.orderId}>{order.id}</div>
      </div>

      <div className={styles.orderLogistics}>
        {order.shipping_method === "delivery" && (
          <div className={styles.shippingInfo}>
            Delivery to: {order.city}, {order.state}, {order.country}{" "}
            {order.zipcode}
          </div>
        )}
        {order.shipping_method === "pickup" && (
          <div className={styles.shippingInfo}>Pickup</div>
        )}
        <div className={styles.date}>Placed on: {order.date}</div>
      </div>
      <div className={styles.orderItems}>
        {order.items?.map((item) => {
          return <OrderItem key={item.id} item={item} />;
        })}
      </div>
      <div className={styles.total}>Total: ${order?.total}</div>
    </article>
  );
};

export default Order;
