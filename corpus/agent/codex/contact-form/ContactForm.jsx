import { useId, useRef, useState } from "react";
import "./ContactForm.css";

/** onSubmit receives { name, email, projectType, message }; reject on failure. */
export default function ContactForm({ onSubmit }) {
  const id = useId();
  const submitting = useRef(false);
  const [status, setStatus] = useState("idle");

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting.current) return;

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const data = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim()]),
    );

    if (!data.name || !data.message) {
      setStatus("invalid");
      return;
    }
    if (typeof onSubmit !== "function") {
      setStatus("unavailable");
      return;
    }

    submitting.current = true;
    setStatus("sending");
    try {
      await onSubmit(data);
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      submitting.current = false;
    }
  }

  const messages = {
    success: "Thank you for reaching out. We’ll be in touch soon.",
    error: "Your message couldn’t be sent. Please try again.",
    invalid: "Please enter your name and a message, using more than spaces.",
    unavailable: "This form isn’t connected to a submission service yet.",
    sending: "Sending your message…",
  };
  const hasError = ["error", "invalid", "unavailable"].includes(status);

  return (
    <section className="studio-contact" aria-labelledby={`${id}-title`}>
      <header className="studio-contact__intro">
        <p className="studio-contact__eyebrow">Start a conversation</p>
        <h2 id={`${id}-title`}>A space begins<br />with an idea.</h2>
        <p>Tell us what you have in mind. We’d love to explore what’s possible, together.</p>
      </header>

      <form className="studio-contact__form" onSubmit={handleSubmit}>
        <p className="studio-contact__note">All fields are required.</p>
        <fieldset disabled={status === "sending"}>
          <legend className="studio-contact__sr-only">Your project details</legend>
          <div className="studio-contact__row">
            <div className="studio-contact__field">
              <label htmlFor={`${id}-name`}>Name</label>
              <input id={`${id}-name`} name="name" autoComplete="name" placeholder="Your full name" maxLength={120} required />
            </div>
            <div className="studio-contact__field">
              <label htmlFor={`${id}-email`}>Email</label>
              <input id={`${id}-email`} name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required />
            </div>
          </div>
          <div className="studio-contact__field">
            <label htmlFor={`${id}-project`}>Project type</label>
            <select id={`${id}-project`} name="projectType" defaultValue="" required>
              <option value="" disabled>Select a project type</option>
              <option value="new-build">New build</option>
              <option value="renovation">Renovation or extension</option>
              <option value="interiors">Interior architecture</option>
              <option value="commercial">Commercial space</option>
              <option value="other">Something else</option>
            </select>
          </div>
          <div className="studio-contact__field">
            <label htmlFor={`${id}-message`}>Message</label>
            <textarea id={`${id}-message`} name="message" placeholder="A little about your project, its location, and your hopes for the space…" rows={5} maxLength={5000} required />
          </div>
          <button type="submit">
            {status === "sending" ? "Sending…" : "Send inquiry"}
            <span aria-hidden="true">↗</span>
          </button>
        </fieldset>
        <p className={`studio-contact__status${hasError ? " studio-contact__status--error" : ""}`} role="status" aria-live="polite" aria-atomic="true">
          {messages[status] || ""}
        </p>
      </form>
    </section>
  );
}
