import { useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";
import { getErrorMessage, getFieldErrors } from "../lib/ApiError";
import { money } from "../lib/money";
import "./AccountPage.css";
import { Link } from "react-router-dom";
import { ChoiceCard } from "../components/ChoiceCard";
import { ClipboardList, UserRound } from "lucide-react";


type FormProps = {
  children: ReactNode;
  button: string;
  success?: string;
  primary?: boolean;
  save: (fields: FormData) => Promise<unknown>;
};

function AccountForm({ children, button, success, primary = false, save }: FormProps) {

  const mutation = useMutation({ mutationFn: save });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!mutation.isPending) {
      mutation.mutate(new FormData(event.currentTarget));
    }
  }

  const errorMessage = mutation.isError
    ? Object.values(getFieldErrors(mutation.error)).find(Boolean)
      ?? getErrorMessage(mutation.error)
    : null;

  return (
    <form
      className="account-form"
      onSubmit={submit}
      onChange={() => mutation.reset()}
    >
      <fieldset disabled={mutation.isPending}>
        {children}

        <button
          type="submit"
          className={`button${primary ? "" : " ghost"}`}
        >
          {mutation.isPending ? "Please wait…" : button}
        </button>
      </fieldset>

      {mutation.isSuccess && success && (
        <p className="account-feedback account-success" role="status">
          {success}
        </p>
      )}

      {errorMessage && (
        <p className="account-feedback" role="alert">
          {errorMessage}
        </p>
      )}
    </form>
  );
}

export function AccountPage() {
  const { user } = useAuth();
  return user ? <Account key={user.id} id={user.id} /> : null;
}

function Account({ id }: { id: number }) {

  return (
    <main className="page-shell narrow account-page">
      <header className="account-heading">
        <h1>My account</h1>
        <p className="account-subtitle">
        Manage your account and view your orders.
    </p>
      </header>
      
      <div className="choice-grid">
        <ChoiceCard text="Edit Info" route="/account/info" icon={UserRound}></ChoiceCard>
      <ChoiceCard text="Order History" route="/account/orders" icon={ClipboardList}></ChoiceCard>

      </div>
      
    </main>
  );
}