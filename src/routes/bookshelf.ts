import { html } from "remix/html-template";
import { layout } from "../utils/layout";

export default function bookshelf(
  collections: { title: string; books: { title: string; author: string }[] }[],
) {
  return layout(
    html`
      <h1>Bookshelf</h1>
      ${collections
        .filter((collection) => collection.books.length > 0)
        .map((collection) => {
          return html`
            <section>
              <h2>${collection.title}</h2>
              <ol reversed="reversed">
                ${collection.books.map(
                  (book) => html`<li>
                    ${book.title}
                    <small><span class="visually-hidden">by</span> ${book.author}</small>
                  </li>`,
                )}
              </ol>
            </section>
          `;
        })}
    `,
    {
      title: "Bookshelf",
      theme: "bookshelf",
      description: "Books August Skare is reading and has read, by year.",
      header: html`<a href="/" class="title">August Skare</a>`,
    },
  );
}
