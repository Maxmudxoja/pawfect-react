// SHOP SAHIFASI (/products): kategoriya, target, qidiruv va saralash filtrlari + mahsulotlar grid'i + sahifalash.
// Filtrlar va sahifa raqami URL query'da (lib/shopQuery.ts) — Back/Forward va havolani ulashish ishlaydi.
// Backend total qaytarmaydi: sahifa to'liq (PAGE_SIZE ta) kelsa "Next" yoqiladi (Burak usuli).
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button, Container, InputAdornment, MenuItem, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useHistory, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import ProductCard, { ProductCardSkeleton } from "../../components/productCard";
import ProductService from "../../services/ProductServices";
import { setProducts } from "./slice";
import { retrieveProducts } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { LoadStatus } from "../../../lib/types/common";
import { AddResult } from "../../../lib/basket";
import { getErrorMessage } from "../../../lib/feedback";
import { ProductCollection, ProductTarget, PRODUCT_SEARCH_MAX_LENGTH } from "../../../lib/enums/product_enum";
import {
  DEFAULT_SHOP_FILTERS,
  SHOP_SORT_LABELS,
  ShopFilters,
  ShopSort,
  ShopTarget,
  buildShopQuery,
  categoryLabel,
  parseShopQuery,
  toProductInquiry,
} from "../../../lib/shopQuery";

export const SHOP_PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 300;

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setProducts: (data: Product[]) => dispatch(setProducts(data)),
});
const productsRetriever = createSelector(retrieveProducts, (products) => ({ products }));

const TARGET_OPTIONS: { value?: ShopTarget; label: string }[] = [
  { label: "All pets" },
  { value: ProductTarget.DOG, label: "Dogs" },
  { value: ProductTarget.CAT, label: "Cats" },
];

interface ProductsProps {
  onAdd: (item: CartItem) => AddResult;
}

