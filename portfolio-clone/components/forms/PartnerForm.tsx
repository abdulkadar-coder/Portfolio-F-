'use client';

import { useState, type FormEvent } from 'react';

const partnershipTypes = [
  'Referral',
  'White-label build',
  'Design partner',
  'Technology partner',
  'Something else',
];
const endpoint = process.env.NEXT_PUBLIC_FORM_EMAIL;

type Status = 'idle' | 'sending' | 'ok' | 'error';

export function PartnerForm() {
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
    payload.partnershipTypes = types.join(', ') || 'Not specified';
    payload._subject = 'New partnership enquiry — Syed Abdul Kadar';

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
          <label htmlFor="partner-name">Name</label>
          <input id="partner-name" name="name" required autoComplete="name" placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor="partner-company">Company</label>
          <input
            id="partner-company"
            name="company"
            autoComplete="organization"
            placeholder="Studio or company"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="partner-email">Email</label>
        <input
          id="partner-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@studio.com"
        />
      </div>

      <div className="field">
        <span className="field-label">How would we work together?</span>
        <div className="chips" role="group" aria-label="Partnership type">
          {partnershipTypes.map((type) => (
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

      <div className="field">
        <label htmlFor="partner-message">A little context</label>
        <textarea
          id="partner-message"
          name="message"
          required
          placeholder="What you do, the work you would like to hand over, and what a good partnership looks like."
        />
      </div>

      <div className="form-honeypot" aria-hidden="true">
        <label htmlFor="partner-gotcha">Leave this field empty</label>
        <input id="partner-gotcha" name="_gotcha" tabIndex={-1} autoComplete="off" />
      </div>

      {status === 'ok' ? (
        <p className="form-status form-status--ok" role="status">
          {endpoint
            ? 'Thanks — your note is on its way. I usually reply within two working days.'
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
          Good fits: studios with more work than capacity, teams that need a senior build partner,
          and founders shipping their first serious product.
        </p>
        <button type="submit" className="button button--solid" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Start a conversation'}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </form>
  );
}
