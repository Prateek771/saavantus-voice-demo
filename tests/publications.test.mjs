import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { publications } from "../lib/publications.ts";

test("publications dataset contains all four founder books with clean Amazon dp URLs", () => {
  assert.equal(publications.length, 4);

  assert.deepEqual(
    publications.map((book) => ({
      fullTitle: book.fullTitle,
      publisher: book.publisher,
      publishedDate: book.publishedDate,
      amazonUrl: book.amazonUrl,
    })),
    [
      {
        fullTitle: "AWS Cloud Migration: A Modern Approach",
        publisher: "De Gruyter Brill",
        publishedDate: "Aug 16, 2025",
        amazonUrl: "https://www.amazon.in/dp/1501523783",
      },
      {
        fullTitle: "Artificial Intelligence: An In-Depth Introduction",
        publisher: "Amazon Kindle Edition",
        publishedDate: "Sep 16, 2024",
        amazonUrl: "https://www.amazon.in/dp/B0DH4KP1MT",
      },
      {
        fullTitle: "Demystifying AWS: Unleash the Power of the Cloud",
        publisher: "Amazon Kindle, Apple Books and Barnes & Noble",
        publishedDate: "Feb 15, 2024",
        amazonUrl: "https://www.amazon.in/dp/B0CVGXK73T",
      },
      {
        fullTitle: "Cloud Migration: The Definitive Guide",
        publisher: "Amazon Kindle Edition",
        publishedDate: "Oct 2, 2023",
        amazonUrl: "https://www.amazon.in/dp/B0CK555YT5",
      },
    ],
  );

  for (const book of publications) {
    const url = new URL(book.amazonUrl);
    assert.equal(url.origin, "https://www.amazon.in");
    assert.match(url.pathname, /^\/dp\/[A-Z0-9]+$/);
    assert.equal(url.search, "");
  }
});

test("Publications component and header navigation enforce accessibility and external link safety", async () => {
  const [publicationsSource, shellSource] = await Promise.all([
    readFile(
      new URL("../components/publications.tsx", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../components/shell.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(publicationsSource, /id="publications"/);
  assert.match(publicationsSource, /<ul className="publications-grid">/);
  assert.match(publicationsSource, /target="_blank"/);
  assert.match(publicationsSource, /rel="noopener noreferrer"/);
  assert.match(publicationsSource, /Buy \$\{book\.fullTitle\} on Amazon/);

  assert.match(shellSource, /#publications/);
  assert.match(shellSource, />\s*Publications\s*</);
});
