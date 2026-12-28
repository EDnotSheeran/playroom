import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gamesDirectory = path.join(projectRoot, "public", "games");
const outputDirectory = path.join(projectRoot, "src", "data");
const outputFile = path.join(outputDirectory, "games.json");

const imageFor = (directory, baseName) => {
  for (const extension of ["svg", "png"]) {
    const candidate = path.join(directory, baseName + "." + extension);
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return "/games/" + path.basename(directory) + "/" + baseName + "." + extension;
    }
  }
  return null;
};

const readAchievements = (directory, slug) => {
  const manifestFile = path.join(directory, "achievements.json");
  if (!existsSync(manifestFile) || !statSync(manifestFile).isFile()) {
    return undefined;
  }

  try {
    const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
    if (!Array.isArray(manifest)) {
      throw new Error("Expected an array of achievement definitions.");
    }

    const validAchievements = manifest.filter((item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.title === "string" &&
      typeof item.description === "string" &&
      Number.isFinite(item.target) &&
      item.target > 0
    );

    if (validAchievements.length !== manifest.length) {
      console.warn("Some invalid achievement definitions were ignored for \"" + slug + "\".");
    }
    return validAchievements;
  } catch (error) {
    console.warn("Skipping achievement manifest for \"" + slug + "\": " + error.message);
    return undefined;
  }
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
      console.warn("Skipping \"" + entry.name + "\": missing index.html");
      return null;
    }

    const achievements = readAchievements(directory, entry.name);

    return {
      slug: entry.name,
      title: titleFromSlug(entry.name),
      entryPoint: "/games/" + entry.name + "/index.html",
      cover: imageFor(directory, "cover"),
      icon: imageFor(directory, "icon"),
      ...(achievements ? { achievements } : {}),
    };
  })
  .filter(Boolean)
  .sort((first, second) => first.title.localeCompare(second.title));

writeFileSync(outputFile, JSON.stringify(games, null, 2) + "\n");
console.log("Discovered " + games.length + " game(s).");
