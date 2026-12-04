import type { NoteBlock } from '@/lib/types';

function Gallery({ block }: { block: Extract<NoteBlock, { type: 'gallery' }> }) {
  return (
    <figure className="note-gallery-wrap">
      <div className="note-gallery" data-count={block.images.length}>
        {block.images.map((image, index) => (
          <img
            key={`${image.src}-${index}`}
            src={image.src}
            alt={image.alt}
            loading="lazy"
            decoding="async"
          />
        ))}
      </div>
      {block.caption ? (
        <figcaption dangerouslySetInnerHTML={{ __html: block.caption }} />
      ) : null}
    </figure>
  );
}

export function NoteBody({ blocks }: { blocks: NoteBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'paragraph':
            return <p key={index} dangerouslySetInnerHTML={{ __html: block.html }} />;

          case 'heading':
            return block.level === 3 ? (
              <h3 key={index}>{block.text}</h3>
            ) : (
              <h2 key={index}>{block.text}</h2>
            );

          case 'summary':
            return (
              <section className="note-summary" key={index}>
                <p className="note-summary-kicker">Before the technical details</p>
                <p className="note-summary-title">{block.title}</p>
                <p className="note-summary-lead" dangerouslySetInnerHTML={{ __html: block.html }} />
                <dl className="note-facts">
                  {block.facts.map((fact) => (
                    <div className="note-fact" key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            );

          case 'steps':
            return (
              <ol className="note-steps" key={index}>
                {block.items.map((item, itemIndex) => (
                  <li key={`${itemIndex}-${item}`}>{item}</li>
                ))}
              </ol>
            );

          case 'figure':
            return (
              <figure key={index} className={block.narrow ? 'is-narrow' : undefined}>
                <img src={block.src} alt={block.alt} loading="lazy" decoding="async" />
                {block.caption ? (
                  <figcaption dangerouslySetInnerHTML={{ __html: block.caption }} />
                ) : null}
              </figure>
            );

          case 'gallery':
            return <Gallery key={index} block={block} />;

          case 'list':
            return (
              <ul className="note-list" key={index}>
                {block.items.map((item, itemIndex) => (
                  <li key={`${itemIndex}-${item}`}>{item}</li>
                ))}
              </ul>
            );

          case 'quote':
            return <blockquote key={index} dangerouslySetInnerHTML={{ __html: block.html }} />;

          default:
            return null;
        }
      })}
    </>
  );
}
