import { money } from "../../lib/money";
import { BackToAdminButton } from "../../components/buttons/BackToAdminButton";
import { ChangeEvent, useState } from "react";
import type { AdminProductTab, ApiErrorResponse, AdminProduct, ProductStatus, ProductForm } from "../../types";
import { useAdminProducts } from "../../hooks/useAdminProductActions";
import { getErrorMessage, getFieldErrors } from "../../lib/ApiError";
import { ProductFormModal } from "../../components/admin/ProductFormModal";
import "./AdminPage.css"
import "./AdminProductsPage.css"
import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import { ImageThumbnail } from "../../components/admin/ImageGallery";

const tabs: AdminProductTab[] = ["ACTIVE", "INACTIVE", "ARCHIVED", "ALL"];

const emptyProductForm: ProductForm = {
  name: "",
  price: "",
  stock: "0",
  description: "",
  images: [],
  attributes: {}
};

type Editor =
  | { mode: "create" }
  | { mode: "edit"; productId: number; version: number };

export function AdminProductsPage() {
  const [selectedTab, setSelectedTab] = useState<AdminProductTab>("ACTIVE");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyProductForm);
  const [notice, setNotice] = useState("");

  const {
    adminProductsQuery,
    addProduct,
    updateProduct,
    changeProductStatus,
    removeProduct
  } = useAdminProducts(selectedTab);


  const {
    data: products,
    isLoading,
    isError,
    error,
  } = adminProductsQuery;

  const mutation = editor?.mode === "create" ? addProduct : updateProduct;
  const fieldErrors = getFieldErrors(mutation.error);


  const errors = {
    name: fieldErrors.name,
    price: fieldErrors.price,
    stock: fieldErrors.stock,
    description: fieldErrors.description,
    images: fieldErrors.images ?? Object.entries(fieldErrors)
      .find(([field]) => field.startsWith("images["))?.[1],
    attributes: fieldErrors.attributes ?? Object.entries(fieldErrors)
      .find(([field]) => field.startsWith("attributes["))?.[1],
  };

  const submitError = mutation.isError
    ? getErrorMessage(mutation.error)
    : null;

  const isSubmitting = addProduct.isPending || updateProduct.isPending

  const isBusy =
    isSubmitting
    || changeProductStatus.isPending
    || removeProduct.isPending;


  function startCreate() {
    setNotice("");
    addProduct.reset();
    setForm(emptyProductForm);
    setEditor({ mode: "create" });
  }

  function startEdit(product: AdminProduct) {
    setNotice("");

    updateProduct.reset();
    setForm({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock ?? 0),
      description: product.description ?? "",
      images: [...(product.images ?? [])],
      attributes: { ...(product.attributes ?? {}) },
    });
    setEditor({ mode: "edit", productId: product.id, version: product.version });
  }

  function closeEditor() {
    setEditor(null);
    setForm(emptyProductForm);

  }

  function handleFormChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleImagesChange(images: string[]) {

    setForm((current) => ({ ...current, images }));
  }



  function changeStatus(productId: number, status: ProductStatus) {
    setNotice("Product created.");

    changeProductStatus.mutate({ productId, status }, {
      onSuccess: () => setNotice("Product status updated.")
    });
  }

  function handleAttributeChange(attributes: Record<string, string>) {
    setForm((current) => ({
      ...current,
      attributes
    }))
  }

  function saveProduct() {
    if (!editor) return;

    const product = {
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description,
      images: form.images,
      attributes: form.attributes,
    };

    if (editor.mode === "create") {
      addProduct.mutate(product, {
        onSuccess: () => {
          closeEditor();
          setSelectedTab("INACTIVE");
          setNotice("Product created.");
        },
      });
    } else {
      updateProduct.mutate({
        id: editor.productId,
        expectedVersion: editor.version,
        ...product,
      }, {
        onSuccess: () => {
          closeEditor();
          setNotice("Product updated.");
        },
      });
    }
  }

  function deleteProduct(product: AdminProduct) {
    if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return;
    setNotice("");

    if (changeProductStatus.isError) changeProductStatus.reset();
    removeProduct.mutate(product.id, {
      onSuccess: () => setNotice("Product deleted.")
    });
  }

  const sortedProducts = [...(products ?? [])].sort(
    (a, b) => a.id - b.id
  );

  return (
    <main className="page-shell admin-products-page">
      <div className="admin-products-back"><BackToAdminButton /></div>
      <header className="admin-products-header">
        <div >
          <p className="eyebrow">Admin · Catalog</p>
          <h1>Products</h1>
          <p className="admin-products-subtitle">Manage your inventory, pricing and product listings.</p>
        </div>

        <button
          type="button"
          className="button admin-new-product"
          onClick={startCreate}
          disabled={isBusy}
        >
          <Plus size={20} aria-hidden="true" /> New product
        </button>
      </header>

      {notice &&
        <p className="admin-products-notice" role="status"> {notice}</p>
      }

      {[changeProductStatus.error, removeProduct.error].map(
        (actionError, index) =>
          actionError &&
          <p
            key={index}
            className="admin-products-error"
            role="alert"
          >
            {getErrorMessage(actionError)}
          </p>
      )}

      <section
        className="admin-products-panel"
        aria-label="Product catalog"
      >
        <div className="admin-products-toolbar">

          <div
            className="admin-product-tabs"
            aria-label="Filter by product status"
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                className={selectedTab === tab ? "tab active" : "tab"}
                aria-pressed={selectedTab === tab}
                onClick={() => {
                  setSelectedTab(tab);
                  setNotice("");
                }}
              >
                {formatTab(tab)}
              </button>
            ))}
          </div>
          {!isLoading && !isError && (
            <span className="admin-products-count">
              {sortedProducts.length} {sortedProducts.length === 1 ? "product" : "products"}
            </span>
          )}
        </div>

        {isLoading ? (
          <p className="admin-catalog-message" role="status">Loading products…</p>
        ) : isError ? (
          <div className="admin-catalog-message" role="alert">
            <p>{getErrorMessage(error)}</p>

            <button
              type="button"
              className="button ghost"
              onClick={() => void adminProductsQuery.refetch()}
            >
              Try again
            </button>
          </div>


        ) : sortedProducts.length === 0 ? (
          <div className="admin-catalog-empty">
            <Package size={36} aria-hidden="true" />
            <h2>No {selectedTab === "ALL" ? "" : `${selectedTab.toLowerCase()} `}products</h2>

            <button
              type="button"
              className="button ghost"
              onClick={startCreate}
              disabled={isBusy}
            >
              <Plus size={17} aria-hidden="true" />
              New product
            </button>
          </div>
        ) : (
          <div
            className="admin-products-table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Products table"
          >
            <table className="admin-products-table" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">Product</th>
                  <th scope="col" role="columnheader">Price</th>
                  <th scope="col" role="columnheader">Stock</th>
                  <th scope="col" role="columnheader">Status</th>
                  <th scope="col" role="columnheader" className="admin-products-actions-heading">Actions</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {sortedProducts.map((product) => {
                  const stock = product.stock ?? 0;
                  const imageCount = product.images?.length ?? 0;
                  return (
                    <tr key={product.id} role="row">
                      <td role="cell" className="admin-product-main-cell">
                        <div className="admin-product-identity">
                          <span className="admin-product-thumbnail">
                            <ImageThumbnail url={product.images?.[0]} alt={product.name} />
                          </span>
                          <div className="admin-product-name">
                            <strong>{product.name}</strong>
                            <span>#{product.id}
                              <span aria-hidden="true">·</span>
                              {imageCount} {imageCount === 1 ? "image" : "images"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td role="cell" className="admin-product-price" data-label="Price">{money(product.price)}</td>
                      <td role="cell" data-label="Stock">
                        <span className={`admin-product-stock${stock === 0 ? " out-of-stock" : ""}`}>
                          <strong>{stock}</strong>
                          <span>{stock === 0 ? "Out of stock" : "In stock"}</span>
                        </span>
                      </td>
                      <td role="cell" data-label="Status">
                        <div className={`admin-product-status ${product.status.toLowerCase()}`}>
                          <span className="admin-product-status-dot" aria-hidden="true" />
                          <select
                            value={product.status}
                            aria-label={`Status of ${product.name}`}
                            onChange={(event) => changeStatus(product.id, event.target.value as ProductStatus)}
                            disabled={isBusy}
                          >
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="ARCHIVED">Archived</option>
                          </select>
                        </div>
                      </td>
                      <td role="cell" className="admin-product-actions-cell">
                        <div className="admin-products-actions">
                          <button
                            type="button"
                            className="admin-product-edit"
                            onClick={() => startEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            disabled={isBusy}
                          >
                            <Pencil size={15} aria-hidden="true" /> Edit
                          </button>

                          <button
                            type="button"
                            className="admin-product-delete"
                            onClick={() => deleteProduct(product)}
                            aria-label={`Delete ${product.name}`}
                            title="Delete product"
                            disabled={isBusy}
                          >
                            <Trash2 size={17} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editor && (
        <ProductFormModal
          title={editor.mode === "create" ? "New product" : "Edit product"}
          form={form}
          errors={errors}
          submitError={submitError}
          isSubmitting={isSubmitting}
          onChange={handleFormChange}
          onAttributeChange={handleAttributeChange}
          onImagesChange={handleImagesChange}
          onSubmit={saveProduct}
          onClose={closeEditor}
          submitLabel={editor.mode === "create" ? "Create product" : "Save changes"}

        />
      )}

      <BackToAdminButton />
    </main>
  );
}

function formatTab(tab: AdminProductTab) {
  if (tab === "ALL") {
    return "All";
  }

  return tab.charAt(0) + tab.slice(1).toLowerCase();
}