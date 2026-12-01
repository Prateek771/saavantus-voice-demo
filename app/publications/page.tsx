import Image from "next/image";
import { Icon } from "@/components/ui";
import { publications } from "@/lib/publications";
import "@/app/publications.css";

export const metadata = {
  title: "Publications",
  description:
    "Books by Saavantus Excellence founder Mukesh Kumar Das on AWS cloud migration, hands-on AWS and artificial intelligence. Buy on Amazon.",
};

const AUTHOR = "Mukesh Kumar Das";

export default function Publications() {
  return (
    <section className="container publications-page">
      <header className="publications-intro">
        <h1>Published work on AWS and AI.</h1>
        <p>
          Books by founder {AUTHOR} covering cloud migration strategy, hands-on
          AWS engineering and foundational artificial intelligence.
        </p>
      </header>
      <ul className="publications-list">
        {publications.map((book, index) => (
          <li key={book.id}>
            <article className="publication-row">
              <figure className="publication-cover">
                <Image
                  src={book.cover.src}
                  width={book.cover.width}
                  height={book.cover.height}
                  sizes="(max-width: 640px) 70vw, 260px"
                  alt={`Cover of ${book.fullTitle}`}
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </figure>
              <div className="publication-details">
                <h2>{book.fullTitle}</h2>
                <p className="publication-author">By {AUTHOR}</p>
                <p className="publication-meta">
                  {book.publisher} · {book.publishedDate}
                </p>
                <p className="publication-formats">
                  {book.formats.join(" · ")}
                </p>
                <p className="publication-tagline">{book.tagline}</p>
                <p className="publication-summary">{book.summary}</p>
                {book.pages || book.isbn ? (
                  <dl className="publication-facts">
                    {book.pages ? (
                      <div>
                        <dt>Pages</dt>
                        <dd>{book.pages}</dd>
                      </div>
                    ) : null}
                    {book.isbn ? (
                      <div>
                        <dt>ISBN</dt>
                        <dd>{book.isbn}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
                <a
                  className="button"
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
    </section>
  );
}
