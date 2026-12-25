import React, { useRef, useState } from "react";
import emailjs from "@emailjs/browser";

import useAlert from "../hooks/useAleart";
import Alert from "../components/Alert";
import PageTransition from "../components/PageTransition";
import { SocialIcon, ArrowUpRight } from "../components/Icons";
import { socialLinks } from "../constants";

const Contact = () => {
  const formRef = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [isLoading, setIsLoading] = useState(false);

  const { alert, showAlert, hideAlert } = useAlert();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);

    emailjs
      .send(
        import.meta.env.VITE_APP_EMAILJS_SEVICE_ID,
        import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
        {
          from_name: form.name,
          to_name: "Harsh",
          from_email: form.email,
          to_email: "harsh.work260@gmail.com",
          message: form.message,
        },
        import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
      )
      .then(() => {
        setIsLoading(false);
        showAlert({
          show: true,
          text: "Thanks, your message was sent. I'll get back to you soon.",
          type: "success",
        });

        setTimeout(() => {
          hideAlert(false);
          setForm({ name: "", email: "", message: "" });
        }, 3500);
      })
      .catch((error) => {
        setIsLoading(false);
        console.log(error);
        showAlert({
          show: true,
          text: "Something went wrong and the message wasn't sent. Please try again, or reach me on LinkedIn.",
          type: "danger",
        });
      });
  };

  // Instagram stays in the data but isn't promoted here.
  const channels = socialLinks.filter((s) => s.name !== "Instagram");
  const label = (s) => (s.name === "Contact" ? "Phone" : s.name);
  const detail = (s) =>
    s.link.startsWith("tel:")
      ? s.link.replace("tel:", "").replace(/^(\+\d{2})(\d{5})(\d+)$/, "$1 $2 $3")
      : s.link.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  return (
    <PageTransition>
      <section className="page">
        <p className="kicker text-cobalt">Contact</p>
        <h1 className="mega mt-4 text-[clamp(4rem,11vw,10.5rem)]">
          Say hello.
          <br />
          <span className="relative inline-block">
            <span className="swipe absolute inset-x-[-0.08em] bottom-[0.06em] top-[0.18em] -z-10 origin-left rotate-1 bg-tangerine" aria-hidden="true" />
            Let&apos;s talk.
          </span>
        </h1>

        <div className="mt-14 grid gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <p className="lede !text-ink/80">
              Have a question, an idea, or want to talk about something I&apos;ve built? Send a message and I&apos;ll reply by email.
            </p>

            <ul className="mt-10 flex flex-col gap-4">
              {channels.map((s, i) => (
                <li key={s.name}>
                  <a
                    href={s.link}
                    target={s.link.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-2xl border-[3px] border-ink bg-cream p-4 shadow-hard-sm transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-hard"
                  >
                    <span className={`tile grid h-11 w-11 place-items-center rounded-xl border-[3px] border-ink ${["bg-lime", "bg-cobalt text-cream", "bg-tangerine"][i % 3]}`}>
                      <SocialIcon name={s.name} className="h-5 w-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block font-extrabold uppercase tracking-wide">{label(s)}</span>
                      <span className="block font-mono text-xs font-bold text-faint">{detail(s)}</span>
                    </span>
                    <ArrowUpRight className="h-5 w-5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative isolate self-start">
            <span className="absolute -inset-3 -z-10 -rotate-2 rounded-[28px] border-[3px] border-ink bg-lime" aria-hidden="true" />
            <div className="rounded-2xl border-[3px] border-ink bg-cream p-6 shadow-hard-lg sm:p-8">
              <h2 className="font-display text-4xl uppercase leading-none">Send a message</h2>
              <form ref={formRef} className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="kicker text-ink">
                    Name
                    <input type="text" name="name" className="field normal-case tracking-normal" placeholder="Your name" autoComplete="name" required value={form.name} onChange={handleChange} />
                  </label>
                  <label className="kicker text-ink">
                    Email
                    <input type="email" name="email" className="field normal-case tracking-normal" placeholder="you@company.com" autoComplete="email" required value={form.email} onChange={handleChange} />
                  </label>
                </div>
                <label className="kicker text-ink">
                  Message
                  <textarea name="message" rows={6} className="field resize-y normal-case tracking-normal" placeholder="What would you like to talk about?" required value={form.message} onChange={handleChange} />
                </label>

                <div aria-live="polite">{alert.show && <Alert {...alert} />}</div>

                <button type="submit" className="btn-ink self-start" disabled={isLoading}>
                  {isLoading ? "Sending…" : "Send message"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export default Contact;
