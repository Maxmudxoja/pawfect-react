// MAHSULOT SAHIFASI (/products/:productId): rasmlar galereyasi, ma'lumot, qoldiq, miqdor tanlash va savatga qo'shish.
// Pastda shu kategoriyadan 4 ta boshqa mahsulot. Narx faqat ko'rsatish uchun — buyurtma summasini server hisoblaydi.
import React, { useEffect, useState } from "react";
import { Button, Container, IconButton, Skeleton } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import AddShoppingCart from "@mui/icons-material/AddShoppingCartOutlined";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Navigation } from "swiper/modules";
import type { SwiperInstance } from "../../../lib/types/swiper";
import "swiper/css";
import "swiper/css/navigation";
import ProductCard from "../../components/productCard";
import PawPlaceholder from "../../components/pawPlaceholder";
import ProductService from "../../services/ProductServices";
import { setChosenProduct, setRelatedProducts } from "./slice";
import { retrieveChosenProduct, retrieveRelatedProducts } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { serverApi } from "../../../lib/config";
import { AddResult, addResultMessage, maxQuantityFor } from "../../../lib/basket";
import { formatKRW, formatWeight, productTargetLabel } from "../../../lib/format";
import { getErrorMessage, toast } from "../../../lib/feedback";
import { buildShopQuery, categoryLabel, DEFAULT_SHOP_FILTERS } from "../../../lib/shopQuery";
import { LOW_STOCK_THRESHOLD } from "../../../lib/enums/product_enum";
import { FREE_DELIVERY_MIN } from "../../../lib/enums/order_enum";

const RELATED_COUNT = 4;

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setChosenProduct: (data: Product | null) => dispatch(setChosenProduct(data)),
  setRelatedProducts: (data: Product[]) => dispatch(setRelatedProducts(data)),
});
const productRetriever = createSelector(
  retrieveChosenProduct,
  retrieveRelatedProducts,
  (chosenProduct, relatedProducts) => ({ chosenProduct, relatedProducts }),
);

type DetailStatus = "loading" | "ready" | "notFound" | "error";

interface ChosenProductProps {
  onAdd: (item: CartItem) => AddResult;
}

