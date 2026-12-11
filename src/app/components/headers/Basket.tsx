// BASKET: navbar'dagi savat menyusi. Savat useBasket orqali localStorage ("cartData") da saqlanadi.
// Narx va yetkazish bu yerda FAQAT KO'RSATISH uchun hisoblanadi (backend qoidasi bilan bir xil: 50 000₩ dan bepul, aks holda 3 000₩).
// Buyurtma yuborilganda serverga faqat [{ productId, itemQuantity }] ketadi — haqiqiy summani server hisoblaydi.
import React, { useState } from "react";
import { Badge, Box, Button, IconButton, Menu } from "@mui/material";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import Close from "@mui/icons-material/Close";
import { useHistory } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { serverApi } from "../../../lib/config";
import { toast } from "../../../lib/feedback";
import { formatKRW } from "../../../lib/format";
import { DELIVERY_FEE, FREE_DELIVERY_MIN } from "../../../lib/enums/order_enum";
import { useGlobals } from "../../hooks/useGlobals";
import OrderService from "../../services/OrderService";
import PawPlaceholder from "../pawPlaceholder";

interface BasketProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  onLoginClick: () => void;
}

export default function Basket(props: BasketProps) {
  const { cartItems, onAdd, onRemove, onDelete, onDeleteAll, onLoginClick } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const history = useHistory();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const open = Boolean(anchorEl);

  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const itemsPrice = cartItems.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const deliveryFee = itemsPrice >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  const totalPrice = itemsPrice + deliveryFee;

  /** HANDLERS */
  const handleClose = () => setAnchorEl(null);

  const proceedOrderHandler = async () => {
    if (!authMember) {
      handleClose();
      onLoginClick();
      return;
    }
    try {
      setSubmitting(true);
      await new OrderService().createOrder(cartItems);
      handleClose();
      onDeleteAll();
      setOrderBuilder(new Date()); // Orders sahifasi qayta yuklansin
      toast.success("Order created. You can pay for it in Orders.");
      history.push("/orders");
    } catch (err) {
      console.log(err);
      toast.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <IconButton
        aria-label={`Cart, ${itemCount} item${itemCount === 1 ? "" : "s"}`}
        aria-controls={open ? "basket-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <Badge badgeContent={itemCount} color="primary" max={99}>
          <ShoppingBagOutlined />
        </Badge>
      </IconButton>
      <Menu
        id="basket-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        PaperProps={{ sx: { mt: 1 } }}
        MenuListProps={{ sx: { p: 0 }, "aria-label": "Cart" }}
      >
        <Box className="pf-basket">
          <Box className="pf-basket-head">
            <strong>Cart</strong>
            {cartItems.length > 0 && (
              <Button size="small" color="inherit" onClick={onDeleteAll}>
                Clear all
              </Button>
            )}
          </Box>

          {cartItems.length === 0 ? (
            <p className="pf-basket-empty pf-muted">Your cart is empty.</p>
          ) : (
            <ul className="pf-basket-list">
              {cartItems.map((item: CartItem) => (
                <li className="pf-basket-item" key={item._id}>
                  <span className="pf-basket-thumb">
                    {item.image ? (
                      <img src={`${serverApi}/${item.image}`} alt="" />
                    ) : (
                      <PawPlaceholder rounded={8} />
                    )}
                  </span>
                  <span className="pf-basket-info">
                    <span className="pf-basket-name">{item.name}</span>
                    <span className="pf-muted">
                      {formatKRW(item.price)} × {item.quantity}
                    </span>
                  </span>
                  <span className="pf-basket-qty">
                    <IconButton
                      size="small"
                      onClick={() => onRemove(item)}
                      aria-label={`Remove one ${item.name}`}
                    >
                      <Remove fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => onAdd(item)}
                      aria-label={`Add one more ${item.name}`}
                    >
                      <Add fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => onDelete(item)}
                      aria-label={`Delete ${item.name} from cart`}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {cartItems.length > 0 && (
            <Box className="pf-basket-foot">
              <dl className="pf-basket-sum">
                <dt>Items</dt>
                <dd>{formatKRW(itemsPrice)}</dd>
                <dt>Delivery</dt>
                <dd>{deliveryFee === 0 ? "Free" : formatKRW(deliveryFee)}</dd>
                <dt className="is-total">Total</dt>
                <dd className="is-total">{formatKRW(totalPrice)}</dd>
              </dl>
              {deliveryFee > 0 && (
                <p className="pf-basket-hint pf-muted">
                  Free delivery from {formatKRW(FREE_DELIVERY_MIN)}.
                </p>
              )}
              <Button
                variant="contained"
                fullWidth
                onClick={proceedOrderHandler}
                disabled={submitting}
              >
                {authMember ? "Place order" : "Log in to order"}
              </Button>
            </Box>
          )}
        </Box>
      </Menu>
    </>
  );
}
