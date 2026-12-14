"use client";

import {
  Alert,
  Button,
  Checkbox,
  FieldError,
  Input,
  Label,
  Spinner,
  TextField,
} from "@heroui/react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Controller } from "react-hook-form";
import { MIN_CUSTOMER_PASSWORD_LENGTH } from "@/server/presentation/validators/auth-schema";
import { useRegisterForm } from "../hooks/use-register-form";

interface RegisterFormProps {
  next?: string;
}

export function RegisterForm({ next }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const { form, formError, onSubmit } = useRegisterForm(next);
  const { control, register, formState } = form;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {formError ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>No pudimos crear tu cuenta</Alert.Title>
            <Alert.Description>{formError}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            name={field.name}
            autoComplete="name"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            isInvalid={fieldState.invalid}
            validationBehavior="aria"
            isRequired
            className="w-full"
          >
            <Label>Nombre</Label>
            <Input placeholder="Tu nombre completo" />
            <FieldError>{fieldState.error?.message}</FieldError>
          </TextField>
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            name={field.name}
            type="email"
            autoComplete="email"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            isInvalid={fieldState.invalid}
            validationBehavior="aria"
            isRequired
            className="w-full"
          >
            <Label>Correo electrónico</Label>
            <Input placeholder="tucorreo@ejemplo.com" />
            <FieldError>{fieldState.error?.message}</FieldError>
          </TextField>
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            name={field.name}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            isInvalid={fieldState.invalid}
            validationBehavior="aria"
            isRequired
            className="w-full"
          >
            <Label>Contraseña</Label>
            <div className="relative">
              <Input placeholder="••••••••" className="w-full pr-11" />
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                onPress={() => setShowPassword((visible) => !visible)}
                className="absolute top-1/2 right-1.5 -translate-y-1/2"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>
            {!fieldState.error ? (
              <p className="text-xs text-muted">
                Mínimo {MIN_CUSTOMER_PASSWORD_LENGTH} caracteres.
              </p>
            ) : null}
            <FieldError>{fieldState.error?.message}</FieldError>
          </TextField>
        )}
      />

      <Controller
        control={control}
        name="acceptTerms"
        render={({ field, fieldState }) => (
          <div className="flex flex-col gap-1.5">
            <Checkbox
              isSelected={field.value}
              onChange={field.onChange}
              isInvalid={fieldState.invalid}
              name={field.name}
            >
              <Checkbox.Content>
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <span className="text-sm">
                  Acepto los{" "}
                  <Link href="/legal/terminos" target="_blank" className="underline underline-offset-2">
                    términos y condiciones
                  </Link>{" "}
                  y la{" "}
                  <Link href="/legal/privacidad" target="_blank" className="underline underline-offset-2">
                    política de privacidad
                  </Link>
                  .
                </span>
              </Checkbox.Content>
            </Checkbox>
            {fieldState.error ? (
              <p role="alert" className="pl-7 text-xs text-danger">
                {fieldState.error.message}
              </p>
            ) : null}
          </div>
        )}
      />

      {/* Campo trampa anti-spam: oculto para personas, los bots suelen llenarlo. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          No llenar este campo
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <Button type="submit" fullWidth isPending={formState.isSubmitting} className="rounded-full">
        {({ isPending }) => (
          <>
            {isPending ? <Spinner color="current" size="sm" /> : null}
            Crear cuenta gratis
          </>
        )}
      </Button>
    </form>
  );
}
