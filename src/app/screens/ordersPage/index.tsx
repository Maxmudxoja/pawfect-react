// ORDERS PAGE (/orders, faqat login bo'lganda): status tab'lari, buyurtmalar ro'yxati, amallar va sahifalash.
// Tab va sahifa URL'da (?status=PROCESS&page=2) — Back ishlaydi. Faqat faol tab'ning buyurtmalari yuklanadi.
// Amallar faqat ORDER_TRANSITIONS ruxsat bergan o'tishlar uchun, har biri tasdiqlash oynasi bilan.
import React, { useEffect, useMemo, useState } from "react";
import { Button, Container, Skeleton, Tab, Tabs } from "@mui/material";
import { Link, useHistory, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import OrderCard from "./OrderCard";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../../hooks/useGlobals";
import { setOrders } from "./slice";
import { retrieveOrders } from "./selector";
import { Order } from "../../../lib/types/orders";
import { LoadStatus } from "../../../lib/types/common";
import { OrderStatus } from "../../../lib/enums/order_enum";
import { confirmAction, getErrorMessage, toast } from "../../../lib/feedback";
import { formatKRW } from "../../../lib/format";
import {
  ORDER_TABS,
  OrderAction,
  OrdersQuery,
  buildOrdersQuery,
  parseOrdersQuery,
} from "../../../lib/orders";
import "../../../css/orders.css";

export const ORDERS_PAGE_SIZE = 5;

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setOrders: (data: Order[]) => dispatch(setOrders(data)),
});
const ordersRetriever = createSelector(retrieveOrders, (orders) => ({ orders }));

const EMPTY_TEXT: Record<OrderStatus, string> = {
  [OrderStatus.PAUSE]: "No unpaid orders.",
  [OrderStatus.PROCESS]: "No orders in progress.",
  [OrderStatus.FINISH]: "No completed orders yet.",
  [OrderStatus.DELETE]: "No cancelled orders.",
};

// Amal xatosi: backend { code, message } + foydalanuvchiga keyingi qadam.
const actionErrorMessage = (err: any): string => {
  const message = getErrorMessage(err);
  switch (err?.response?.status) {
    case 409: // OUT_OF_STOCK: to'lov paytida qoldiq yetmadi
      return `${message} Cancel this order and place a new one with fewer items.`;
    case 400: // INVALID_ORDER_TRANSITION: status allaqachon o'zgargan
    case 404:
      return `${message} The list has been refreshed.`;
    default:
      return message;
  }
};

