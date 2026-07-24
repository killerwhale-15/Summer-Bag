import { useCallback, useEffect, useRef, useState } from "react";
import { openURL } from "@apps-in-toss/web-framework";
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

type ShoppingBottomSheetProps = {
  open: boolean;
  tripId: string;
  onClose: () => void;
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

export function ShoppingBottomSheet({
  open,
  tripId,
  onClose,
}: ShoppingBottomSheetProps) {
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
  const [isOpeningProduct, setIsOpeningProduct] = useState(false);
  const [openErrorMessage, setOpenErrorMessage] = useState<string | null>(null);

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
    if (!open) {
      return;
    }

    void loadPurchaseList();

    return () => {
      listRequestIdRef.current += 1;
      productRequestIdRef.current += 1;
    };
  }, [loadPurchaseList, open]);

  const loadPurchaseLinks = async (item: PackingItem) => {
    const requestId = ++productRequestIdRef.current;
    setSelectedItem(item);
    setPurchaseLinks(null);
    setSelectedProductIndex(0);
    setErrorMessage(null);
    setOpenErrorMessage(null);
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

  const showPurchaseList = () => {
    productRequestIdRef.current += 1;
    setSelectedItem(null);
    setPurchaseLinks(null);
    setErrorMessage(null);
    setOpenErrorMessage(null);
    setIsOpeningProduct(false);
    setIsLoading(false);
  };

  const closeSheet = () => {
    showPurchaseList();
    onClose();
  };

  const openSelectedProduct = async () => {
    const product = purchaseLinks?.products[selectedProductIndex];
    if (!product || isOpeningProduct) {
      return;
    }

    setIsOpeningProduct(true);
    setOpenErrorMessage(null);

    try {
      await openURL(product.url);
    } catch (error) {
      console.error("구매 페이지를 열지 못했습니다.", error);
      setOpenErrorMessage(
        "구매 페이지를 열지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setIsOpeningProduct(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      className="product-sheet"
      ariaLabelledBy="shopping-sheet-title"
      onClose={closeSheet}
      header={
        <h2 id="shopping-sheet-title" className="product-sheet__title">
          {selectedItem
            ? `${purchaseLinks?.title ?? selectedItem.title} 상품 추천`
            : "구매할 목록"}
        </h2>
      }
      cta={
        selectedItem ? (
          <div className="product-sheet__actions">
            <Button variant="weak" display="full" onClick={showPurchaseList}>
              목록으로
            </Button>
            <Button
              display="full"
              disabled={purchaseLinks === null || isOpeningProduct}
              onClick={() => void openSelectedProduct()}
            >
              {isOpeningProduct ? "페이지를 여는 중이에요" : "구매하기"}
            </Button>
          </div>
        ) : undefined
      }
    >
      {selectedItem ? (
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
                    onClick={() => {
                      setSelectedProductIndex(index as 0 | 1);
                      setOpenErrorMessage(null);
                    }}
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
              {openErrorMessage && (
                <p className="product-sheet__open-error" role="alert">
                  {openErrorMessage}
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="packing-list shopping-list product-sheet__content">
          <p className="shopping-list__description">
            준비되지 않은 물품이 있어요
          </p>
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
      )}
    </BottomSheet>
  );
}
