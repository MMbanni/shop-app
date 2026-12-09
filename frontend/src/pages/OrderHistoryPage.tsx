import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getErrorMessage, getFieldErrors } from "../lib/ApiError";
import { money } from "../lib/money";
import "./OrderHistoryPage.css";
import { Link } from "react-router-dom";
import { OrderItemImage } from "../components/OrderItemImage";

export function OrderHistoryPage() {
  const { user } = useAuth();
  return user ? <OrderHistory key={user.id} id={user.id} /> : null;
}

function OrderHistory({ id }: { id: number }) {

  const [page, setPage] = useState(0);

  const orders = useQuery({
    queryKey: ["customer-orders", id, page],
    queryFn: () => api.myOrders(page),
  });

  return (
    <main className="page-shell narrow order-history-page">
      <Link className="order-history-back" to="/account">← My account</Link>
      
      <header className="order-history-heading">
        <h1>Your orders</h1>
        <p>View your purchases and open an order for the full price breakdown.</p>
      </header>


        {orders.isPending && <p role="status">Loading orders…</p>}

        {orders.isError && (
          <p role="alert">{getErrorMessage(orders.error)}</p>
        )}

        {orders.data?.length === 0 && (
          <section className="order-history-empty">
          <h2>{page === 0 ? "No orders yet" : "No older orders"}</h2>
          <p>{page === 0 ? "Your purchases will appear here." : "Return to the previous page to see your orders."}</p>
          {page === 0 && <Link className="button" to="/products">Browse products</Link>}
        </section>
        )}

        {!!orders.data?.length && (
          <ul className="order-history-list">
            {orders.data.map(order => (
              <li key={order.id} className="order-history-card">
                <div className="order-history-card-header">
                <dl className="order-history-meta">
                  <div>
                    <dt>Order placed</dt>
                    <dd><time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleDateString()}</time></dd>
                  </div>
                  <div><dt>Total</dt><dd>{money(order.total)}</dd></div>
                  <div><dt>Status</dt><dd><span className="order-history-status">{order.status}</span></dd></div>
                </dl>
                <div className="order-history-order-link">
                  <span>Order #{order.id}</span>
                  <Link to={`/account/orders/${order.id}`}>View order →</Link>
                </div>
              </div>

              <ul className="order-history-items">
                {order.items.map((item, index) => (
                  <li key={`${item.productId}-${index}`} className="order-history-item">
                    <OrderItemImage src={item.imageUrl} name={item.name} />
                    <div className="order-history-item-info">
                      <Link to={`/products/${item.productId}`}>{item.name}</Link>
                      <p>Quantity: {item.quantity}</p>
                      <p>{money(item.unitPrice)} each</p>
                    </div>
                    <strong className="order-history-line-total">{money(item.lineTotal)}</strong>
                  </li>
                ))}
              </ul>
            </li>
            ))}
          </ul>
        )}

        {(page > 0 || orders.data?.length === 10) && (
          <nav className="order-history-pagination" aria-label="Order history pages">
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
      

    </main>
  );
}