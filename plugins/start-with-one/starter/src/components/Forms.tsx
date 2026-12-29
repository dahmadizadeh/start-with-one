"use client";

import { useActionState, type ReactNode } from "react";
import { confirmEmail, deleteAccount, forgot, logIn, resetPassword, signUp, type Said } from "@/app/account";
import { forgetPerson } from "@/lib/analytics";

function Form({ action, button, busy, children, onSubmit }: { action: (s: Said, f: FormData) => Promise<Said>; button: string; busy: string; children?: ReactNode; onSubmit?: () => void }) {
  const [said, submit, pending] = useActionState(action, null);
  if (said?.ok) return <p className="card" role="status">{said.ok}</p>;
  return (
    <form className="form card" action={submit} onSubmit={onSubmit}>
      {children}
      <button className="btn" disabled={pending}>{pending ? busy : button}</button>
      <p role="alert" className="wrong">{said?.error}</p>
    </form>
  );
}
const Email = () => <label>Email<input name="email" type="email" autoComplete="email" required /></label>;
const NewPassword = () => <label>Password, 8 characters or more<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>;
type Link = { code: string; hash: string };
const Secret = ({ code, hash }: Link) => <><input type="hidden" name="code" value={code} /><input type="hidden" name="token_hash" value={hash} /></>;

export const SignUpForm = () => <Form action={signUp} button="Create my account" busy="Creating it"><label>Name<input name="name" autoComplete="name" maxLength={80} required /></label><Email /><NewPassword /></Form>;
export const LogInForm = () => <Form action={logIn} button="Log in" busy="Logging in"><Email /><label>Password<input name="password" type="password" autoComplete="current-password" required /></label></Form>;
export const ForgotForm = () => <Form action={forgot} button="Email me a link" busy="Sending"><Email /></Form>;
export const ConfirmForm = (link: Link) => <Form action={confirmEmail} button="Open my account" busy="Opening"><Secret {...link} /></Form>;
export const ResetForm = (link: Link) => <Form action={resetPassword} button="Save and log in" busy="Saving"><Secret {...link} /><NewPassword /></Form>;
export const DeleteForm = () => <details><summary>Delete my account</summary><Form action={deleteAccount} button="Delete it for good" busy="Deleting" onSubmit={forgetPerson}><p>This removes your login and everything saved with it. It can&apos;t be undone.</p></Form></details>;
