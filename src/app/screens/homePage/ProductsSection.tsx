// POPULAR / NEW PRODUCTS: /product/all (order=productViews yoki createdAt, limit 4) natijasi.
import React from "react";
import { useSelector } from "react-redux";
import HomeSection, { SectionMessage } from "./HomeSection";
import { retrieveNewProducts, retrievePopularProducts } from "./selector";
import ProductCard, { ProductCardSkeleton } from "../../components/productCard";
import { LoadStatus } from "../../../lib/types/common";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { AddResult } from "../../../lib/basket";

interface ProductsSectionProps {
  kind: "popular" | "new";
  status: LoadStatus;
  onAdd: (item: CartItem) => AddResult;
}

const COPY = {
  popular: {
    koTitle: "인기 상품",
    title: "Popular products",
    subtitle: "What other pet parents look at the most.",
  },
  new: {
    koTitle: "신상품",
    title: "New products",
    subtitle: "Fresh arrivals in food, snacks, toys and care.",
  },
};

export default function ProductsSection({ kind, status, onAdd }: ProductsSectionProps) {
  const products = useSelector(kind === "popular" ? retrievePopularProducts : retrieveNewProducts);
  const copy = COPY[kind];

  return (
    <HomeSection
      id={`${kind}-products`}
      koTitle={copy.koTitle}
      title={copy.title}
      subtitle={copy.subtitle}
      linkTo="/products"
      linkLabel="Visit the shop"
      tone={kind === "new" ? "cream" : "plain"}
    >
      {status === "loading" ? (
        <div className="pf-grid pf-grid--4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <SectionMessage>
          {status === "error"
            ? "We couldn't load products right now. Please try again later."
            : "New products are on their way."}
        </SectionMessage>
      ) : (
        <div className="pf-grid pf-grid--4">
          {products.map((product: Product, i: number) => (
            <ProductCard key={product._id} product={product} onAdd={onAdd} index={i} />
          ))}
        </div>
      )}
    </HomeSection>
  );
}
