import { useQuery } from "@tanstack/react-query";
import { ProductCard } from "../components/ProductCard";
import { api } from "../lib/api";
import { useEffect, useRef, useState } from "react";
import { FloatingMessage } from "../components/messages/FloatingMessage";
import { ProductFilter } from "../components/ProductFilter";
import { ButtonMessage } from "../types/components";
import { PriceRange, Filters } from "../types/product";
import "./ProductsPage.css"
import { getErrorMessage } from "../lib/ApiError";

export type SelectedFilters = Record<string, string[]>;

export function ProductsPage() {
  const [priceQuery, setPriceQuery] = useState<PriceRange | null>(null);
  const [activeFilters, setActiveFilters] = useState<Filters>({});
  const [cartMessage, setCartMessage] = useState<ButtonMessage | null>(null);
  const [cartMessageVisible, setCartMessageVisible] = useState(false);
  const messageTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(messageTimer.current);
  }, []);

  function showCartMessage(message: ButtonMessage) {
    window.clearTimeout(messageTimer.current);
    setCartMessage(message);
    setCartMessageVisible(true);

    messageTimer.current = window.setTimeout(() => setCartMessageVisible(false), 3000);
  }

  const catalog = useQuery({
    queryKey: ["all-products"],
    queryFn: api.products,
  });

  const filters: Filters = Object.create(null);
  let maxAllowed = 0;

  for (const product of catalog.data ?? []) {
    maxAllowed = Math.max(maxAllowed, product.price)
    for (const [key, value] of Object.entries(product.attributes ?? {})) {
      if (!value) continue;
      filters[key] ??= new Set<string>();
      filters[key].add(value);
    }
  }

  const effectiveRange = priceQuery ?? {
    min: 0,
    max: maxAllowed
  }

  const selectedAttributes = Object.fromEntries(
    Object.entries(activeFilters).map(
      ([key, value]) => [key, [...value].sort()]
    )
  )

  const results = useQuery({
    queryKey: ["products", effectiveRange, selectedAttributes],
    queryFn: () => api.filterProducts(effectiveRange, selectedAttributes),
    enabled: Boolean(catalog.data?.length)
  });


  return (
    <main className="page-shell">
      <div className="page-heading">
        <h1>Products</h1>
      </div>
      {catalog.isPending && <p role="status">Loading products…</p>}
      {catalog.isError && (
        <div role="alert">
          <p className="error">{getErrorMessage(catalog.error)}</p>
          <button className="button ghost" onClick={() => catalog.refetch()}>Retry</button>
        </div>
      )}
      {catalog.data?.length === 0 && <p>No products are available yet.</p>}

      {!!catalog.data?.length && (
        <div className="products-container">
          <ProductFilter
            filters={filters}
            activeFilters={activeFilters}
            setActiveFilters={setActiveFilters}
            maxAllowed={maxAllowed}
            priceRange={effectiveRange}
            onPriceChange={setPriceQuery}
          />

          <section className="product-grid">
            {results.isPending && <p>Loading products...</p>}
            {results.isError && (
              <div role="alert">
                <p className="error">{getErrorMessage(results.error)}</p>
                <button className="button ghost" onClick={() => results.refetch()}>Retry</button>
              </div>
            )}
            {results.data?.length === 0 && <p>No products found, please widen your search</p>}
            
            {results.data?.map((product) =>
              <ProductCard
                key={product.id}
                product={product}
                onAddSuccess={(button) => showCartMessage({ text: `${product.name} added to cart`, anchor: button })}

              />)}
          </section>
          <FloatingMessage
            className="added-to-cart-message"
            message={cartMessage?.text ?? ""}
            anchor={cartMessage?.anchor ?? null}
            visible={cartMessageVisible}
          />
        </div>
      )}

    </main>
  );
}
