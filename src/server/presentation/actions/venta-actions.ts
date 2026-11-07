"use server";

import { revalidatePath } from "next/cache";
import type { ListVentasOutput, VentaDto } from "../../application/dtos/venta-dto.ts";
import { CreateVenta } from "../../application/use-cases/create-venta.ts";
import { DeleteVenta } from "../../application/use-cases/delete-venta.ts";
import { GetVentaById, GetVentaBySlug } from "../../application/use-cases/get-venta.ts";
import { ListVentas } from "../../application/use-cases/list-ventas.ts";
import { UpdateVenta } from "../../application/use-cases/update-venta.ts";
import { db } from "../../infrastructure/db/client.ts";
import { DrizzleVentaRepository } from "../../infrastructure/repositories/drizzle-venta-repository.ts";
import { requireAdmin } from "../auth/require-admin.ts";
import {
  createVentaSchema,
  listVentasParamsSchema,
  updateVentaSchema,
  ventaIdSchema,
  ventaSlugSchema,
} from "../validators/venta-schema.ts";
import { fail, ok, type ActionResult } from "./action-result.ts";

const ventaRepository = new DrizzleVentaRepository(db);

const createVenta = new CreateVenta(ventaRepository);
const updateVenta = new UpdateVenta(ventaRepository);
const deleteVenta = new DeleteVenta(ventaRepository);
const listVentas = new ListVentas(ventaRepository);
const getVentaBySlug = new GetVentaBySlug(ventaRepository);
const getVentaById = new GetVentaById(ventaRepository);

function revalidateVentas(slug?: string) {
  revalidatePath("/ventas-directas");
  revalidatePath("/ventas-directas/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/ventas");
  if (slug) revalidatePath(`/ventas-directas/${slug}`);
}

// ---------------------------------------------------------------------------
// Públicas (solo ventas activas)
// ---------------------------------------------------------------------------

export async function listVentasAction(params: unknown): Promise<ActionResult<ListVentasOutput>> {
  try {
    const input = listVentasParamsSchema.parse(params ?? {});
    return ok(await listVentas.execute({ ...input, activo: true }));
  } catch (error) {
    return fail(error);
  }
}

export async function getVentaBySlugAction(slug: string): Promise<ActionResult<VentaDto>> {
  try {
    return ok(await getVentaBySlug.execute(ventaSlugSchema.parse(slug)));
  } catch (error) {
    return fail(error);
  }
}

export async function getSitemapVentasAction(): Promise<
  ActionResult<{ slug: string; updatedAt: string }[]>
> {
  try {
    const entries = await ventaRepository.listPublicEntries();
    return ok(
      entries.map((entry) => ({ slug: entry.slug, updatedAt: entry.updatedAt.toISOString() })),
    );
  } catch (error) {
    return fail(error);
  }
}

// ---------------------------------------------------------------------------
// Administración (requieren sesión de admin)
// ---------------------------------------------------------------------------

export async function adminListVentasAction(
  params: unknown,
): Promise<ActionResult<ListVentasOutput>> {
  try {
    await requireAdmin();
    const input = listVentasParamsSchema.parse(params ?? {});
    return ok(await listVentas.execute(input));
  } catch (error) {
    return fail(error);
  }
}

export async function getVentaByIdAction(id: string): Promise<ActionResult<VentaDto>> {
  try {
    await requireAdmin();
    return ok(await getVentaById.execute(ventaIdSchema.parse(id)));
  } catch (error) {
    return fail(error);
  }
}

export async function createVentaAction(input: unknown): Promise<ActionResult<VentaDto>> {
  try {
    const session = await requireAdmin();
    const venta = await createVenta.execute(createVentaSchema.parse(input), session.userId);
    revalidateVentas(venta.slug);
    return ok(venta);
  } catch (error) {
    return fail(error);
  }
}

export async function updateVentaAction(input: unknown): Promise<ActionResult<VentaDto>> {
  try {
    await requireAdmin();
    const venta = await updateVenta.execute(updateVentaSchema.parse(input));
    revalidateVentas(venta.slug);
    return ok(venta);
  } catch (error) {
    return fail(error);
  }
}

export async function deleteVentaAction(id: string): Promise<ActionResult<VentaDto>> {
  try {
    await requireAdmin();
    const venta = await deleteVenta.execute(ventaIdSchema.parse(id));
    revalidateVentas(venta.slug);
    return ok(venta);
  } catch (error) {
    return fail(error);
  }
}
