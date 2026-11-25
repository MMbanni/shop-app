import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { getErrorMessage } from "../../lib/ApiError";
import { LoginHistory } from "../../components/LoginHistory";

export function AdminActivityPage() {
  const [tab, setTab] = useState<"activity" | "logins">("activity");

  return <main className="page-shell">
    <Link to="/admin">← Admin portal</Link>
    <h1>Activity & security</h1>

    <div className="history-tabs">
      <button className="button ghost"
        aria-pressed={tab === "activity"}
        onClick={() => setTab("activity")}>Admin activity</button>
      <button className="button ghost"
        aria-pressed={tab === "logins"}
        onClick={() => setTab("logins")}>Login history</button>
    </div>

    {tab === "activity" ? <ActivityHistory /> : <LoginHistory admin />}
  </main>;
}

function ActivityHistory() {
  const [page, setPage] = useState(0);

  const history = useQuery({
    queryKey: ["admin-activity", page],
    queryFn: () => api.activity(page)
  });

  return (
    <section>
      <h2>Admin activity</h2>
      <p>Successful product creation, deletion, name, price, stock and status changes, plus user status changes.</p>

      {history.isPending &&
        <p role="status">Loading activity…</p>
      }
      {history.isError &&
        <p role="alert">{getErrorMessage(history.error)}</p>
      }

      {history.data?.length === 0 &&
        <p>No activity on this page. Edit a product or change a sample user’s status to create an entry.</p>
      }

      {!!history.data?.length &&
        <div className="table-scroll">
          <table>
            <caption className="sr-only">Admin changes</caption>
            <thead>
              <tr>{
                ["Time", "Admin", "Action", "Record", "Field", "Before", "After"].map(label => <th scope="col" key={label}>{label}</th>)
              }
              </tr>
            </thead>
            <tbody>
              {history.data.map(entry => <tr key={entry.id}><td>{new Date(entry.occurredAt).toLocaleString()}</td><td>{entry.actorName}</td><td>{entry.action}</td><td>{entry.targetType} #{entry.targetId}</td><td>{entry.field}</td><td>{entry.oldValue ?? "—"}</td><td>{entry.newValue ?? "—"}</td></tr>)}</tbody></table></div>}
      <div className="pagination"><button className="button ghost" disabled={page === 0 || history.isFetching} onClick={() => setPage(p => p - 1)}>Newer</button><span>Page {page + 1}</span><button className="button ghost" disabled={history.data?.length !== 20 || history.isFetching} onClick={() => setPage(p => p + 1)}>Older</button></div>
    </section>
  );
}
