"use client";

import { AlertDialog, Button, Spinner, toast } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { VentaDto } from "@/server/application/dtos/venta-dto";
import { deleteVentaAction } from "../services/admin-service";

interface DeleteVentaDialogProps {
  venta: VentaDto | null;
  onClose: () => void;
}

/** Confirmación de borrado (soft delete: el inmueble se puede restaurar). */
export function DeleteVentaDialog({ venta, onClose }: DeleteVentaDialogProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const confirm = async () => {
    if (!venta) return;
    setIsPending(true);
    const result = await deleteVentaAction(venta.id);
    setIsPending(false);

    if (result.ok) {
      toast.success("Inmueble eliminado", {
        description: `"${venta.nombre}" ya no es visible en el sitio. Puedes restaurarlo desde "Eliminados".`,
      });
      onClose();
      router.refresh();
    } else {
      toast.danger("No se pudo eliminar el inmueble", { description: result.error.message });
    }
  };

  return (
    <AlertDialog.Backdrop
      variant="blur"
      isOpen={venta !== null}
      onOpenChange={(open) => {
        if (!open && !isPending) onClose();
      }}
    >
      <AlertDialog.Container>
        <AlertDialog.Dialog className="sm:max-w-[420px]">
          <AlertDialog.Header>
            <AlertDialog.Icon status="danger" />
            <AlertDialog.Heading>¿Eliminar este inmueble?</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p>
              <strong>{venta?.nombre}</strong> dejará de mostrarse en el sitio público. Podrás
              restaurarlo cuando quieras.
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
                  Eliminar
                </>
              )}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
