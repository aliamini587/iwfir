"use client";

import { useSyncView } from "@/lib/store";
import { LoginView } from "@/components/views/LoginView";

export default function LoginPage() {
  useSyncView("login");
  return <LoginView />;
}
