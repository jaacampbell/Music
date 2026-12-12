"use client";

import { FormEvent, useState } from "react";
import styles from "./press.module.css";

export default function PressInquiryForm(): React.JSX.Element {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const payload = new FormData(form);
    const urlEncoded = new URLSearchParams();
    payload.forEach((value, key) => { if (typeof value === "string") urlEncoded.append(key, value); });
    if (urlEncoded.get("bot-field")) {
      setStatus("success");
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: urlEncoded.toString()
      });
      if (!response.ok) throw new Error("The request wasn't received. Please try again.");
      form.reset();
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "We couldn't send that inquiry. Please try again.");
    }
  }

  return (
    <form className={styles.pressForm} method="POST" name="madam3-press-inquiry" onSubmit={(event) => void submit(event)} aria-label="MADAM3 press and booking inquiry">
      <input type="hidden" name="form-name" value="madam3-press-inquiry" />
      <input type="hidden" name="source-page" value="/madam3/press" />
      <div className={styles.botField} aria-hidden="true"><label>Leave this field empty<input type="text" name="bot-field" tabIndex={-1} autoComplete="off" /></label></div>
      <div className={styles.formPair}>
        <label>Your name *<input type="text" name="name" required minLength={2} maxLength={100} autoComplete="name" placeholder="First and last name" /></label>
        <label>Work email *<input type="email" name="email" required maxLength={200} autoComplete="email" placeholder="you@publication.com" /></label>
      </div>
      <div className={styles.formPair}>
        <label>Publication / organization *<input type="text" name="organization" required maxLength={150} placeholder="Outlet, podcast or event" /></label>
        <label>Request type *<select name="request_type" defaultValue="interview" required>
          <option value="interview">Interview / podcast</option>
          <option value="press_assets">Press photos / media assets</option>
          <option value="radio">Radio / music programming</option>
          <option value="booking">Event / appearance booking</option>
          <option value="other">Other publicity inquiry</option>
        </select></label>
      </div>
      <div className={styles.formPair}>
        <label>Requested date / deadline<input type="date" name="deadline" /></label>
        <label>City / format<input type="text" name="location" maxLength={120} placeholder="Memphis / remote / New Orleans" /></label>
      </div>
      <label>Tell MISSY about the opportunity *<textarea name="message" rows={5} required minLength={12} maxLength={3000} placeholder="Introduce the story, interview format, proposed dates, audience, and any recording or usage requests." /></label>
      <p className={styles.formPrivacy}>Inquiries are saved to Out the City’s site form inbox for review. Submitting does not confirm a booking. Please don’t send confidential contracts or music files through this form.</p>
      <div className={styles.formFooter}>
        <button type="submit" disabled={status === "sending"}>{status === "sending" ? "Submitting…" : "Send press inquiry"}<span aria-hidden="true">↗</span></button>
        <span role="status" aria-live="polite" className={status === "error" ? styles.formError : styles.formStatus}>
          {status === "success" ? "Inquiry received. Your submission has been recorded for review." : status === "error" ? message : "Publicity desk · MISSY"}
        </span>
      </div>
    </form>
  );
}