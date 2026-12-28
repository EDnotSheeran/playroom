import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gamesDirectory = path.join(projectRoot, "public", "games");
const outputDirectory = path.join(projectRoot, "src", "data");
const outputFile = path.join(outputDirectory, "games.json");

const imageFor = (directory, baseName) => {
  for (const extension of ["svg", "png"]) {
    const candidate = path.join(directory, `${baseName}.${extension}`);
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return `/games/${path.basename(directory)}/${baseName}.${extension}`;
    }
  }
  return null;
};

const titleFromSlug = (slug) =>
  slug
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

mkdirSync(gamesDirectory, { recursive: true });
mkdirSync(outputDirectory, { recursive: true });

const games = readdirSync(gamesDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "shared")
  .filter((entry) => /^[a-z0-9][a-z0-9_-]*$/i.test(entry.name))
  .map((entry) => {
    const directory = path.join(gamesDirectory, entry.name);
    const entryPoint = path.join(directory, "index.html");

    if (!existsSync(entryPoint) || !statSync(entryPoint).isFile()) {
      console.warn(`Skipping "${entry.name}": missing index.html`);
      return null;
    }

    return {
      slug: entry.name,
      title: titleFromSlug(entry.name),
      entryPoint: `/games/${entry.name}/index.html`,
      cover: imageFor(directory, "cover"),
      icon: imageFor(directory, "icon"),
    };
  })
  .filter(Boolean)
  .sort((first, second) => first.title.localeCompare(second.title));

writeFileSync(outputFile, `${JSON.stringify(games, null, 2)}\n`);
console.log(`Discovered ${games.length} game(s).`);
