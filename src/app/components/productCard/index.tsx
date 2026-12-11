// PRODUCT CARD: mahsulot kartochkasi (bosh sahifa va keyin Shop sahifasi uchun umumiy).
// Rasm bo'lmasa panjali placeholder; "For dogs / cats" belgisi, brend, nom, ₩ narx va savatga qo'shish tugmasi.
// Kartochka sarlavhasi /products/:id ga havola; savat tugmasi alohida (havola ichida tugma bo'lmasin).
import React, { CSSProperties } from "react";
import { IconButton, Skeleton } from "@mui/material";
import AddShoppingCart from "@mui/icons-material/AddShoppingCartOutlined";
import { Link } from "react-router-dom";
import PawPlaceholder from "../pawPlaceholder";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { serverApi } from "../../../lib/config";
import { formatKRW, productTargetLabel } from "../../../lib/format";
import { toast } from "../../../lib/feedback";
import { AddResult, addResultMessage } from "../../../lib/basket";

interface ProductCardProps {
  product: Product;
  onAdd: (item: CartItem) => AddResult;
  index?: number; // suzib kirish animatsiyasi kechikishi uchun
}

export default function ProductCard({ product, onAdd, index = 0 }: ProductCardProps) {
  const image = product.productImages?.[0];
  const soldOut = product.productLeftCount <= 0;
  const detailPath = `/products/${product._id}`;

  const addHandler = () => {
    const result = onAdd({
      _id: product._id,
      quantity: 1,
      name: product.productName,
      price: product.productPrice,
      image: image ?? "",
      stock: product.productLeftCount,
    });
    const message = addResultMessage(result, product.productName);
    if (result === "added") toast.success(message);
    else toast.info(message);
  };

  return (
    <article
      className="pf-card pf-product-card pf-reveal-item"
      style={{ "--i": index } as CSSProperties}
    >
      <Link to={detailPath} className="pf-product-media" tabIndex={-1} aria-hidden="true">
        {image ? (
          <img src={`${serverApi}/${image}`} alt="" loading="lazy" />
        ) : (
          <PawPlaceholder rounded={0} />
        )}
        <span className="pf-product-target">{productTargetLabel(product.productTarget)}</span>
      </Link>
      <div className="pf-product-body">
        {product.productBrand && <p className="pf-product-brand pf-muted">{product.productBrand}</p>}
        <h3 className="pf-product-name">
          <Link to={detailPath}>{product.productName}</Link>
        </h3>
        <div className="pf-product-foot">
          <span className="pf-product-price">{formatKRW(product.productPrice)}</span>
          {soldOut ? (
            <span className="pf-product-soldout">Sold out</span>
          ) : (
            <IconButton
              onClick={addHandler}
              aria-label={`Add ${product.productName} to cart`}
              className="pf-product-add"
            >
              <AddShoppingCart fontSize="small" />
            </IconButton>
          )}
        </div>
      </div>
    </article>
  );
}

// Yuklanish paytidagi kartochka.
export function ProductCardSkeleton() {
  return (
    <div className="pf-card pf-product-card">
      <Skeleton variant="rectangular" sx={{ aspectRatio: "1 / 1", height: "auto" }} />
      <div className="pf-product-body">
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="text" width="85%" height={28} />
        <Skeleton variant="text" width="30%" height={28} />
      </div>
    </div>
  );
}
