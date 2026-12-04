import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="not-found">
      <div>
        <p className="meta">404 · Page not found</p>
        <h1>Lost.</h1>
        <p>
          This page has moved, been renamed, or never existed. The work, the field notes and the
          contact form are all still where they should be.
        </p>
        <Link className="button button--solid" href="/">
          Back home <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
