// Stops a broken version from going live: every local file the page uses must exist,
// every link must be well formed, and every script must parse.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";

const problems = [];
const isLocal = (ref) => !/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref);
const checkFile = (ref, from) => {
  const path = join(dirname(from), decodeURIComponent(ref.split(/[?#]/)[0]));
  if (!existsSync(path)) problems.push(`${from} uses ${ref}, but that file does not exist`);
};

const html = readFileSync("index.html", "utf8");
for (const [, ref] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
  if (!ref) problems.push("index.html has an empty link");
  else if (isLocal(ref)) checkFile(ref, "index.html");
  else if (/^https?:/i.test(ref) && !URL.canParse(ref)) problems.push(`index.html has a broken link: ${ref}`);
}
for (const tag of ["<title>", "<h1>", "</html>"]) {
  if (!html.includes(tag)) problems.push(`index.html has no ${tag}`);
}

for (const name of readdirSync("css").filter((f) => f.endsWith(".css"))) {
  const file = `css/${name}`;
  for (const [, ref] of readFileSync(file, "utf8").matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    if (isLocal(ref)) checkFile(ref, file);
  }
}

for (const name of readdirSync("js").filter((f) => f.endsWith(".js"))) {
  try {
    execFileSync(process.execPath, ["--check", `js/${name}`], { stdio: "pipe" });
  } catch (error) {
    problems.push(`js/${name} has a syntax error:\n${error.stderr}`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("All checks passed.");
