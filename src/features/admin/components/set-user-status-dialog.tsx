"use client";

import { AlertDialog, Button, Spinner, toast } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UserDto } from "@/server/application/dtos/user-dto";
import { setUserStatusAction } from "../services/admin-service";

interface SuspendUserDialogProps {
  user: UserDto | null;
  onClose: () => void;
}

/** Confirmación para suspender una cuenta (reversible: se puede reactivar cuando se quiera). */
export function SuspendUserDialog({ user, onClose }: SuspendUserDialogProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const confirm = async () => {
    if (!user) return;
    setIsPending(true);
    const result = await setUserStatusAction({ id: user.id, status: "suspendido" });
    setIsPending(false);

    if (result.ok) {
      toast.success("Cuenta suspendida", {
        description: `${user.name} ya no puede iniciar sesión y se cerraron sus sesiones abiertas.`,
      });
      onClose();
      router.refresh();
    } else {
      toast.danger("No se pudo suspender la cuenta", { description: result.error.message });
    }
  };

  return (
    <AlertDialog.Backdrop
      variant="blur"
      isOpen={user !== null}
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <AlertDialog.Container>
        <AlertDialog.Dialog className="sm:max-w-[420px]">
          <AlertDialog.Header>
            <AlertDialog.Icon status="danger" />
            <AlertDialog.Heading>¿Suspender esta cuenta?</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p>
              <strong>{user?.name}</strong> ({user?.email}) no podrá iniciar sesión y se cerrarán sus
              sesiones abiertas. Podrás reactivarla cuando quieras.
            </p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button variant="tertiary" isDisabled={isPending} onPress={onClose}>
              Cancelar
            </Button>
            <Button variant="danger" isPending={isPending} onPress={confirm}>
              {({ isPending: pending }) => (
                <>
                  {pending ? <Spinner color="current" size="sm" /> : null}
                  Suspender
                </>
              )}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
