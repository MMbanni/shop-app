import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getErrorMessage, getFieldErrors } from "../lib/ApiError";
import { money } from "../lib/money";
import "./AccountPage.css";
import { Link } from "react-router-dom";

export function OrderHistoryPage() {
  const { user } = useAuth();
  return user ? <Account key={user.id} id={user.id} /> : null;
}

function Account({ id }: { id: number }) {

  const [page, setPage] = useState(0);

  const orders = useQuery({
    queryKey: ["customer-orders", id, page],
    queryFn: () => api.myOrders(page),
  });

  return (
    <main className="page-shell narrow account-page">
      
      <section className="account-card account-orders">
        <h2>Order history</h2>

        {orders.isPending && <p role="status">Loading orders…</p>}

        {orders.isError && (
          <p role="alert">{getErrorMessage(orders.error)}</p>
        )}

        {orders.data?.length === 0 && (
          <div className="account-empty">
            <p>
              { page === 0
                ? "You have no orders yet."
                : "No older orders." }
            </p>

            {page === 0 && (
              <Link className="account-text-button" to="/products">
                Browse products
              </Link>
            )}
          </div>
        )}

        {!!orders.data?.length && (
          <ul className="account-order-list">
            {orders.data.map(order => (
              <li key={order.id}>
                <div>
                  <Link to={`/account/orders/${order.id}`}>Order #{order.id} →</Link>
                  <time dateTime={order.createdAt}>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </time>
                </div>

                <span className="account-order-status">
                  {order.status}
                </span>

                <strong>{money(order.total)}</strong>
              </li>
            ))}
          </ul>
        )}

        {(page > 0 || orders.data?.length === 10) && (
          <nav className="account-pagination" aria-label="Order history pages">
            <button
              className="button ghost"
              disabled={page === 0 || orders.isFetching}
              onClick={() => setPage(current => current - 1)}
            >
              Newer orders
            </button>

            <span>Page {page + 1}</span>

            <button
              className="button ghost"
              disabled={orders.data?.length !== 10 || orders.isFetching}
              onClick={() => setPage(current => current + 1)}
            >
              Older orders
            </button>
          </nav>
        )}
      </section>

    </main>
  );
}