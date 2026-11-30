"use client";

import { useState } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMPTY = {
  name: "",
  email: "",
  company: "",
  jobTitle: "",
  phone: "",
  interest: "",
  message: ""
};

export default function PromoteWithUsForm() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  function field(key: keyof typeof EMPTY) {
    return {
      value: form[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm((current) => ({ ...current, [key]: event.target.value }));
        if (status !== "idle") setStatus("idle");
      }
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim()) {
      setStatus("error");
      setMessage("Tell us your name.");
      return;
    }
    if (!EMAIL_RE.test(form.email)) {
      setStatus("error");
      setMessage("Enter a valid business email address.");
      return;
    }
    if (!form.interest) {
      setStatus("error");
      setMessage("Choose the promotion option you are interested in.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, intent: "advertising" })
      });
      const payload = await response.json();

      if (!response.ok || !payload.ok) {
        setStatus("error");
        setMessage(payload.error || "We couldn't send your enquiry. Try again.");
        return;
      }

      setStatus("success");
      setMessage("Thanks — your promotion brief is with our team. We'll be in touch shortly.");
      setForm(EMPTY);
    } catch {
      setStatus("error");
      setMessage("Network error — check your connection and try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="promo-form-success" role="status">
        <span aria-hidden="true">✓</span>
        <h3>Brief received.</h3>
        <p>{message}</p>
        <button type="button" onClick={() => setStatus("idle")}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form className="promo-form" onSubmit={handleSubmit} noValidate>
      <div className="promo-form-grid">
        <label>
          <span>Full name *</span>
          <input type="text" required maxLength={120} autoComplete="name" {...field("name")} />
        </label>
        <label>
          <span>Business email *</span>
          <input type="email" required maxLength={200} autoComplete="email" {...field("email")} />
        </label>
        <label>
          <span>Company</span>
          <input type="text" maxLength={160} autoComplete="organization" {...field("company")} />
        </label>
        <label>
          <span>Job title</span>
          <input type="text" maxLength={160} autoComplete="organization-title" {...field("jobTitle")} />
        </label>
        <label>
          <span>Phone</span>
          <input type="tel" maxLength={40} autoComplete="tel" {...field("phone")} />
        </label>
        <label>
          <span>Interested in *</span>
          <select required {...field("interest")}>
            <option value="">Choose an option</option>
            <option value="Header banner">Header banner</option>
            <option value="In-article placement">In-article placement</option>
            <option value="Above-footer banner">Above-footer banner</option>
            <option value="Multi-placement campaign">Multi-placement campaign</option>
            <option value="Content or research partnership">Content or research partnership</option>
          </select>
        </label>
      </div>

      <label className="promo-form-message">
        <span>Tell us about your campaign</span>
        <textarea
          rows={5}
          maxLength={4000}
          placeholder="Audience, objective, dates, and an indicative budget — whatever you already know."
          {...field("message")}
        />
      </label>

      <button className="promo-submit" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Sending…" : "Send promotion brief"}
      </button>
      {status === "error" && <p className="promo-form-error" role="alert">{message}</p>}
      <small>By sending this form, you agree that SalesInfoPro may contact you about this enquiry.</small>
    </form>
  );
}
