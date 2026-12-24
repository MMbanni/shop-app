import { SyntheticEvent, useEffect, useRef, useState, type ChangeEvent } from "react";
import type { ProductForm, ProductFormErrors } from "../../types";
import "./FormModal.css";
import "./ProductFormModal.css";

import { ImagesEditor } from "./ImagesEditor";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";

type ProductFormModalProps = {
  title: string;
  form: ProductForm;
  errors: ProductFormErrors;
  submitError?: string | null
  isSubmitting: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onAttributeChange: (attributes: Record<string, string>) => void;
  onImagesChange: (images: string[]) => void;
  onSubmit: () => void;
  onClose: () => void;
  submitLabel?: string
};

export function ProductFormModal({
  title,
  form,
  errors,
  submitError,
  isSubmitting,
  onChange,
  onAttributeChange,
  onImagesChange,
  onSubmit,
  onClose,
  submitLabel = "Save changes"
}: ProductFormModalProps) {

  const dialogRef = useRef<HTMLDialogElement>(null);
  const startedOnBackdrop = useRef(false);


  const [addAttributeName, setAddAttributeName] = useState("");
  const [addAttributeValue, setAddAttributeValue] = useState("");
  const [attributeError, setAttributeError] = useState<string | null>(null);

  const [editingKey, setEditingKey] = useState("");
  const [editAttributeName, setEditAttributeName] = useState("");
  const [editAttributeValue, setEditAttributeValue] = useState("");

  const isEditing = Boolean(editingKey);
  const attributeMessage = attributeError ?? errors.attributes;

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);





  function addAttribute() {
    const name = addAttributeName.trim();
    const value = addAttributeValue.trim();
    if (Object.keys(form.attributes).includes(name)) {
      setAttributeError("Attribute already exists");
      return;
    }

    if (!name || !value) {
      setAttributeError("Enter both an attribute name and a value.");
      return;
    }

    onAttributeChange({
      ...form.attributes,
      [name]: value
    })

    setAddAttributeName("");
    setAddAttributeValue("");
    setAttributeError(null);
  }

  function startEdit(key: string, value: string) {
    setEditingKey(key);
    setEditAttributeName(key)
    setEditAttributeValue(value);
    setAttributeError(null);
  }

  function cancelEdit() {
    setEditingKey("");
    setEditAttributeName("");
    setEditAttributeValue("");
    setAttributeError(null);
  }

  function editAttribute() {
    const name = editAttributeName.trim();
    const value = editAttributeValue.trim();
    const attributes = { ...form.attributes };

    if (Object.keys(form.attributes).includes(name) && name != editingKey) {
      setAttributeError("Attribute already exists");
      return;
    }

    if (name !== editingKey) delete attributes[editingKey];

    if (!name || !value) {
      setAttributeError("Enter both an attribute name and a value.");
      return;
    }

    onAttributeChange({
      ...attributes,
      [name]: value
    })

    setEditAttributeName("");
    setEditAttributeValue("");
    setEditingKey("");
    setAttributeError(null);
  }


  function removeAttribute(key: string) {
    const attributes = { ...form.attributes };
    delete attributes[key];

    onAttributeChange(attributes)
    setAttributeError(null);
  }


  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    if (isEditing) {
      setAttributeError("Confirm or cancel the attribute edit first.");
      return;
    }

    if (addAttributeName.trim() || addAttributeValue.trim()) {
      setAttributeError("Click Add or clear the new attribute fields first.");
      return;
    }

    onSubmit();
  }

  function handleDialogueCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();

    if (!isSubmitting) {
      onClose();
    }
  }

  function handleBackdropPointerDown(event: React.PointerEvent<HTMLDialogElement>) {
    startedOnBackdrop.current = event.target === event.currentTarget;
  };

  function handleBackdropClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (
      startedOnBackdrop.current &&
      event.target === event.currentTarget &&
      !isSubmitting
    ) {
      onClose();
    }

    startedOnBackdrop.current = false;
  };

  function handleAttributeEnter(event: React.KeyboardEvent<HTMLInputElement>, action: () => void) {
    if (event.key === "Enter") {
      event.preventDefault();
      action();
    }
  }


  return (
    <dialog
      ref={dialogRef}
      className="modal product-form-modal"
      onCancel={handleDialogueCancel}
      onPointerDown={handleBackdropPointerDown}
      onClick={handleBackdropClick}
    >
      <form
        className="modal-form product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <header className="modal-header product-form-header">
          <div>
            <p className="product-form-kicker">Product catalog</p>
            <h2 id="modal-title">{title}</h2>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="product-form-body">
          <div className="product-form-columns">
            <section
              className="product-form-section product-details"
              aria-labelledby={"details"}
            >
              <h3 id="details">Product details</h3>
              <label>
                <span>Product name</span>
                <input
                  name="name"
                  required
                  pattern=".*\S.*"
                  value={form.name}
                  onChange={onChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "name-error" : undefined
                  }
                />
                {errors.name &&
                  <span id="name-error" className="field-error" role="alert">{errors.name}</span>
                }
              </label>

              <div className="product-form-number-fields">
                <label>
                  <span>Price (SEK)</span>
                  <input
                    name="price"
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={onChange}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.price)}
                    aria-describedby={
                      errors.price ? "price-error" : undefined
                    }
                  />

                  {errors.price && (
                    <span
                      id="price-error"
                      className="field-error"
                      role="alert"
                    >
                      {errors.price}
                    </span>
                  )}
                </label>
                <label>
                  Stock
                  <input
                    name="stock"
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={onChange}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.stock)}
                    aria-describedby={
                      errors.stock ? "stock-error" : undefined
                    }
                  />

                  {errors.stock && (
                    <span
                      id="stock-error"
                      className="field-error"
                      role="alert"
                    >
                      {errors.stock}
                    </span>
                  )}
                </label>
              </div>

              <label>
                <span className="product-form-label-line">
                  <span>Description</span>
                  <span>{form.description.length} / 500</span>
                </span>
                <textarea
                  name="description"
                  maxLength={500}
                  value={form.description}
                  onChange={onChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description ? "description-error" : undefined
                  }
                />
                {errors.description && (
                  <span id="description-error" className="field-error" role="alert">{errors.description}</span>
                )}
              </label>
            </section>
            <section className="product-form-section product-form-attributes"
              onChange={() => setAttributeError(null)}
            >
              <div className="product-form-section-heading">
                <h3>Product attributes</h3>
              </div>

              {Object.keys(form.attributes).length > 0 ? (
                <dl className="product-attribute-list">
                  {Object.entries(form.attributes).map(([key, value]) => (
                    <div className="product-attribute-row" key={key}>
                      {editingKey === key ? (
                        <>
                          <dt>
                            <input
                              aria-label="Edit attribute name"
                              value={editAttributeName}
                              onChange={(event) => setEditAttributeName(event.target.value)}
                              onKeyDown={(event) => handleAttributeEnter(event, editAttribute)}
                              disabled={isSubmitting}

                            />
                          </dt>
                          <dd>
                            <input
                              aria-label="Edit attribute value"
                              value={editAttributeValue}
                              onChange={(event) => setEditAttributeValue(event.target.value)}
                              onKeyDown={(event) => handleAttributeEnter(event, editAttribute)}
                              disabled={isSubmitting}
                            />
                          </dd>
                          <dd className="product-attribute-actions">
                            <button
                              type="button"
                              className="product-attribute-button confirm"
                              onClick={editAttribute}
                              disabled={isSubmitting}
                              aria-label={`Confirm edit of ${key}`}
                              title="Confirm edit"
                            >
                              <Check size={16} aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              className="product-attribute-button"
                              onClick={cancelEdit}
                              disabled={isSubmitting}
                              aria-label={`Cancel edit of ${key}`}
                              title="Cancel edit"
                            >
                              <X size={16} aria-hidden="true" />
                            </button>
                          </dd>
                        </>
                      ) : (
                        <>
                          <dt>{key}</dt>
                          <dd>{value}</dd>
                          <dd className="product-attribute-actions">
                            <button
                              type="button"
                              className="product-attribute-button"
                              onClick={() => startEdit(key, value)}
                              disabled={isSubmitting || isEditing}
                              aria-label={`Edit ${key}`}
                              title="Edit attribute"
                            >
                              <Pencil size={16} aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              className="product-attribute-button danger"
                              onClick={() => removeAttribute(key)}
                              disabled={isSubmitting || isEditing}
                              aria-label={`Remove ${key}`}
                              title="Remove attribute"
                            >
                              <Trash2 size={16} aria-hidden="true" />
                            </button>
                          </dd>
                        </>
                      )}
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="product-form-empty-attributes">No specifications added.</p>
              )}

              <div className="product-attribute-add">
                <label>
                  Attribute
                  <input
                    placeholder="e.g. Colour"
                    value={addAttributeName}
                    onChange={(event) => setAddAttributeName(event.target.value)}
                    onKeyDown={(event) => handleAttributeEnter(event, addAttribute)}
                    disabled={isSubmitting || isEditing}
                  />
                </label>
                <label>
                  Value
                  <input
                    placeholder="e.g. Midnight"
                    value={addAttributeValue}
                    onChange={(event) => setAddAttributeValue(event.target.value)}
                    onKeyDown={(event) => handleAttributeEnter(event, addAttribute)}
                    disabled={isSubmitting || isEditing}
                  />
                </label>
                <button type="button" className="button ghost" onClick={addAttribute} disabled={isSubmitting || isEditing}>
                  <Plus size={16} aria-hidden="true" /> Add
                </button>
              </div>
              {attributeMessage && (
                <p role="alert" className="field-error">{attributeMessage}</p>
              )}
            </section>
          </div>
          <div className="product-form-section">
            <ImagesEditor
              images={form.images}
              onImagesChange={onImagesChange}
              serverError={errors.images}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <footer className="modal-actions product-form-footer">
          {submitError && <p className="modal-error" role="alert">{submitError}</p>}
          <div className="product-form-footer-row">
            <span className="product-form-footer-note">Changes are applied when you save.</span>
            <div className="product-form-buttons">

              <button
                type="button"
                className="button ghost"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving..." : submitLabel}
              </button>
            </div>
          </div>
        </footer>
      </form>
    </dialog >

  );
}