"use client";

import { useActionState, useRef, useEffect } from "react";
import {
  addBrand,
  addCategory,
  addUser,
  changePassword,
  saveSettings,
  type ActionState,
} from "@/app/actions/admin";
import { SubmitButton } from "./buttons";
import { FormMessage } from "./form-message";

function useResetOnSuccess(state: ActionState) {
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return ref;
}

export function AddBrandForm() {
  const [state, action] = useActionState<ActionState, FormData>(addBrand, null);
  const ref = useResetOnSuccess(state);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="brand-name">
          Brand name
        </label>
        <input id="brand-name" name="name" required placeholder="e.g. Haojue" className="input" />
        <SubmitButton pendingText="Adding…">Add</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function AddCategoryForm() {
  const [state, action] = useActionState<ActionState, FormData>(addCategory, null);
  const ref = useResetOnSuccess(state);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <label className="field">
        Name
        <input name="name" required placeholder="e.g. Dispatch / business" className="input" />
      </label>
      <label className="field">
        Short description (shown on the home page)
        <input name="description" placeholder="e.g. Built for daily work" className="input" />
      </label>
      <label className="field">
        Order (lower shows first)
        <input name="sortOrder" type="number" defaultValue={0} className="input w-28" />
      </label>
      <FormMessage state={state} />
      <SubmitButton pendingText="Adding…">Add category</SubmitButton>
    </form>
  );
}

export function AddUserForm() {
  const [state, action] = useActionState<ActionState, FormData>(addUser, null);
  const ref = useResetOnSuccess(state);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <label className="field">
        Name
        <input name="name" className="input" />
      </label>
      <label className="field">
        Email
        <input name="email" type="email" required className="input" />
      </label>
      <label className="field">
        Password (at least 10 characters)
        <input name="password" type="password" required minLength={10} autoComplete="new-password" className="input" />
      </label>
      <FormMessage state={state} />
      <SubmitButton pendingText="Adding…">Add user</SubmitButton>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState<ActionState, FormData>(changePassword, null);
  const ref = useResetOnSuccess(state);
  return (
    <form ref={ref} action={action} className="flex flex-col gap-3">
      <label className="field">
        Current password
        <input name="current" type="password" required autoComplete="current-password" className="input" />
      </label>
      <label className="field">
        New password
        <input name="next" type="password" required minLength={10} autoComplete="new-password" className="input" />
      </label>
      <FormMessage state={state} />
      <SubmitButton pendingText="Saving…">Change password</SubmitButton>
    </form>
  );
}

export function SettingsForm({ children }: { children: React.ReactNode }) {
  const [state, action] = useActionState<ActionState, FormData>(saveSettings, null);
  return (
    <form action={action} className="flex max-w-3xl flex-col gap-6">
      {children}
      <div className="sticky bottom-0 flex flex-col gap-3 border-t border-line bg-mist py-4">
        <FormMessage state={state} />
        <SubmitButton className="btn-dark min-h-12 self-start px-8">Save settings</SubmitButton>
      </div>
    </form>
  );
}