export default function OrdersPage() {
  const history = useHistory();
  const location = useLocation();
  const { authMember, authChecked, orderBuilder, setOrderBuilder } = useGlobals();
  const { setOrders } = actionDispatch(useDispatch());
  const { orders } = useSelector(ordersRetriever);
  const query = useMemo(() => parseOrdersQuery(location.search), [location.search]);
  const queryKey = buildOrdersQuery(query);

  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const go = (next: OrdersQuery) => {
    const search = buildOrdersQuery(next);
    if (search !== location.search) history.push({ pathname: "/orders", search });
  };

  // Login tekshiruvi tugagach ham member bo'lmasa — bosh sahifaga.
  useEffect(() => {
    if (authChecked && !authMember) history.replace("/");
  }, [authChecked, authMember, history]);

  useEffect(() => {
    if (!authMember) return;
    let cancelled = false;
    setStatus("loading");
    const { status: orderStatus, page } = parseOrdersQuery(queryKey);
    new OrderService()
      .getMyOrders({ orderStatus, page, limit: ORDERS_PAGE_SIZE })
      .then((data) => {
        if (cancelled) return;
        setOrders(data);
        setStatus("ready");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err));
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey, orderBuilder, reloadKey, authMember?._id]);

  /** HANDLERS */
  const handleAction = async (order: Order, action: OrderAction) => {
    const confirmed = await confirmAction({
      title: action.confirmTitle,
      message:
        action.to === OrderStatus.PROCESS
          ? `${formatKRW(order.orderTotal)} will be charged. This is a demo payment — no real money is taken.`
          : action.to === OrderStatus.DELETE
            ? "The order will move to Cancelled. This can't be undone."
            : undefined,
      confirmText: action.confirmText,
      cancelText: action.danger ? "Keep order" : "Not now",
    });
    if (!confirmed) return;

    setBusyId(order._id);
    try {
      await new OrderService().updateOrder({ orderId: order._id, orderStatus: action.to });
      toast.success(action.done);
      setOrderBuilder(new Date());
      go({ status: action.to, page: 1 }); // buyurtma yangi tab'ga o'tdi
    } catch (err: any) {
      console.log("Error, handleAction: ", err);
      toast.error(actionErrorMessage(err));
      if (err?.response?.status === 400 || err?.response?.status === 404) setReloadKey((k) => k + 1);
    } finally {
      setBusyId(null);
    }
  };

  if (!authChecked || !authMember) return <OrdersSkeleton />;

  const hasPrev = query.page > 1;
  const hasNext = status === "ready" && orders.length === ORDERS_PAGE_SIZE;
  const activeTab = ORDER_TABS.find((tab) => tab.status === query.status) ?? ORDER_TABS[0];

  return (
    <div className="pf-page pf-orders">
      <Container maxWidth="md">
        <header className="pf-page-head">
          <p className="pf-page-ko" lang="ko">
            주문 내역
          </p>
          <h1 className="pf-page-title">My orders</h1>
          <p className="pf-page-sub pf-muted">Totals and delivery are calculated by our server. Times are in Korea time.</p>
        </header>

        <Tabs
          value={query.status}
          onChange={(_, value: OrderStatus) => go({ status: value, page: 1 })}
          aria-label="Order status"
          variant="scrollable"
          allowScrollButtonsMobile
          className="pf-orders-tabs"
        >
          {ORDER_TABS.map((tab) => (
            <Tab
              key={tab.status}
              value={tab.status}
              label={tab.label}
              id={`orders-tab-${tab.status}`}
              aria-controls="orders-panel"
            />
          ))}
        </Tabs>

        <section
          id="orders-panel"
          role="tabpanel"
          aria-labelledby={`orders-tab-${query.status}`}
          aria-busy={status === "loading"}
          className="pf-orders-panel"
        >
          {status === "loading" && <OrderListSkeleton />}

          {status === "error" && (
            <div className="pf-empty">
              <p className="pf-empty-title">Couldn't load your orders</p>
              <p className="pf-muted">{error}</p>
              <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
                Try again
              </Button>
            </div>
          )}

          {status === "ready" && orders.length === 0 && (
            <div className="pf-empty">
              <p className="pf-empty-title">{hasPrev ? "No more orders" : EMPTY_TEXT[query.status]}</p>
              {hasPrev ? (
                <Button variant="contained" onClick={() => go({ ...query, page: 1 })}>
                  Back to first page
                </Button>
              ) : (
                query.status === OrderStatus.PAUSE && (
                  <>
                    <p className="pf-muted">Orders you place from the cart show up here until they're paid.</p>
                    <Button variant="contained" component={Link} to="/products">
                      Go to shop
                    </Button>
                  </>
                )
              )}
            </div>
          )}

          {status === "ready" && orders.length > 0 && (
            <>
              <p className="pf-sr-only" role="status">
                {`${orders.length} ${activeTab.label.toLowerCase()} orders on page ${query.page}`}
              </p>
              <div className="pf-order-list">
                {orders.map((order) => (
                  <OrderCard key={order._id} order={order} busy={busyId === order._id} onAction={handleAction} />
                ))}
              </div>
            </>
          )}

          {(hasPrev || hasNext) && status !== "loading" && (
            <nav className="pf-pager" aria-label="Pagination">
              <Button variant="outlined" disabled={!hasPrev} onClick={() => go({ ...query, page: query.page - 1 })}>
                ← Previous
              </Button>
              <span className="pf-pager-page">Page {query.page}</span>
              <Button variant="outlined" disabled={!hasNext} onClick={() => go({ ...query, page: query.page + 1 })}>
                Next →
              </Button>
            </nav>
          )}
        </section>
      </Container>
    </div>
  );
}

function OrderListSkeleton() {
  return (
    <div className="pf-order-list">
      {[0, 1].map((i) => (
        <div key={i} className="pf-card pf-order">
          <Skeleton variant="text" width="30%" height={28} />
          <Skeleton variant="text" width="45%" />
          <Skeleton variant="rectangular" height={64} sx={{ my: 2, borderRadius: 2 }} />
          <Skeleton variant="text" width="25%" sx={{ ml: "auto" }} />
        </div>
      ))}
    </div>
  );
}

function OrdersSkeleton() {
  return (
    <div className="pf-page pf-orders" aria-busy="true">
      <Container maxWidth="md">
        <Skeleton variant="text" width={200} height={48} />
        <Skeleton variant="rectangular" height={48} sx={{ my: 3, borderRadius: 2 }} />
        <OrderListSkeleton />
      </Container>
    </div>
  );
}
