import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

function parseFrontmatter(markdown, location) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  if (!match) {
    throw new Error(`Skill is missing frontmatter: ${location}`);
  }

  const metadata = {};

  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    metadata[key] = value.replace(/^"(.*)"$/, "$1");
  }

  return {
    metadata,
    body: match[2].trim(),
  };
}

export function loadSkill(name) {
  const location = resolve(projectRoot, ".agents", "skills", name, "SKILL.md");
  const markdown = readFileSync(location, "utf8");
  const { metadata, body } = parseFrontmatter(markdown, location);

  return {
    name: metadata.name,
    description: metadata.description,
    location,
    body,
  };
}
