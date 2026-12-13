import { html, type SafeHtml } from "remix/html-template";

const DEFAULT_DESCRIPTION = "August Skare, frontend developer living in Tromsø, Norway.";

export function layout(
  children: SafeHtml,
  options: { title?: string; description?: string; header?: SafeHtml } = {},
): SafeHtml {
  const { title, description = DEFAULT_DESCRIPTION, header } = options;
  return html`<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <meta name="description" content="${description}" />
        <title>${title ? `${title} — August Skare` : "August Skare"}</title>
        <link rel="preload" href="/hubot.woff2" as="font" type="font/woff2" crossorigin />
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body>
        ${header ? html`<header>${header}</header>` : ""}
        <main>${children}</main>

        <footer>
          <nav aria-label="Site">
            <ul>
              <li><a href="/bookshelf">/bookshelf</a></li>
            </ul>
          </nav>
        </footer>
      </body>
    </html> `;
}
