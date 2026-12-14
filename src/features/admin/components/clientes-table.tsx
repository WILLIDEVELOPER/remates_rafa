"use client";

import { Button, Chip, Dropdown, Table, toast } from "@heroui/react";
import { Ban, MoreHorizontal, RotateCcw, SearchX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { formatDate, formatDateTime } from "@/lib/format";
import type { UserDto } from "@/server/application/dtos/user-dto";
import { isAdminRole } from "@/server/domain/entities/user";
import { setUserStatusAction } from "../services/admin-service";
import { SuspendUserDialog } from "./set-user-status-dialog";

const ROLE_LABELS = { user: "Cliente", admin: "Administrador", super_admin: "Super admin" } as const;

export function ClientesTable({ users, currentUserId }: { users: UserDto[]; currentUserId: string }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [toSuspend, setToSuspend] = useState<UserDto | null>(null);

  const reactivate = (user: UserDto) => {
    startTransition(async () => {
      const result = await setUserStatusAction({ id: user.id, status: "activo" });

      if (result.ok) {
        toast.success("Cuenta reactivada", { description: `${user.name} ya puede iniciar sesión.` });
      } else {
        toast.danger("No se pudo reactivar la cuenta", { description: result.error.message });
      }
      router.refresh();
    });
  };

  return (
    <>
      <Table variant="secondary">
        <Table.ScrollContainer>
          <Table.Content aria-label="Clientes registrados" className="min-w-[860px]">
            <Table.Header>
              <Table.Column isRowHeader id="cliente">Cliente</Table.Column>
              <Table.Column id="registro">Registro</Table.Column>
              <Table.Column id="ingreso">Último ingreso</Table.Column>
              <Table.Column id="rol">Rol</Table.Column>
              <Table.Column id="estado">Estado</Table.Column>
              <Table.Column id="acciones">
                <span className="sr-only">Acciones</span>
              </Table.Column>
            </Table.Header>
            <Table.Body
              renderEmptyState={() => (
                <div className="flex flex-col items-center gap-3 py-14 text-center">
                  <SearchX className="size-6 text-muted" />
                  <p className="text-sm text-muted">No hay usuarios con estos filtros.</p>
                </div>
              )}
            >
              {users.map((user) => {
                const suspended = user.status === "suspendido";
                // Las cuentas de administración y la propia no se suspenden desde aquí.
                const canChange = !isAdminRole(user.role) && user.id !== currentUserId;

                return (
                  <Table.Row key={user.id} id={user.id}>
                    <Table.Cell>
                      <div className="flex min-w-0 flex-col">
                        <span className="max-w-64 truncate text-sm font-medium">{user.name}</span>
                        <span className="max-w-64 truncate text-xs text-muted">{user.email}</span>
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="text-sm whitespace-nowrap text-muted">{formatDate(user.createdAt)}</span>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="text-sm whitespace-nowrap text-muted">
                        {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Nunca"}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <Chip size="sm" variant="secondary" className="rounded-full">
                        {ROLE_LABELS[user.role]}
                      </Chip>
                    </Table.Cell>
                    <Table.Cell>
                      <Chip
                        size="sm"
                        variant="soft"
                        color={suspended ? "danger" : "success"}
                        className="rounded-full"
                      >
                        {suspended ? "Suspendido" : "Activo"}
                      </Chip>
                    </Table.Cell>
                    <Table.Cell>
                      {canChange ? (
                        <Dropdown>
                          <Button
                            isIconOnly
                            size="sm"
                            variant="ghost"
                            aria-label={`Acciones de ${user.name}`}
                            className="rounded-full"
                          >
                            <MoreHorizontal className="size-4" />
                          </Button>
                          <Dropdown.Popover className="min-w-48">
                            <Dropdown.Menu
                              onAction={(key) => {
                                if (key === "suspender") setToSuspend(user);
                                if (key === "reactivar") reactivate(user);
                              }}
                            >
                              {suspended ? (
                                <Dropdown.Item id="reactivar" textValue="Reactivar cuenta">
                                  <RotateCcw className="size-4 shrink-0 text-muted" />
                                  Reactivar cuenta
                                </Dropdown.Item>
                              ) : (
                                <Dropdown.Item id="suspender" textValue="Suspender cuenta" variant="danger">
                                  <Ban className="size-4 shrink-0 text-danger" />
                                  Suspender cuenta
                                </Dropdown.Item>
                              )}
                            </Dropdown.Menu>
                          </Dropdown.Popover>
                        </Dropdown>
                      ) : null}
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>

      <SuspendUserDialog user={toSuspend} onClose={() => setToSuspend(null)} />
    </>
  );
}