export default function Products({ onAdd }: ProductsProps) {
  const { setProducts } = actionDispatch(useDispatch());
  const { products } = useSelector(productsRetriever);
  const history = useHistory();
  const location = useLocation();
  const filters = useMemo(() => parseShopQuery(location.search), [location.search]);
  const queryKey = buildShopQuery(filters); // bir xil filtrlar = bir xil kalit (so'rov takrorlanmaydi)

  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [searchText, setSearchText] = useState(filters.q);
  const resultsRef = useRef<HTMLDivElement>(null);

  /** FILTR O'ZGARISHI -> URL */
  // Har filtr o'zgarishi tarixga yoziladi (Back oldingi filtrga qaytaradi); filtr o'zgarsa sahifa 1 ga qaytadi.
  const go = (patch: Partial<ShopFilters>) => {
    const next: ShopFilters = { ...filters, page: 1, ...patch };
    const search = buildShopQuery(next);
    if (search !== location.search) history.push({ pathname: "/products", search });
  };

  const goToPage = (page: number) => {
    go({ page });
    resultsRef.current?.scrollIntoView({ block: "start" });
  };

  const clearFilters = () => {
    setSearchText("");
    go({ ...DEFAULT_SHOP_FILTERS, category: undefined, target: undefined });
  };

  // Back/Forward bilan URL o'zgarsa qidiruv maydoni ham URL'ga moslashadi.
  useEffect(() => {
    setSearchText((current) => (current.trim() === filters.q ? current : filters.q));
  }, [filters.q]);

  // Qidiruv: yozish to'xtagandan 300ms keyin URL'ga tushadi.
  useEffect(() => {
    const q = searchText.trim();
    if (q === filters.q) return;
    const timer = window.setTimeout(() => go({ q }), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
    // go har renderda yangi; faqat matn yoki URL o'zgarganda qayta rejalashtiramiz
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText, queryKey]);

  /** MA'LUMOT */
  useEffect(() => {
    let cancelled = false; // tez almashgan filtrlarda eski javob yangisini bosib ketmasin
    setStatus("loading");
    new ProductService()
      .getProducts(toProductInquiry(parseShopQuery(queryKey), SHOP_PAGE_SIZE))
      .then((data) => {
        if (cancelled) return;
        setProducts(data);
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
  }, [queryKey, reloadKey]);

  const hasFilters = Boolean(filters.category || filters.target || filters.q);
  const hasNext = status === "ready" && products.length === SHOP_PAGE_SIZE;
  const hasPrev = filters.page > 1;

  return (
    <div className="pf-page pf-shop">
      <Container>
        <header className="pf-page-head">
          <p className="pf-page-ko" lang="ko">
            펫 샵
          </p>
          <h1 className="pf-page-title">Shop</h1>
          <p className="pf-page-sub pf-muted">Food, snacks, toys and care for dogs and cats.</p>
        </header>

        {/* FILTRLAR */}
        <section className="pf-shop-filters" aria-label="Product filters">
          <div className="pf-shop-toolbar">
            <TextField
              className="pf-shop-search"
              size="small"
              type="search"
              placeholder="Search products"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              inputProps={{ "aria-label": "Search products", maxLength: PRODUCT_SEARCH_MAX_LENGTH }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <div className="pf-segmented" role="group" aria-label="Pet">
              {TARGET_OPTIONS.map((option) => (
                <button
                  key={option.label}
                  type="button"
                  className="pf-segmented-item"
                  aria-pressed={filters.target === option.value}
                  onClick={() => go({ target: option.value })}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <TextField
              select
              size="small"
              label="Sort by"
              className="pf-shop-sort"
              value={filters.sort}
              onChange={(e) => go({ sort: e.target.value as ShopSort })}
            >
              {(Object.keys(SHOP_SORT_LABELS) as ShopSort[]).map((sort) => (
                <MenuItem key={sort} value={sort}>
                  {SHOP_SORT_LABELS[sort]}
                </MenuItem>
              ))}
            </TextField>
          </div>

          <div className="pf-filter-chips" role="group" aria-label="Category">
            <button
              type="button"
              className="pf-filter-chip"
              aria-pressed={!filters.category}
              onClick={() => go({ category: undefined })}
            >
              All
            </button>
            {Object.values(ProductCollection).map((category) => (
              <button
                key={category}
                type="button"
                className="pf-filter-chip"
                aria-pressed={filters.category === category}
                onClick={() => go({ category })}
              >
                {categoryLabel(category)}
              </button>
            ))}
          </div>
        </section>

        {/* NATIJALAR */}
        <div ref={resultsRef} className="pf-shop-results" aria-busy={status === "loading"}>
          <p className="pf-sr-only" role="status">
            {status === "ready" ? `${products.length} products on page ${filters.page}` : ""}
          </p>

          {status === "loading" && (
            <div className="pf-grid pf-grid--4 pf-shop-grid">
              {Array.from({ length: 8 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          )}

          {status === "error" && (
            <div className="pf-empty">
              <p className="pf-empty-title">Couldn't load products</p>
              <p className="pf-muted">{error}</p>
              <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
                Try again
              </Button>
            </div>
          )}

          {status === "ready" && products.length === 0 && (
            <div className="pf-empty">
              {hasPrev ? (
                <>
                  <p className="pf-empty-title">No more products</p>
                  <p className="pf-muted">You've reached the end of the list.</p>
                  <Button variant="contained" onClick={() => goToPage(1)}>
                    Back to first page
                  </Button>
                </>
              ) : (
                <>
                  <p className="pf-empty-title">No products match</p>
                  <p className="pf-muted">
                    {hasFilters ? "Try another category or a shorter search." : "New products are coming soon."}
                  </p>
                  {hasFilters && (
                    <Button variant="contained" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  )}
                </>
              )}
            </div>
          )}

          {status === "ready" && products.length > 0 && (
            <div className="pf-grid pf-grid--4 pf-shop-grid">
              {products.map((product, index) => (
                <ProductCard key={product._id} product={product} onAdd={onAdd} index={index} />
              ))}
            </div>
          )}

          {(hasPrev || hasNext) && status !== "loading" && (
            <nav className="pf-pager" aria-label="Pagination">
              <Button variant="outlined" disabled={!hasPrev} onClick={() => goToPage(filters.page - 1)}>
                ← Previous
              </Button>
              <span className="pf-pager-page">Page {filters.page}</span>
              <Button variant="outlined" disabled={!hasNext} onClick={() => goToPage(filters.page + 1)}>
                Next →
              </Button>
            </nav>
          )}
        </div>
      </Container>
    </div>
  );
}
