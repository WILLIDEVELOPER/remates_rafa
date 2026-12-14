"use client";

import { Button, Spinner } from "@heroui/react";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    await authClient.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <Button variant="outline" isPending={pending} onPress={logout} className="rounded-full">
      {({ isPending }) => (
        <>
          {isPending ? <Spinner color="current" size="sm" /> : <LogOut className="size-4" />}
          Cerrar sesión
        </>
      )}
    </Button>
  );
}
