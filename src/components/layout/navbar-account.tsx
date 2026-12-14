"use client";

import { Avatar, Button, Dropdown } from "@heroui/react";
import { LayoutDashboard, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const ADMIN_ROLES = ["admin", "super_admin"];

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function useAccount() {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();

  async function logout() {
    await authClient.signOut();
    router.replace("/");
    router.refresh();
  }

  const user = data?.user;
  return {
    isPending,
    user: user ? { name: user.name, isAdmin: ADMIN_ROLES.includes(user.role ?? "") } : null,
    logout,
    router,
  };
}

/** Acceso a la cuenta en la barra de escritorio: "Ingresar" o el menú del usuario. */
export function NavbarAccount() {
  const { isPending, user, logout, router } = useAccount();

  if (isPending) {
    return <span aria-hidden className="h-10 w-24 animate-pulse rounded-full bg-foreground/10" />;
  }

  if (!user) {
    return (
      <Link
        href="/ingresar"
        className="rounded-full px-3 py-1.5 text-base font-medium whitespace-nowrap text-foreground/70 transition-colors hover:text-foreground"
      >
        Ingresar
      </Link>
    );
  }

  return (
    <Dropdown>
      <Button isIconOnly variant="ghost" aria-label="Menú de tu cuenta" className="rounded-full">
        <Avatar size="sm">
          <Avatar.Fallback>{initials(user.name)}</Avatar.Fallback>
        </Avatar>
      </Button>
      <Dropdown.Popover className="min-w-52">
        <div className="flex flex-col px-3 py-2">
          <span className="text-sm font-medium">{user.name}</span>
        </div>
        <Dropdown.Menu
          onAction={(key) => {
            if (key === "account") router.push("/mi-cuenta");
            if (key === "panel") router.push("/admin");
            if (key === "logout") void logout();
          }}
        >
          <Dropdown.Item id="account" textValue="Mi cuenta">
            <UserRound className="size-4 shrink-0 text-muted" />
            Mi cuenta
          </Dropdown.Item>
          {user.isAdmin ? (
            <Dropdown.Item id="panel" textValue="Panel administrativo">
              <LayoutDashboard className="size-4 shrink-0 text-muted" />
              Panel administrativo
            </Dropdown.Item>
          ) : null}
          <Dropdown.Item id="logout" textValue="Cerrar sesión" variant="danger">
            <LogOut className="size-4 shrink-0 text-danger" />
            Cerrar sesión
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

const MOBILE_LINK =
  "rounded-lg px-3 py-2 text-base text-muted transition-colors hover:bg-foreground/10 hover:text-foreground";

/** Acceso a la cuenta dentro del menú móvil. */
export function NavbarAccountMobile({ onNavigate }: { onNavigate: () => void }) {
  const { isPending, user, logout } = useAccount();

  if (isPending) return null;

  if (!user) {
    return (
      <>
        <Link href="/ingresar" onClick={onNavigate} className={MOBILE_LINK}>
          Ingresar
        </Link>
        <Link href="/registro" onClick={onNavigate} className={cn(MOBILE_LINK, "text-foreground")}>
          Crear cuenta gratis
        </Link>
      </>
    );
  }

  return (
    <>
      <Link href="/mi-cuenta" onClick={onNavigate} className={MOBILE_LINK}>
        Mi cuenta
      </Link>
      {user.isAdmin ? (
        <Link href="/admin" onClick={onNavigate} className={MOBILE_LINK}>
          Panel administrativo
        </Link>
      ) : null}
      <button
        type="button"
        onClick={() => {
          onNavigate();
          void logout();
        }}
        className={cn(MOBILE_LINK, "text-left")}
      >
        Cerrar sesión
      </button>
    </>
  );
}
