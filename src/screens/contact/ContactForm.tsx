"use client";

import { useId, useState } from "react";
import { Autocomplete } from "@base-ui/react/autocomplete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send, CheckCircle2, AlertCircle, Loader2, ChevronDown } from "lucide-react";
import { sendInquiry } from "@/lib/api/contact";
import { useSite } from "@/contexts/SiteContext";

const fieldClass =
  "w-full border border-neutral-300 bg-transparent p-2.5 font-sans text-sm focus:border-black";

export const ContactForm = () => {
  const { site } = useSite();
  const c = site?.contact;
  const formId = useId();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [showAllTopics, setShowAllTopics] = useState(false);

  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSimulated, setIsSimulated] = useState(false);

  const quickSubjects = [...new Set(c?.quickSubjects)].filter(Boolean);
  const { contains } = Autocomplete.useFilter();
  const visibleTopics = showAllTopics
    ? quickSubjects
    : quickSubjects.filter((topic) => contains(topic, subject.trim()));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) {
      setErrorMessage("Please complete all required fields.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setErrorMessage("");

    try {
      const data = await sendInquiry({ name, email, subject, message });
      setIsSimulated(Boolean(data.simulated));
      setStatus("success");
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to dispatch email. Please try again.";
      setErrorMessage(errorMsg);
      setStatus("error");
    }
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setTopicsOpen(false);
    setShowAllTopics(false);
    setStatus("idle");
  };

  if (status === "success") {
    return (
      <div className="space-y-4 py-12 text-center">
        <div className="flex justify-center">
          <CheckCircle2 className="h-12 w-12 text-black" />
        </div>
        <div className="space-y-2">
          <h3 className="font-sans text-xl font-bold tracking-tight text-black uppercase">
            {c?.successTitle || "Message Sent"}
          </h3>
          <p className="font-editorial-body mx-auto max-w-md text-base text-neutral-700">
            {c?.successMessage || "Thank you for reaching out. Your message has been received."}
          </p>
          {isSimulated && (
            <div className="mt-4 border border-neutral-200 p-3 text-left font-mono text-[11px] text-neutral-500">
              Simulated dispatch mode: configure <code>RESEND_API_KEY</code> on the server for live
              email delivery.
            </div>
          )}
        </div>
        <div className="pt-4">
          <Button onClick={handleReset} variant="default" className="font-mono text-xs uppercase">
            {c?.sendAnotherButton || "Send Another Message"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <h3 className="font-sans text-lg font-bold tracking-tight text-black uppercase">
          {c?.formTitle || "Send a Message"}
        </h3>
        <p className="font-editorial-body text-xs text-neutral-600">
          {c?.formSubtitle || "Share your project scope or inquiry details."}
        </p>
      </div>

      {status === "error" && errorMessage && (
        <div className="flex items-start space-x-2 border border-black/30 p-3 font-mono text-xs text-neutral-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-black" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="space-y-1">
        <label
          htmlFor={`${formId}-name`}
          className="block font-mono text-[10px] font-semibold tracking-widest text-neutral-700 uppercase"
        >
          {c?.nameLabel || "Full Name"} *
        </label>
        <Input
          id={`${formId}-name`}
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={c?.namePlaceholder || "Your name"}
          className={fieldClass}
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${formId}-email`}
          className="block font-mono text-[10px] font-semibold tracking-widest text-neutral-700 uppercase"
        >
          {c?.emailFieldLabel || "Email Address"} *
        </label>
        <Input
          id={`${formId}-email`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={c?.emailPlaceholder || "you@example.com"}
          className={fieldClass}
        />
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${formId}-subject`}
          className="block font-mono text-[10px] font-semibold tracking-widest text-neutral-700 uppercase"
        >
          {c?.subjectLabel || "Subject"} *
        </label>
        {quickSubjects.length ? (
          <Autocomplete.Root
            id={`${formId}-subject`}
            items={quickSubjects}
            filteredItems={visibleTopics}
            open={topicsOpen && visibleTopics.length > 0}
            onOpenChange={(open, details) => {
              setTopicsOpen(open);
              setShowAllTopics(open && details.reason === "trigger-press");
            }}
            value={subject}
            onValueChange={(value, details) => {
              setSubject(value);
              if (details.reason === "input-change") setShowAllTopics(false);
            }}
            required
          >
            <Autocomplete.InputGroup className="relative">
              <Autocomplete.Input
                render={<Input />}
                placeholder={c?.subjectPlaceholder || "Subject"}
                className={`${fieldClass} pe-11`}
              />
              <Autocomplete.Trigger
                aria-label={c?.topicLabel || "Select topic"}
                className="absolute inset-y-px end-px grid w-10 cursor-pointer place-items-center border-s border-neutral-300 text-neutral-600 hover:text-black focus-visible:outline focus-visible:outline-black data-popup-open:text-black [&[data-popup-open]>svg]:rotate-180"
              >
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 transition-transform motion-reduce:transition-none"
                />
              </Autocomplete.Trigger>
            </Autocomplete.InputGroup>
            <Autocomplete.Portal>
              <Autocomplete.Positioner sideOffset={4} className="z-50 w-[var(--anchor-width)]">
                <Autocomplete.Popup className="border border-neutral-300 bg-[#F7F7F5] shadow-sm">
                  <Autocomplete.List className="max-h-[min(15rem,var(--available-height))] overflow-y-auto p-1">
                    {(topic: string) => (
                      <Autocomplete.Item
                        key={topic}
                        value={topic}
                        className="cursor-pointer px-2.5 py-2 font-sans text-sm text-neutral-800 outline-none data-highlighted:bg-neutral-200 data-highlighted:text-black"
                      >
                        {topic}
                      </Autocomplete.Item>
                    )}
                  </Autocomplete.List>
                </Autocomplete.Popup>
              </Autocomplete.Positioner>
            </Autocomplete.Portal>
          </Autocomplete.Root>
        ) : (
          <Input
            id={`${formId}-subject`}
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={c?.subjectPlaceholder || "Subject"}
            className={fieldClass}
          />
        )}
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`${formId}-message`}
          className="block font-mono text-[10px] font-semibold tracking-widest text-neutral-700 uppercase"
        >
          {c?.messageLabel || "Message"} *
        </label>
        <Textarea
          id={`${formId}-message`}
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={c?.messagePlaceholder || "Write your message..."}
          className="font-editorial-body w-full resize-y border border-neutral-300 bg-transparent p-2.5 text-sm focus:border-black"
        />
      </div>

      <div className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row">
        <div className="font-mono text-[10px] text-neutral-500">
          {c?.poweredBy || "Delivered via Resend"}
        </div>

        <Button
          type="submit"
          disabled={status === "loading"}
          className="flex w-full items-center justify-center gap-2 px-8 font-mono text-xs uppercase sm:w-auto"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>{c?.sendingButton || "Sending..."}</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>{c?.submitButton || "Send Message"}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
};
