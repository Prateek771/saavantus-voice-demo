import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { publications } from "../lib/publications.ts";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("publications dataset has four books with clean Amazon dp URLs and covers", async () => {
  assert.equal(publications.length, 4);
  assert.deepEqual(
    publications.map((book) => book.amazonUrl),
    [
      "https://www.amazon.in/dp/1501523783",
      "https://www.amazon.in/dp/B0DH4KP1MT",
      "https://www.amazon.in/dp/B0CVGXK73T",
      "https://www.amazon.in/dp/B0CK555YT5",
    ],
  );

  for (const book of publications) {
    const url = new URL(book.amazonUrl);
    assert.equal(url.origin, "https://www.amazon.in");
    assert.match(url.pathname, /^\/dp\/[A-Z0-9]+$/);
    assert.equal(url.search, "");
    assert.ok(book.tagline && book.summary && book.formats.length > 0);
    assert.ok(book.cover.width > 0 && book.cover.height > 0);
    await access(new URL(`../public${book.cover.src}`, import.meta.url));
  }
});

test("/publications page is accessible, external links are safe, home has no section", async () => {
  const [page, shell, home] = await Promise.all([
    read("../app/publications/page.tsx"),
    read("../components/shell.tsx"),
    read("../app/page.tsx"),
  ]);

  assert.match(page, /target="_blank"/);
  assert.match(page, /rel="noopener noreferrer"/);
  assert.match(page, /Buy \$\{book\.fullTitle\} on Amazon/);
  assert.match(page, /Cover of \$\{book\.fullTitle\}/);
  assert.match(page, /title: "Publications"/);

  assert.doesNotMatch(shell, /#publications/);
  assert.equal(shell.match(/href="\/publications"/g)?.length, 2);
  assert.match(shell, /aria-current=\{path === "\/publications"/);

  assert.doesNotMatch(home, /Publications|publications/);
});
