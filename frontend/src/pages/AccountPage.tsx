import { ChoiceCard } from "../components/ChoiceCard";
import { ClipboardList, UserRound } from "lucide-react";
import "./AccountPage.css";

export function AccountPage() {
  return (
    <main className="page-shell narrow account-page">
      <header className="account-heading">
        <h1>My account</h1>
        <p className="account-subtitle"> Manage your account and view your orders.</p>
      </header>

      <div className="choice-grid">
        <ChoiceCard text="Edit Info" route="/account/info" icon={UserRound}></ChoiceCard>
        <ChoiceCard text="Order History" route="/account/orders" icon={ClipboardList}></ChoiceCard>
      </div>
    </main>
  );
}