"use client";

import { Users } from "../../../labs/lab6/Exercises";
import { useAccount } from "../AccountContext";

export default function ManageUsers() {
  const { currentUser, loadingAccount } = useAccount();
  if (loadingAccount) return <p>Checking account…</p>;
  if (currentUser?.role !== "ADMIN") return <p>Sign in as an administrator to manage users.</p>;
  return <Users manage />;
}
