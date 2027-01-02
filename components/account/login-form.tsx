"use client";

import { useActionState } from "react";

import { FormProblem } from "@/components/app/form-problem";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { signIn, type SignInState } from "@/lib/auth/actions";

const NOT_TRIED_YET: SignInState = { problem: null, email: "" };

export function LoginForm() {
  const [state, signInAction, isSigningIn] = useActionState(
    signIn,
    NOT_TRIED_YET,
  );

  return (
    <form action={signInAction}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            defaultValue={state.email}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
          />
        </Field>
        <FormProblem problem={state.problem} />
        <Button type="submit" disabled={isSigningIn}>
          {isSigningIn ? "Signing in…" : "Sign in"}
        </Button>
      </FieldGroup>
    </form>
  );
}