export default function ChosenProduct({ onAdd }: ChosenProductProps) {
  const { productId } = useParams<{ productId: string }>();
  const { setChosenProduct, setRelatedProducts } = actionDispatch(useDispatch());
  const { chosenProduct, relatedProducts } = useSelector(productRetriever);
  const [status, setStatus] = useState<DetailStatus>("loading");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const service = new ProductService();
    setStatus("loading");
    setQuantity(1);
    setChosenProduct(null);
    setRelatedProducts([]);

    service
      .getProduct(productId)
      .then((product) => {
        if (cancelled) return;
        setChosenProduct(product);
        setStatus("ready");
        // O'xshash mahsulotlar: xato bo'lsa bo'lim shunchaki ko'rinmaydi.
        return service
          .getProducts({
            page: 1,
            limit: RELATED_COUNT + 1, // joriy mahsulot ham kelishi mumkin
            order: "productViews",
            productCollection: product.productCollection,
          })
          .then((list) => {
            if (cancelled) return;
            setRelatedProducts(list.filter((p) => p._id !== product._id).slice(0, RELATED_COUNT));
          })
          .catch((err) => console.log("Error, related products: ", err));
      })
      .catch((err) => {
        if (cancelled) return;
        // 404: sotuvda emas yoki yo'q; 400: noto'g'ri id formati.
        const code = err?.response?.status;
        if (code === 404 || code === 400) return setStatus("notFound");
        setError(getErrorMessage(err));
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, reloadKey]);

  if (status === "loading" || (status === "ready" && !chosenProduct)) return <DetailSkeleton />;

  if (status === "notFound" || status === "error") {
    return (
      <div className="pf-page">
        <Container>
          <div className="pf-empty">
            <h1 className="pf-empty-title">
              {status === "notFound" ? "Product not found" : "Couldn't load this product"}
            </h1>
            <p className="pf-muted">
              {status === "notFound"
                ? "It may be sold out for good or no longer on sale."
                : error}
            </p>
            {status === "error" ? (
              <Button variant="contained" onClick={() => setReloadKey((k) => k + 1)}>
                Try again
              </Button>
            ) : (
              <Button variant="contained" component={Link} to="/products">
                Back to shop
              </Button>
            )}
          </div>
        </Container>
      </div>
    );
  }

  const product = chosenProduct as Product;
  const stock = product.productLeftCount;
  const soldOut = stock <= 0;
  const maxQuantity = maxQuantityFor({ stock });
  const categoryLink = `/products${buildShopQuery({ ...DEFAULT_SHOP_FILTERS, category: product.productCollection })}`;

  const addHandler = () => {
    const result = onAdd({
      _id: product._id,
      quantity,
      name: product.productName,
      price: product.productPrice,
      image: product.productImages?.[0] ?? "",
      stock,
    });
    const message = addResultMessage(result, product.productName);
    if (result === "added") {
      toast.success(quantity > 1 ? `${quantity} × ${product.productName} added to your cart.` : message);
      setQuantity(1);
    } else toast.info(message);
  };

  return (
    <div className="pf-page pf-detail">
      <Container>
        <nav aria-label="Breadcrumb" className="pf-breadcrumb">
          <ol>
            <li>
              <Link to="/products">Shop</Link>
            </li>
            <li>
              <Link to={categoryLink}>{categoryLabel(product.productCollection)}</Link>
            </li>
            <li aria-current="page">{product.productName}</li>
          </ol>
        </nav>

        <div className="pf-detail-main">
          <Gallery images={product.productImages ?? []} name={product.productName} />

          <div className="pf-detail-info">
            {product.productBrand && <p className="pf-detail-brand">{product.productBrand}</p>}
            <h1 className="pf-detail-name">{product.productName}</h1>

            <ul className="pf-detail-tags" aria-label="Product details">
              <li>{productTargetLabel(product.productTarget)}</li>
              <li>{categoryLabel(product.productCollection)}</li>
              {product.productWeightKg ? <li>{formatWeight(product.productWeightKg)}</li> : null}
            </ul>

            <p className="pf-detail-price">{formatKRW(product.productPrice)}</p>

            <p
              className={`pf-stock${soldOut ? " pf-stock--out" : stock <= LOW_STOCK_THRESHOLD ? " pf-stock--low" : ""}`}
            >
              {soldOut ? "Sold out" : stock <= LOW_STOCK_THRESHOLD ? `Only ${stock} left` : "In stock"}
            </p>

            <div className="pf-detail-buy">
              <div className="pf-stepper" role="group" aria-label="Quantity">
                <IconButton
                  size="small"
                  aria-label="Decrease quantity"
                  disabled={soldOut || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <RemoveIcon fontSize="small" />
                </IconButton>
                <output className="pf-stepper-value" aria-live="polite">
                  {soldOut ? 0 : quantity}
                </output>
                <IconButton
                  size="small"
                  aria-label="Increase quantity"
                  disabled={soldOut || quantity >= maxQuantity}
                  onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </div>
              <Button
                variant="contained"
                size="large"
                className="pf-detail-add"
                startIcon={<AddShoppingCart />}
                disabled={soldOut}
                onClick={addHandler}
              >
                {soldOut ? "Sold out" : "Add to basket"}
              </Button>
            </div>
            <p className="pf-detail-note pf-muted">
              Free delivery on orders from {formatKRW(FREE_DELIVERY_MIN)}. The final total is confirmed at checkout.
            </p>

            {product.productDesc && (
              <section className="pf-detail-desc" aria-labelledby="pf-detail-desc-title">
                <h2 id="pf-detail-desc-title">About this product</h2>
                <p>{product.productDesc}</p>
              </section>
            )}
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="pf-related" aria-labelledby="pf-related-title">
            <div className="pf-related-head">
              <h2 id="pf-related-title">More in {categoryLabel(product.productCollection)}</h2>
              <Link to={categoryLink} className="pf-section-link">
                See all →
              </Link>
            </div>
            <div className="pf-grid pf-grid--4 pf-shop-grid">
              {relatedProducts.map((item, index) => (
                <ProductCard key={item._id} product={item} onAdd={onAdd} index={index} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}

/** GALEREYA: bitta rasm — oddiy; bir nechta — Swiper + kichik rasmlar (tugmalar); rasm yo'q — panja placeholder. */
function Gallery({ images, name }: { images: string[]; name: string }) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="pf-gallery">
        <div className="pf-gallery-frame">
          <PawPlaceholder label={`${name} — no photo yet`} rounded={0} />
        </div>
      </div>
    );
  }

  return (
    <div className="pf-gallery">
      <div className="pf-gallery-frame">
        <Swiper
          modules={[A11y, Keyboard, Navigation]}
          navigation={images.length > 1}
          keyboard={{ enabled: true }}
          a11y={{ prevSlideMessage: "Previous photo", nextSlideMessage: "Next photo" }}
          onSwiper={setSwiper}
          onSlideChange={(s: SwiperInstance) => setActive(s.activeIndex)}
        >
          {images.map((image, i) => (
            <SwiperSlide key={image}>
              <img src={`${serverApi}/${image}`} alt={`${name} (${i + 1} of ${images.length})`} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
      {images.length > 1 && (
        <div className="pf-gallery-thumbs">
          {images.map((image, i) => (
            <button
              key={image}
              type="button"
              className="pf-gallery-thumb"
              aria-label={`Show image ${i + 1} of ${images.length}`}
              aria-pressed={active === i}
              onClick={() => swiper?.slideTo(i)}
            >
              <img src={`${serverApi}/${image}`} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="pf-page pf-detail" aria-busy="true">
      <Container>
        <Skeleton variant="text" width={220} />
        <div className="pf-detail-main">
          <Skeleton variant="rectangular" className="pf-gallery-frame" sx={{ height: "auto", borderRadius: 4 }} />
          <div className="pf-detail-info">
            <Skeleton variant="text" width="30%" />
            <Skeleton variant="text" width="80%" height={48} />
            <Skeleton variant="text" width="50%" />
            <Skeleton variant="text" width="35%" height={44} />
            <Skeleton variant="rectangular" width="100%" height={52} sx={{ mt: 3, borderRadius: 2 }} />
          </div>
        </div>
      </Container>
    </div>
  );
}
