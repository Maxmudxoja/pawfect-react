// lib/orders.ts: faqat ORDER_TRANSITIONS ruxsat bergan amallar, summalar va URL query.
import { OrderStatus } from "./enums/order_enum";
import { buildOrdersQuery, orderActions, orderSubtotal, parseOrdersQuery, shortOrderId } from "./orders";

describe("orderActions", () => {
  it("offers Pay and Cancel for unpaid orders (pay first)", () => {
    expect(orderActions(OrderStatus.PAUSE).map((a) => [a.to, a.label])).toEqual([
      [OrderStatus.PROCESS, "Pay"],
      [OrderStatus.DELETE, "Cancel order"],
    ]);
  });

  it("offers only 'Confirm received' while processing", () => {
    expect(orderActions(OrderStatus.PROCESS).map((a) => a.to)).toEqual([OrderStatus.FINISH]);
  });

  it("offers nothing for finished or cancelled orders", () => {
    expect(orderActions(OrderStatus.FINISH)).toEqual([]);
    expect(orderActions(OrderStatus.DELETE)).toEqual([]);
  });
});

it("orderSubtotal = server total - delivery", () => {
  expect(orderSubtotal({ orderTotal: 42000, orderDelivery: 3000 })).toBe(39000);
});

it("shortOrderId", () => {
  expect(shortOrderId("6b1be4371bb9022740eeda39")).toBe("EEDA39");
});

describe("orders query", () => {
  it("defaults to unpaid, page 1", () => {
    expect(parseOrdersQuery("")).toEqual({ status: OrderStatus.PAUSE, page: 1 });
    expect(parseOrdersQuery("?status=nope&page=x")).toEqual({ status: OrderStatus.PAUSE, page: 1 });
  });

  it("round-trips", () => {
    expect(buildOrdersQuery(parseOrdersQuery("?status=FINISH&page=2"))).toBe("?status=FINISH&page=2");
    expect(buildOrdersQuery({ status: OrderStatus.PAUSE, page: 1 })).toBe("");
  });
});
