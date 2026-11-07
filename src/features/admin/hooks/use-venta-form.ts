"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@heroui/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { VentaDto } from "@/server/application/dtos/venta-dto";
import { ventaFormSchema, type VentaFormValues } from "../schemas/venta-form-schema";
import { createVentaAction, updateVentaAction } from "../services/admin-service";

export const VENTA_FORM_SECTIONS = ["general", "ubicacion", "precio", "imagenes"] as const;

const EMPTY_VALUES: Partial<VentaFormValues> = {
  nombre: "",
  slug: "",
  descripcion: "",
  tipoInmueble: "casa",
  estado: "disponible",
  departamento: "",
  ciudad: "",
  municipio: "",
  direccion: "",
  imagenes: [],
};

function toFormValues(venta: VentaDto): Partial<VentaFormValues> {
  return {
    nombre: venta.nombre,
    slug: venta.slug,
    descripcion: venta.descripcion,
    tipoInmueble: venta.tipoInmueble,
    estado: venta.estado,
    departamento: venta.departamento,
    ciudad: venta.ciudad,
    municipio: venta.municipio,
    direccion: venta.direccion ?? "",
    precio: venta.precio,
    area: venta.area ?? undefined,
    habitaciones: venta.habitaciones ?? undefined,
    banos: venta.banos ?? undefined,
    imagenes: venta.imagenes,
  };
}

function toPayload(values: VentaFormValues) {
  return {
    nombre: values.nombre,
    slug: values.slug || undefined,
    descripcion: values.descripcion,
    tipoInmueble: values.tipoInmueble,
    estado: values.estado,
    departamento: values.departamento,
    ciudad: values.ciudad,
    municipio: values.municipio,
    direccion: values.direccion || null,
    precio: values.precio,
    area: values.area ?? null,
    habitaciones: values.habitaciones ?? null,
    banos: values.banos ?? null,
    imagenes: values.imagenes,
  };
}

export function useVentaForm({ venta }: { venta?: VentaDto }) {
  const router = useRouter();
  const isEdit = Boolean(venta);

  const [isUploading, setIsUploading] = useState(false);
  const [expanded, setExpanded] = useState<Set<string | number>>(new Set(VENTA_FORM_SECTIONS));
  // En edición el slug es estable; en creación sigue al nombre hasta que se edita a mano.
  const [slugTouched, setSlugTouched] = useState(isEdit);

  const form = useForm<VentaFormValues>({
    resolver: zodResolver(ventaFormSchema),
    defaultValues: venta ? toFormValues(venta) : EMPTY_VALUES,
  });

  const onValid = async (values: VentaFormValues) => {
    if (isUploading) {
      toast.warning("Espera a que terminen de subir las imágenes");
      return;
    }

    const payload = toPayload(values);
    const result = venta
      ? await updateVentaAction({ id: venta.id, ...payload })
      : await createVentaAction(payload);

    if (result.ok) {
      toast.success(isEdit ? "Inmueble actualizado" : "Inmueble creado", {
        description: result.data.nombre,
      });
      router.push("/admin/ventas");
      router.refresh();
      return;
    }

    const { code, message, fieldErrors } = result.error;
    let mapped = false;
    for (const [field, messages] of Object.entries(fieldErrors ?? {})) {
      if (field in ventaFormSchema.shape) {
        form.setError(field as keyof VentaFormValues, { message: messages[0] });
        mapped = true;
      }
    }
    if (code === "CONFLICT") {
      form.setError("slug", { message });
      setSlugTouched(true);
      mapped = true;
    }
    if (mapped) setExpanded(new Set(VENTA_FORM_SECTIONS));

    toast.danger(isEdit ? "No se pudo actualizar el inmueble" : "No se pudo crear el inmueble", {
      description: message,
    });
  };

  const onInvalid = () => {
    setExpanded(new Set(VENTA_FORM_SECTIONS));
    toast.danger("Revisa los campos marcados", {
      description: "Hay información faltante o incorrecta en el formulario.",
    });
  };

  return {
    form,
    isEdit,
    onSubmit: form.handleSubmit(onValid, onInvalid),
    isUploading,
    setIsUploading,
    expanded,
    setExpanded,
    slugTouched,
    setSlugTouched,
  };
}
