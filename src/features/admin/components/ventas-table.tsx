"use client";

import { Button, Chip, Dropdown, Table, toast } from "@heroui/react";
import { ExternalLink, MoreHorizontal, Pencil, RotateCcw, SearchX, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { VentaEstadoChip } from "@/components/ui/venta-estado-chip";
import { formatCOP, formatDate, formatLocation } from "@/lib/format";
import { VENTAS_PATH } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { VentaDto } from "@/server/application/dtos/venta-dto";
import { updateVentaAction } from "../services/admin-service";
import { DeleteVentaDialog } from "./delete-venta-dialog";

export function VentasTable({ ventas }: { ventas: VentaDto[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [toDelete, setToDelete] = useState<VentaDto | null>(null);

  const restore = (venta: VentaDto) => {
    startTransition(async () => {
      const result = await updateVentaAction({ id: venta.id, activo: true });

      if (result.ok) {
        toast.success("Inmueble restaurado", { description: venta.nombre });
      } else {
        toast.danger("No se pudo restaurar", { description: result.error.message });
      }
      router.refresh();
    });
  };

  const onAction = (venta: VentaDto, key: string | number) => {
    switch (key) {
      case "ver":
        window.open(`${VENTAS_PATH}/${venta.slug}`, "_blank", "noopener");
        break;
      case "editar":
        router.push(`/admin/ventas/${venta.id}/editar`);
        break;
      case "restaurar":
        restore(venta);
        break;
      case "eliminar":
        setToDelete(venta);
        break;
    }
  };

  return (
    <>
      <Table variant="secondary">
        <Table.ScrollContainer>
          <Table.Content aria-label="Ventas directas" className="min-w-[900px]">
            <Table.Header>
              <Table.Column isRowHeader id="inmueble">Inmueble</Table.Column>
              <Table.Column id="ubicacion">Ubicación</Table.Column>
              <Table.Column id="precio">Precio</Table.Column>
              <Table.Column id="estado">Estado</Table.Column>
              <Table.Column id="creado">Creado</Table.Column>
              <Table.Column id="acciones">
                <span className="sr-only">Acciones</span>
              </Table.Column>
            </Table.Header>
            <Table.Body
              renderEmptyState={() => (
                <div className="flex flex-col items-center gap-3 py-14 text-center">
                  <SearchX className="size-6 text-muted" />
                  <p className="text-sm text-muted">No hay inmuebles con estos filtros.</p>
                </div>
              )}
            >
              {ventas.map((venta) => (
                <Table.Row key={venta.id} id={venta.id}>
                  <Table.Cell>
                    <div className={cn("flex items-center gap-3", !venta.activo && "opacity-60")}>
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface-secondary">
                        {venta.imagenPrincipalUrl ? (
                          <Image src={venta.imagenPrincipalUrl} alt="" fill sizes="48px" className="object-cover" />
                        ) : null}
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <Link
                          href={`/admin/ventas/${venta.id}/editar`}
                          className="max-w-64 truncate text-sm font-medium hover:underline"
                        >
                          {venta.nombre}
                        </Link>
                        <span className="max-w-64 truncate text-xs text-muted">/{venta.slug}</span>
                      </div>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-col">
                      <span className="text-sm">{venta.departamento}</span>
                      <span className="text-xs text-muted">{formatLocation([venta.ciudad, venta.municipio])}</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="text-sm font-medium whitespace-nowrap">{formatCOP(venta.precio)}</span>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <VentaEstadoChip estado={venta.estado} />
                      {!venta.activo ? (
                        <Chip size="sm" variant="secondary" className="rounded-full">
                          Eliminado
                        </Chip>
                      ) : null}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="text-sm whitespace-nowrap text-muted">{formatDate(venta.createdAt)}</span>
                  </Table.Cell>
                  <Table.Cell>
                    <Dropdown>
                      <Button
                        isIconOnly
                        size="sm"
                        variant="ghost"
                        aria-label={`Acciones de ${venta.nombre}`}
                        className="rounded-full"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                      <Dropdown.Popover className="min-w-48">
                        <Dropdown.Menu onAction={(key) => onAction(venta, key)}>
                          <Dropdown.Item id="ver" textValue="Ver en el sitio">
                            <ExternalLink className="size-4 shrink-0 text-muted" />
                            Ver en el sitio
                          </Dropdown.Item>
                          <Dropdown.Item id="editar" textValue="Editar">
                            <Pencil className="size-4 shrink-0 text-muted" />
                            Editar
                          </Dropdown.Item>
                          {venta.activo ? (
                            <Dropdown.Item id="eliminar" textValue="Eliminar" variant="danger">
                              <Trash2 className="size-4 shrink-0 text-danger" />
                              Eliminar
                            </Dropdown.Item>
                          ) : (
                            <Dropdown.Item id="restaurar" textValue="Restaurar">
                              <RotateCcw className="size-4 shrink-0 text-muted" />
                              Restaurar
                            </Dropdown.Item>
                          )}
                        </Dropdown.Menu>
                      </Dropdown.Popover>
                    </Dropdown>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>

      <DeleteVentaDialog venta={toDelete} onClose={() => setToDelete(null)} />
    </>
  );
}
