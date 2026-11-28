import { publications } from "@/lib/publications";
import { Icon } from "@/components/ui";

export function Publications() {
  return (
    <section
      id="publications"
      className="home-publications"
      aria-labelledby="publications-title"
    >
      <div className="container">
        <div className="home-section-heading" data-reveal>
          <h2 id="publications-title">
            Published work on
            <br />
            <em>AWS and AI.</em>
          </h2>
          <p>
            Books by founder Mukesh Kumar Das covering cloud migration strategy,
            hands-on AWS engineering and foundational artificial intelligence.
          </p>
        </div>

        <ul className="publications-grid">
          {publications.map((book) => (
            <li key={book.id} className="publication-item" data-reveal>
              <article className="publication-card">
                <div
                  className={`publication-cover publication-cover--${book.coverTone}`}
                  aria-hidden="true"
                >
                  <div className="publication-cover-top">
                    <span>{book.topic}</span>
                    <span>{book.year}</span>
                  </div>
                  <div className="publication-cover-rule" />
                  <div className="publication-cover-body">
                    <p className="publication-cover-title">{book.title}</p>
                    {book.subtitle ? (
                      <p className="publication-cover-subtitle">
                        {book.subtitle}
                      </p>
                    ) : null}
                  </div>
                  <div className="publication-cover-footer">
                    <span>Mukesh Kumar Das</span>
                    <span>{book.editionLabel}</span>
                  </div>
                </div>

                <div className="publication-details">
                  <p className="publication-meta">
                    {book.publisher} · {book.publishedDate}
                  </p>
                  <h3>{book.fullTitle}</h3>
                  {book.description ? (
                    <p className="publication-description">
                      {book.description}
                    </p>
                  ) : null}
                  <a
                    className="text-link publication-link"
                    href={book.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Buy ${book.fullTitle} on Amazon`}
                  >
                    Buy on Amazon <Icon name="external" size={16} />
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
