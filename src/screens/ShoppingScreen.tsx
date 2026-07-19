import { useCallback, useEffect, useRef, useState } from "react";
import { BottomSheet, Button, Loader } from "@toss/tds-mobile";
import {
  getPurchaseLinks,
  getPurchaseList,
  type PackingItem,
  type PurchaseLink,
  type PurchaseList,
} from "../api/recommendations";
import { ApiError } from "../api/client";
import { PackingItemRow } from "../components/PackingItemRow";
import { ScreenShell } from "../components/ScreenShell";
import { WeatherSummaryBanner } from "../components/WeatherSummaryBanner";

type ShoppingScreenProps = {
  tripId: string;
  onBack: () => void;
};

function getPurchaseListErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.errorCode === "TRIP_NOT_FOUND") {
      return "여행 정보를 찾지 못했어요.";
    }
    if (error.errorCode === "FORBIDDEN_TRIP_ACCESS") {
      return "이 여행의 구매 목록을 볼 수 없어요.";
    }
  }

  return error instanceof Error
    ? error.message
    : "구매 목록을 불러오지 못했어요.";
}

function getPurchaseLinkErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.errorCode === "PACKING_ITEM_NOT_FOUND") {
      return "준비물을 찾지 못했어요.";
    }
    if (error.errorCode === "PURCHASE_LINK_NOT_FOUND") {
      return "아직 추천할 수 있는 상품이 없어요.";
    }
    if (error.errorCode === "FORBIDDEN_TRIP_ACCESS") {
      return "이 여행의 구매 링크를 볼 수 없어요.";
    }
  }

  return error instanceof Error
    ? error.message
    : "상품 추천을 불러오지 못했어요.";
}

export function ShoppingScreen({ tripId, onBack }: ShoppingScreenProps) {
  const productRequestIdRef = useRef(0);
  const listRequestIdRef = useRef(0);
  const [purchaseList, setPurchaseList] = useState<PurchaseList | null>(null);
  const [isListLoading, setIsListLoading] = useState(true);
  const [listErrorMessage, setListErrorMessage] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<PackingItem | null>(null);
  const [purchaseLinks, setPurchaseLinks] = useState<PurchaseLink | null>(null);
  const [selectedProductIndex, setSelectedProductIndex] = useState<0 | 1>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPurchaseList = useCallback(async () => {
    const requestId = ++listRequestIdRef.current;
    setIsListLoading(true);
    setListErrorMessage(null);

    if (!tripId) {
      setListErrorMessage("여행 정보를 찾지 못했어요.");
      setIsListLoading(false);
      return;
    }

    try {
      const result = await getPurchaseList(tripId);
      if (requestId === listRequestIdRef.current) {
        setPurchaseList(result);
      }
    } catch (error) {
      if (requestId === listRequestIdRef.current) {
        setListErrorMessage(getPurchaseListErrorMessage(error));
      }
    } finally {
      if (requestId === listRequestIdRef.current) {
        setIsListLoading(false);
      }
    }
  }, [tripId]);

  useEffect(() => {
    void loadPurchaseList();

    return () => {
      listRequestIdRef.current += 1;
      productRequestIdRef.current += 1;
    };
  }, [loadPurchaseList]);

  const loadPurchaseLinks = async (item: PackingItem) => {
    const requestId = ++productRequestIdRef.current;
    setSelectedItem(item);
    setPurchaseLinks(null);
    setSelectedProductIndex(0);
    setErrorMessage(null);
    setIsLoading(true);

    if (!tripId) {
      setErrorMessage("여행 정보를 찾지 못했어요.");
      setIsLoading(false);
      return;
    }

    try {
      const result = await getPurchaseLinks(tripId, item.id);
      if (requestId === productRequestIdRef.current) {
        setPurchaseLinks(result);
      }
    } catch (error) {
      if (requestId === productRequestIdRef.current) {
        setErrorMessage(getPurchaseLinkErrorMessage(error));
      }
    } finally {
      if (requestId === productRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  };

  const closeProductSheet = () => {
    productRequestIdRef.current += 1;
    setSelectedItem(null);
    setPurchaseLinks(null);
    setErrorMessage(null);
    setIsLoading(false);
  };

  const openSelectedProduct = () => {
    const product = purchaseLinks?.products[selectedProductIndex];
    if (!product) {
      return;
    }

    window.open(product.url, "_blank", "noopener,noreferrer");
  };

  return (
    <ScreenShell onBack={onBack} compact bodyClassName="weather-summary-screen">
      {purchaseList && (
        <WeatherSummaryBanner weather={purchaseList.weatherSummary} />
      )}
      <header className="screen-heading weather-summary-screen__heading">
        <h1>Sumkit 구매할 목록</h1>
        <p>준비되지 않은 물품이 있어요</p>
      </header>
      <div className="packing-list shopping-list">
        {isListLoading ? (
          <div className="shopping-list__status" role="status">
            <Loader size="small" label="구매 목록을 불러오는 중이에요" />
          </div>
        ) : listErrorMessage ? (
          <div className="shopping-list__status" role="alert">
            <p>{listErrorMessage}</p>
            <Button
              size="small"
              variant="weak"
              onClick={() => void loadPurchaseList()}
            >
              다시 시도
            </Button>
          </div>
        ) : purchaseList && purchaseList.items.length > 0 ? (
          purchaseList.items.map((item) => (
            <PackingItemRow
              key={item.id}
              iconKey={item.iconKey}
              title={item.title}
              description={item.description}
              actionLabel="구매하기"
              onAction={() => void loadPurchaseLinks(item)}
            />
          ))
        ) : (
          <p className="shopping-list__empty">모든 준비물을 챙겼어요.</p>
        )}
      </div>
      <BottomSheet
        open={selectedItem !== null}
        className="product-sheet"
        ariaLabelledBy="product-sheet-title"
        onClose={closeProductSheet}
        header={
          <h2 id="product-sheet-title" className="product-sheet__title">
            {purchaseLinks?.title ?? selectedItem?.title} 상품 추천
          </h2>
        }
        cta={
          <div className="product-sheet__actions">
            <Button variant="weak" display="full" onClick={closeProductSheet}>
              닫기
            </Button>
            <Button
              display="full"
              disabled={purchaseLinks === null}
              onClick={openSelectedProduct}
            >
              구매하기
            </Button>
          </div>
        }
      >
        <div className="product-sheet__content">
          {isLoading ? (
            <div className="product-sheet__status" aria-live="polite">
              <Loader size="small" label="상품을 불러오는 중이에요" />
            </div>
          ) : errorMessage ? (
            <div className="product-sheet__status" role="alert">
              <p>{errorMessage}</p>
              {selectedItem && (
                <Button
                  size="small"
                  variant="weak"
                  onClick={() => void loadPurchaseLinks(selectedItem)}
                >
                  다시 시도
                </Button>
              )}
            </div>
          ) : (
            <div className="product-sheet__products">
              {purchaseLinks?.products.map((product, index) => {
                const isSelected = selectedProductIndex === index;
                return (
                  <button
                    key={`${product.brandName}-${index}`}
                    type="button"
                    className={`product-card${isSelected ? " product-card--selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedProductIndex(index as 0 | 1)}
                  >
                    <span className="product-card__image-wrap">
                      <span
                        className="product-card__fallback"
                        aria-hidden="true"
                      >
                        🛍️
                      </span>
                      {product.imageUrl && (
                        <img src={product.imageUrl} alt="" />
                      )}
                    </span>
                    <strong>{product.brandName}</strong>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </BottomSheet>
    </ScreenShell>
  );
}
