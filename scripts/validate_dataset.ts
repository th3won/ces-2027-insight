import fs from "fs";
import path from "path";
import { CesDatasetSchema } from "../src/types/schema";

const datasetPath = path.resolve(
  __dirname,
  "../src/data/normalized/ces2027-dataset.json"
);
const raw = JSON.parse(fs.readFileSync(datasetPath, "utf-8"));

const parsed = CesDatasetSchema.safeParse(raw);
if (!parsed.success) {
  console.error("Zod schema validation FAILED:");
  for (const issue of parsed.error.issues.slice(0, 20)) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

const data = parsed.data;
const companyIds = new Set(data.companies.map((c) => c.id));
const productIds = new Set(data.products.map((p) => p.id));
const venueIds = new Set(data.venues.map((v) => v.id));
const speakerIds = new Set(data.speakers.map((s) => s.id));
const techIds = new Set(data.technologies.map((t) => t.id));
const conflictIds = new Set(data.dataConflicts.map((c) => c.id));

const errors: string[] = [];

for (const p of data.products) {
  if (!companyIds.has(p.companyId)) {
    errors.push(`Product ${p.id} references missing company ${p.companyId}`);
  }
}
for (const a of data.awards) {
  if (!companyIds.has(a.companyId)) errors.push(`Award ${a.id} missing company ${a.companyId}`);
  if (!productIds.has(a.productId)) errors.push(`Award ${a.id} missing product ${a.productId}`);
}
for (const b of data.booths) {
  if (!companyIds.has(b.companyId)) errors.push(`Booth ${b.id} missing company ${b.companyId}`);
  if (!venueIds.has(b.venueId)) errors.push(`Booth ${b.id} missing venue ${b.venueId}`);
}
for (const k of data.keynotes) {
  if (!speakerIds.has(k.speakerId)) errors.push(`Keynote ${k.id} missing speaker ${k.speakerId}`);
  if (k.conflictId && !conflictIds.has(k.conflictId)) {
    errors.push(`Keynote ${k.id} missing conflict ${k.conflictId}`);
  }
}
for (const ta of data.technologyAssessments) {
  if (!techIds.has(ta.technologyId)) {
    errors.push(`TechnologyAssessment ${ta.id} missing technology ${ta.technologyId}`);
  }
}
const orgTotal = data.supportingOrganizations.reduce((acc, o) => acc + o.companyCount, 0);
if (data.supportingOrganizations.length !== 57 || orgTotal !== 542) {
  errors.push(`Korea Pavilion orgs mismatch: got ${data.supportingOrganizations.length} orgs / ${orgTotal} companies`);
}

if (errors.length > 0) {
  console.error("Referential integrity checks FAILED:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log("✅ Dataset Zod validation & referential integrity PASSED!");
console.log(
  `   Companies=${data.companies.length}, Products=${data.products.length}, Awards=${data.awards.length}, Booths=${data.booths.length}, Orgs=${data.supportingOrganizations.length} (${orgTotal} cos), Events=${data.events.length}, Techs=${data.technologies.length}, Conflicts=${data.dataConflicts.length}`
);
