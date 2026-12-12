// ORDER CARD: bitta buyurtma — raqam, sana (KST), status, mahsulotlar, server hisoblagan summalar va ruxsat etilgan amallar.
import React from "react";
import { Button } from "@mui/material";
import { Link } from "react-router-dom";
import PawPlaceholder from "../../components/pawPlaceholder";
import { Order } from "../../../lib/types/orders";
import { OrderStatus } from "../../../lib/enums/order_enum";
import { serverApi } from "../../../lib/config";
import { formatDateTime, formatKRW } from "../../../lib/format";
import { OrderAction, orderActions, orderStatusLabel, orderSubtotal, shortOrderId } from "../../../lib/orders";

interface OrderCardProps {
  order: Order;
  busy: boolean; // shu buyurtma bo'yicha so'rov ketyapti
  onAction: (order: Order, action: OrderAction) => void;
}

const STATUS_CLASS: Record<OrderStatus, string> = {
  [OrderStatus.PAUSE]: "booked",
  [OrderStatus.PROCESS]: "checked-in",
  [OrderStatus.FINISH]: "done",
  [OrderStatus.DELETE]: "off",
};

export default function OrderCard({ order, busy, onAction }: OrderCardProps) {
  const actions = orderActions(order.orderStatus);
  const titleId = `order-${order._id}-title`;

  return (
    <article className="pf-card pf-order" aria-labelledby={titleId}>
      <header className="pf-order-head">
        <div>
          <h2 id={titleId} className="pf-order-title">
            Order #{shortOrderId(order._id)}
          </h2>
          <p className="pf-order-date pf-muted">
            <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time> KST
          </p>
        </div>
        <span className={`pf-status pf-status--${STATUS_CLASS[order.orderStatus]}`}>
          {orderStatusLabel(order.orderStatus)}
        </span>
      </header>

      <ul className="pf-order-items">
        {order.orderItems.map((item) => {
          const product = order.productData.find((p) => p._id === item.productId);
          const image = product?.productImages?.[0];
          return (
            <li key={item._id} className="pf-order-item">
              <span className="pf-order-thumb">
                {image ? (
                  <img src={`${serverApi}/${image}`} alt="" loading="lazy" />
                ) : (
                  <PawPlaceholder rounded={0} />
                )}
              </span>
              <span className="pf-order-item-name">
                {product ? (
                  <Link to={`/products/${product._id}`}>{product.productName}</Link>
                ) : (
                  <span className="pf-muted">Product no longer available</span>
                )}
                <span className="pf-order-item-qty pf-muted">
                  {item.itemQuantity} × {formatKRW(item.itemPrice)}
                </span>
              </span>
              <span className="pf-order-item-total">{formatKRW(item.itemQuantity * item.itemPrice)}</span>
            </li>
          );
        })}
      </ul>

      <dl className="pf-order-sum">
        <div>
          <dt>Items</dt>
          <dd>{formatKRW(orderSubtotal(order))}</dd>
        </div>
        <div>
          <dt>Delivery</dt>
          <dd>{order.orderDelivery === 0 ? "Free" : formatKRW(order.orderDelivery)}</dd>
        </div>
        <div className="pf-order-total">
          <dt>Total</dt>
          <dd>{formatKRW(order.orderTotal)}</dd>
        </div>
      </dl>

      {actions.length > 0 && (
        <footer className="pf-order-actions">
          {order.orderStatus === OrderStatus.PAUSE && (
            <p className="pf-order-demo pf-muted">Demo payment — Toss Payments integration planned</p>
          )}
          <div className="pf-order-buttons">
            {actions.map((action) => (
              <Button
                key={action.to}
                variant={action.danger ? "outlined" : "contained"}
                disabled={busy}
                onClick={() => onAction(order, action)}
                aria-describedby={titleId}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </footer>
      )}
    </article>
  );
}
