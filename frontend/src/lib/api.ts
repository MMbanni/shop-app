import type { ApiErrorResponse, AdminProductTab, Cart, AdminProduct, Product, ProductStatus, User, AdminUserTab, UpdateUserStatusRequest, Order, LoginEntry, ActivityEntry } from "../types";
import type { AddProductsRequest, UpdateProductsRequest, CheckoutResponse, LoginResponse } from "../dto/";

import { getToken } from "./token";
import { ApiError } from "./ApiError";
import { SelectedFilters, PriceRange } from "../pages/ProductsPage";
import { OrderDetails } from "../types/";

const API_URL = (
  import.meta.env.VITE_API_URL?.trim() || "http://localhost:8080"
).replace(/\/+$/, "");

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers); // Current headers

  // Make sure it's not file upload
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  // No content
  if (response.status === 204) {
    return undefined as T;
  }

  // Fallback
  if (!response.ok) {
    let errorResponse: ApiErrorResponse = {
      title: "REQUEST_FAILED",
      detail: `Request failed with status ${response.status}`,
      status: response.status
    };

    try {
      const data = (await response.json()) as ApiErrorResponse;
      errorResponse = {
        ...errorResponse,
        ...data
      };
    } catch {
      // fallback if backend did not return JSON.
    }

    const accountBlocked = [
      "ACCOUNT_BANNED",
      "ACCOUNT_SUSPENDED",
      "ACCOUNT_INACTIVE",
    ].includes(errorResponse.title);

    if (token &&
      token === getToken() &&
      (response.status === 401 ||
        response.status === 403 && accountBlocked
      )
    ) {
      window.dispatchEvent(
        new Event("auth:forced-logout")
      );
    }

    throw new ApiError(errorResponse);
  }

  return response.json() as Promise<T>;
}


export const api = {
  login(email: string, password: string) {
    return request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },

  register(name: string, email: string, password: string) {
    return request<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });
  },

  me() {
    return request<User>("/users/me");
  },

  users() {
    return request<User[]>("/users");
  },

  products() {
    return request<Product[]>("/products");
  },

  filterProducts(priceQuery: PriceRange, filters: SelectedFilters) {
    return request<Product[]>("/products", {
      method: "POST",
      body: JSON.stringify({ priceQuery, filters })
    });
  },

  product(id: string) {
    return request<Product>(`/products/${id}`);
  },

  cart() {
    return request<Cart>("/cart");
  },

  orderStatus(sessionId: string) {
    return request<Order>(`/orders/by-session/${sessionId}`);
  },

  refreshOrderStatus(sessionId: string) {
    return request<Order>(
      `/orders/by-session/${sessionId}}/refresh`,
      { method: "POST" }
    );
  },

  addToCart(productId: number, quantity = 1) {
    return request<void>("/cart", {
      method: "POST",
      body: JSON.stringify({ productId, quantity })
    });
  },

  updateCartItem(itemId: number, quantity: number) {
    return request<void>(`/cart/items/${itemId}`, {
      method: "POST",
      body: JSON.stringify({ quantity })
    });
  },

  removeCartItem(itemId: number) {
    return request<void>(`/cart/items/${itemId}`, {
      method: "DELETE"
    });
  },

  createCheckout() {
    return request<CheckoutResponse>("/payments/checkout", {
      method: "POST"
    });
  },

  cancelCheckout() {
    return request<void>("/payments/checkout/cancel", {
      method: "POST"
    });
  },

  confirmPrice(cartItemId: number, agreedPrice: number) {
    return request<void>(`/cart/items/${cartItemId}/confirm`, {
      method: "POST",
      body: JSON.stringify({ agreedPrice })
    });
  },


  adminRemoveProduct(productId: number) {
    return request<void>(`/admin/products/${productId}`, {
      method: "DELETE"
    });
  },

  adminAddProduct(props: AddProductsRequest) {
    return request<void>(`/admin/products`, {
      method: "POST",
      body: JSON.stringify(props)
    });
  },

  adminUpdateProduct(props: UpdateProductsRequest) {
    return request<void>(`/admin/products/${props.id}`, {
      method: "PATCH",
      body: JSON.stringify(props)
    });
  },

  adminGetProducts(status: AdminProductTab) {
    const query = status === "ALL" ? "" : `?status=${status}`;

    return request<AdminProduct[]>(`/admin/products${query}`);
  },

  changeProductStatus(productId: number, status: ProductStatus) {
    return request<void>(`/admin/products/${productId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
  },

  adminGetUsers(status: AdminUserTab) {
    if (status === "ALL") return request<User[]>(`/users`);
    else return request<User[]>(`/users/${status}`);
  },

  changeUserStatus(updateRequest: UpdateUserStatusRequest) {
    const { id, status, duration } = updateRequest;
    return request<void>(`/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, duration })
    });
  },

  saveName(name: string) {
    return request<User>("/users/me", {
      method: "PATCH",
      body: JSON.stringify({ name })
    })
  },


  requestEmail(email: string, password: string) {
    return request<void>(
      "/users/me/email/request", {
      method: "POST",
      body: JSON.stringify({ email, password })
    }
    )
  },

  confirmEmail(code: string) {
    return request<void>("/users/me/email/confirm", {
      method: "POST",
      body: JSON.stringify({ code })
    }
    )
  },

  myOrders(page: number) {
    return request<{ id: number; status: string; createdAt: string; total: number }[]>(`/orders/me?page=${page}`)
  },

  orderDetails(id: string) {
    return request<OrderDetails>(`/orders/me/${encodeURIComponent(id)}`)
  },

  loginHistory(page:number, admin=false) {
    return request<LoginEntry[]>(`${admin?"/admin":"/users/me"}/login-history?page=${page}`)
},
  activity (page:number) {
    return request<ActivityEntry[]>(`/admin/activity?page=${page}`)
  },






};

