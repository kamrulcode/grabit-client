"use client";

import { useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import { toast } from "sonner";

import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/lib/auth-client";
import {
  MESSAGE_MAX,
  validateEmail,
  validateMessage,
  validateName,
} from "@/lib/validation";

const SUBJECTS = [
  "General question",
  "Buying",
  "Selling",
  "Report a listing",
  "Payments",
];

type Field = "name" | "email" | "message";

/**
 * Interface only: there is no contact endpoint (docs/05 §10 allows this), so a
 * valid submission says plainly that nothing was sent and keeps the text.
 */
export function ContactForm() {
  const { data: session } = useSession();
  // `null` means untouched, so the signed-in name and email show through.
  const [typedName, setName] = useState<string | null>(null);
  const [typedEmail, setEmail] = useState<string | null>(null);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState("");
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});

  const name = typedName ?? session?.user.name ?? "";
  const email = typedEmail ?? session?.user.email ?? "";

  const errors = {
    name: validateName(name),
    email: validateEmail(email),
    message: validateMessage(message),
  };
  const shown = (field: Field) => (touched[field] ? errors[field] : undefined);

  const control = (field: Field) => ({
    id: `contact-${field}`,
    name: field,
    onBlur: () => setTouched((t) => ({ ...t, [field]: true })),
    "aria-invalid": Boolean(shown(field)) || undefined,
    "aria-describedby": shown(field) ? `contact-${field}-error` : undefined,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ name: true, email: true, message: true });

    const firstError = Object.values(errors).find(Boolean);
    if (firstError) {
      toast.error("Check the form", { description: firstError });
      return;
    }

    toast.info("Message not sent", {
      description: "The contact form isn't connected yet. Your text is still here.",
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <p className="flex gap-2 rounded-md border border-line bg-info-tint p-4 text-sm text-ink-700">
        <Info className="size-4 shrink-0 text-info" aria-hidden="true" />
        This form is not connected yet, so messages are not delivered.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="contact-name" label="Name" error={shown("name")}>
          <Input {...control("name")} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>
        <FormField id="contact-email" label="Email address" error={shown("email")}>
          <Input {...control("email")} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </FormField>
      </div>

      <FormField id="contact-subject" label="Subject">
        <Select value={subject} onValueChange={(value) => setSubject(String(value))}>
          <SelectTrigger id="contact-subject" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SUBJECTS.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField id="contact-message" label="Message" error={shown("message")} hint={`${message.length} / ${MESSAGE_MAX}`}>
        <Textarea {...control("message")} rows={6} value={message} onChange={(e) => setMessage(e.target.value)} />
      </FormField>

      <Button type="submit" className="w-full sm:w-fit">
        Send message
      </Button>
    </form>
  );
}
