'use client';

import { useState, type FormEvent } from 'react';

const projectTypes = [
  'Bug Bounty / VAPT',
  'Security Audit',
  'CTF Collaboration',
  'Internship / Role',
  'Something else',
];
const endpoint = process.env.NEXT_PUBLIC_FORM_EMAIL;
const statusOptions = ['', 'Bug Bounty', 'Internship', 'Full-time / Contract', 'CTF Team', 'Other'];

type Status = 'idle' | 'sending' | 'ok' | 'error';

export function ContactForm() {
  const [types, setTypes] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const toggleType = (type: string) => {
    setTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type],
    );
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    if (String(data.get('_gotcha') ?? '').trim()) {
      setStatus('ok');
      return;
    }

    const payload: Record<string, FormDataEntryValue | string> = Object.fromEntries(data.entries());
    payload.projectTypes = types.join(', ') || 'Not specified';
    payload._subject = 'New security enquiry — Syed Abdul Kadar';

    setStatus('sending');
    setError('');

    try {
      if (endpoint) {
        const response = await fetch(`https://formsubmit.co/ajax/${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(`The form service returned ${response.status}.`);
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 700));
      }
      setStatus('ok');
      form.reset();
      setTypes([]);
    } catch (caught) {
      setStatus('error');
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please email instead.');
    }
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" name="name" required autoComplete="name" placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
          />
        </div>
      </div>

      <div className="field">
        <span className="field-label">What do you need?</span>
        <div className="chips" role="group" aria-label="Project type">
          {projectTypes.map((type) => (
            <button
              key={type}
              type="button"
              className={`chip${types.includes(type) ? ' is-on' : ''}`}
              aria-pressed={types.includes(type)}
              onClick={() => toggleType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="contact-budget">Engagement</label>
          <select id="contact-budget" name="engagement" defaultValue="">
            {statusOptions.map((option) => (
              <option key={option || 'empty'} value={option}>
                {option || 'Select an option'}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="contact-timeline">Timeline</label>
          <input id="contact-timeline" name="timeline" placeholder="e.g. Immediate / Q2 2026" />
        </div>
      </div>

      <div className="field">
        <label htmlFor="contact-message">Details</label>
        <textarea
          id="contact-message"
          name="message"
          required
          placeholder="Share the scope, disclosure context, or opportunity details."
        />
      </div>

      <div className="form-honeypot" aria-hidden="true">
        <label htmlFor="contact-gotcha">Leave this field empty</label>
        <input id="contact-gotcha" name="_gotcha" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'ok' ? (
        <p className="form-status form-status--ok" role="status">
          {endpoint
            ? 'Thanks — your message is on its way. I usually reply within two working days.'
            : 'Thanks — the form works. This is a demo build, so no email was sent. Write to syedabdulkadar8@gmail.com to reach me directly.'}
        </p>
      ) : null}

      {status === 'error' ? (
        <p className="form-status form-status--error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="form-foot">
        <p className="form-note">
          No newsletters, no CRM sequence. A reply comes from a person, usually within two working
          days.
        </p>
        <button type="submit" className="button button--solid" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send enquiry'}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </form>
  );
}
