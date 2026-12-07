"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { adminApi } from "@/lib/admin/client";
import { useSave } from "./resource";
import { Button, Field, Notice, TextInput } from "./ui";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { errors, failure, saving, save } = useSave();

  async function submit(event: FormEvent) {
    event.preventDefault();
    const user = await save(() => adminApi.post("/login", { email, password }));
    if (user) router.replace("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-line bg-white p-8" noValidate>
        <div className="text-center">
          <p className="font-serif text-2xl font-medium tracking-[0.3em]">{siteConfig.name}</p>
          <h1 className="mt-2 text-sm text-muted">Sign in to the admin</h1>
        </div>
        {failure && !errors.email && !errors.password && <Notice>{failure}</Notice>}
        <Field label="Email" htmlFor="email" error={errors.email}>
          <TextInput
            id="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            invalid={Boolean(errors.email)}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password}>
          <TextInput
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            invalid={Boolean(errors.password)}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        <Button type="submit" busy={saving}>
          Sign in
        </Button>
      </form>
    </div>
  );
}
