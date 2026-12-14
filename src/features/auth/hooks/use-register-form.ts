"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { registerFormSchema, type RegisterFormValues } from "../schemas/register-schema";
import { register } from "../services/auth-service";

const FIELDS = ["name", "email", "password", "acceptTerms"] as const;

export function useRegisterForm(next?: string) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: "", email: "", password: "", acceptTerms: false, website: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);

    const result = await register(values, next);

    if (result.ok) {
      router.replace(result.data.redirectTo);
      router.refresh();
      return;
    }

    for (const [field, messages] of Object.entries(result.error.fieldErrors ?? {})) {
      if ((FIELDS as readonly string[]).includes(field)) {
        form.setError(field as (typeof FIELDS)[number], { message: messages[0] });
      }
    }
    setFormError(result.error.message);
  });

  return { form, formError, onSubmit };
}
