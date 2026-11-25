import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { getErrorMessage } from "../lib/ApiError";
import { useAuth } from "../context/AuthContext";

export function LoginHistory({ admin = false }: { admin?: boolean }) {

  const [page, setPage] = useState(0);
  const { user } = useAuth();

  const history = useQuery({
    queryKey: ["login-history", user?.id, admin, page],
    queryFn: () => api.loginHistory(page, admin)
  });

  return (
    <section>
      <h2>{admin ? "Login attempts" : "Your login history"}</h2>
      <p>IP addresses identify a network connection and may be shared or change. History is retained for 90 days.</p>

      {history.isPending &&
        <p role="status">Loading login history…</p>
      }
      {history.isError &&
        <p role="alert">{getErrorMessage(history.error)}</p>
      }
      {history.data?.length === 0 &&
        <p>No login attempts on this page.</p>
      }

      {!!history.data?.length &&
        <div className="table-scroll">
          <table>
            <caption className="sr-only">Login history</caption>
            <thead>
              <tr>
                <th scope="col">Time</th>
                {admin &&
                  <th scope="col">Account</th>
                }
                <th scope="col">IP address</th>
                <th scope="col">Outcome</th>
              </tr>
            </thead>
            <tbody>
              {history.data.map(entry => <tr key={entry.id}>
                <td>
                  <time dateTime={entry.occurredAt}>
                    {new Date(entry.occurredAt).toLocaleString()}
                  </time>
                </td>

                {admin &&
                  <td>{entry.email}</td>
                }
                <td>
                  <code>{entry.ipAddress}</code>
                </td>
                <td>
                  <span className="status-badge">{entry.outcome}</span>
                </td>
              </tr>
              )}
            </tbody>
          </table>
        </div>
      }

      <div className="pagination">
        <button className="button ghost" disabled={page === 0 || history.isFetching}
          onClick={() => setPage(p => p - 1)}>Newer</button>

        <span>Page {page + 1}</span>
        <button className="button ghost"
          disabled={history.data?.length !== 20 || history.isFetching}
          onClick={() => setPage(p => p + 1)}>Older
        </button>
      </div>
    </section>
  );
}
