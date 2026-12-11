// PRODUCTS PAGE: /products — Shop (filtrlar + ro'yxat), /products/:productId — mahsulot sahifasi.
import React from "react";
import { Switch, Route, useRouteMatch } from "react-router-dom";
import ChosenProduct from "./ChosenProduct";
import Products from "./Products";
import "../../../css/products.css";
import "../../../css/shop.css";
import { CartItem } from "../../../lib/types/search";
import { AddResult } from "../../../lib/basket";

interface ProductPageProps {
  onAdd: (item: CartItem) => AddResult;
}

export default function ProductsPage(props: ProductPageProps) {
  const { onAdd } = props;
  const products = useRouteMatch();

  return (
    <Switch>
      <Route path={`${products.path}/:productId`}>
        <div className={"products-page"}>
          <ChosenProduct onAdd={onAdd} />
        </div>
      </Route>
      <Route path={`${products.path}`}>
        <Products onAdd={onAdd} />
      </Route>
    </Switch>
  );
}
