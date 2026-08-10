const fs = require("node:fs");
const path = require("node:path");

const sitePath = path.join(__dirname, "index.html");
const sourcePath = path.join(__dirname, "..", "dist", "update", "index.html");
const source = fs.readFileSync(sourcePath, "utf8");
const site = fs.readFileSync(sitePath, "utf8");

const contentStart = source.indexOf('<div class="theme-default-content content__default">');
const contentEnd = source.indexOf('<footer class="page-edit">', contentStart);

if (contentStart < 0 || contentEnd < 0) {
  throw new Error("Unable to locate the rendered update history.");
}

const content = source.slice(contentStart, contentEnd).replace(/\s*<\/div>\s*$/, "");
const headingPattern = /<h[23][^>]*><a[^>]*class="header-anchor"[^>]*>#<\/a>\s*(20\d{2}年\d{1,2}月\d{1,2}日)<\/h[23]>/g;
const headings = [...content.matchAll(headingPattern)];

if (headings.length !== 244) {
  throw new Error(`Expected 244 dated updates, found ${headings.length}.`);
}

function cleanUpdateContent(value) {
  return value
    .replace(/<p>\s*<img\b[^>]*>\s*<\/p>/g, "")
    .replace(/<img\b[^>]*>/g, "")
    .replace(/<svg\b[\s\S]*?<\/svg>/g, "")
    .replace(/<span class="sr-only">[\s\S]*?<\/span>/g, "")
    .replace(/<span\b[^>]*>/g, "")
    .replace(/<\/span>/g, "")
    .replace(/<a\b[^>]*>/g, "")
    .replace(/<\/a>/g, "")
    .replace(/<p>\s*<\/p>/g, "")
    .trim();
}

function toIsoDate(value) {
  const match = value.match(/(20\d{2})年(\d{1,2})月(\d{1,2})日/);
  return `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
}

const updates = headings.map((heading, index) => {
  const date = heading[1];
  const nextHeading = headings[index + 1];
  const body = content.slice(heading.index + heading[0].length, nextHeading?.index ?? content.length);

  return {
    year: date.slice(0, 4),
    date,
    isoDate: toIsoDate(date),
    body: cleanUpdateContent(body),
  };
});

const years = [...new Set(updates.map((update) => update.year))];
const history = years
  .map((year, yearIndex) => {
    const yearUpdates = updates.filter((update) => update.year === year);
    const entries = yearUpdates
      .map(
        (update) => `          <article class="update-entry">
            <time class="update-date" datetime="${update.isoDate}">${update.date}</time>
            <div class="update-copy">${update.body}</div>
          </article>`,
      )
      .join("\n");

    return `      <details class="history-year" name="history"${yearIndex === 0 ? " open" : ""}>
        <summary>
          <span class="history-year-label">${year}年</span>
          <span class="history-count" aria-hidden="true">${String(yearUpdates.length).padStart(2, "0")}</span>
        </summary>
        <div class="history-track">
${entries}
        </div>
      </details>`;
  })
  .join("\n");

const output = site.replace(
  /\s*<!-- HISTORY:START -->[\s\S]*?<!-- HISTORY:END -->/,
  `\n          <!-- HISTORY:START -->\n${history}\n          <!-- HISTORY:END -->`,
);

fs.writeFileSync(sitePath, output, "utf8");
console.log(`Rendered ${updates.length} updates across ${years.length} years.`);
