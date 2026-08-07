import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const __dirname = import.meta.dirname;
const modalsDir = join(__dirname, "./scripts/modals");
const outputPath = join(modalsDir, "item-numerical-ids.json");
const toggleOutputPath = join(modalsDir, "item-numerical-ids.toggle.json");

const UNUSED = "§---UNUSED---§";
const TOGGLE = "***TOGGLE***";

function readIndex(filename, sign) {
  const text = readFileSync(join(modalsDir, filename), "utf8");
  const withToggles = {};
  const withoutToggles = {};
  let toggleShift = 0;

  text.split("\n").forEach((name, index) => {
    name = name.trim();
    if (!name || name.includes(UNUSED)) return;

    const isToggle = name.includes(TOGGLE);
    const cleanName = isToggle ? name.replace(/\s*\*\*\*TOGGLE\*\*\*$/, "") : name;
    withToggles[`minecraft:${cleanName}`] = sign * (index + 1);

    if (isToggle) {
      toggleShift++;
      return;
    }
    withoutToggles[`minecraft:${name}`] = sign * (index + 1 - toggleShift);
  });

  return { withToggles, withoutToggles };
}

function writeSorted(entries, path) {
  const sorted = Object.fromEntries(Object.entries(entries).sort((a, b) => a[1] - b[1]));
  writeFileSync(path, JSON.stringify(sorted, null, 2) + "\n");
}

const positive = readIndex("item-numerical-ids-positive.txt", 1);
const negative = readIndex("item-numerical-ids-negative.txt", -1);

const without = { ...negative.withoutToggles, ...positive.withoutToggles };
const withToggles = { ...negative.withToggles, ...positive.withToggles };

writeSorted(without, outputPath);
writeSorted(withToggles, toggleOutputPath);
console.log(`Done. ${Object.keys(without).length} IDs mapped (no toggle). ${Object.keys(withToggles).length} IDs mapped (with toggle).`);
