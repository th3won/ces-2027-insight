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
const eventIds = new Set(data.events.map((e) => e.id));
const orgIds = new Set(data.supportingOrganizations.map((o) => o.id));
const conflictIds = new Set(data.dataConflicts.map((c) => c.id));

const errors: string[] = [];

const checkUniqueIds = (name: string, items: Array<{ id: string }>) => {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) {
      errors.push(`Duplicate ID in ${name}: ${item.id}`);
    }
    seen.add(item.id);
  }
};

checkUniqueIds("companies", data.companies);
checkUniqueIds("products", data.products);
checkUniqueIds("awards", data.awards);
checkUniqueIds("booths", data.booths);
checkUniqueIds("venues", data.venues);
checkUniqueIds("events", data.events);
checkUniqueIds("keynotes", data.keynotes);
checkUniqueIds("speakers", data.speakers);
checkUniqueIds("technologies", data.technologies);
checkUniqueIds("businessOpportunities", data.businessOpportunities);
checkUniqueIds("dataConflicts", data.dataConflicts);
checkUniqueIds("sourceDocuments", data.sourceDocuments);
checkUniqueIds("sourcePages", data.sourcePages);

const companyById = new Map(data.companies.map((c) => [c.id, c]));

for (const c of data.companies) {
  for (const sid of c.similarCompanyIds) {
    if (!companyIds.has(sid)) {
      errors.push(`Company ${c.id} has dangling similarCompanyId ${sid}`);
    }
    if (sid === c.id) {
      errors.push(`Company ${c.id} references itself in similarCompanyIds`);
    }
  }
  for (const vid of c.venueIds) {
    if (!venueIds.has(vid)) {
      errors.push(`Company ${c.id} references missing venue ${vid}`);
    }
  }
  if (c.supportingOrgId && !orgIds.has(c.supportingOrgId)) {
    errors.push(`Company ${c.id} references missing supportingOrgId ${c.supportingOrgId}`);
  }
  if (c.website && !/^https?:\/\//.test(c.website)) {
    errors.push(`Company ${c.id} has unsafe/non-http website URL: ${c.website}`);
  }
}

for (const p of data.products) {
  if (!companyIds.has(p.companyId)) {
    errors.push(`Product ${p.id} references missing company ${p.companyId}`);
  }
}

for (const a of data.awards) {
  if (!companyIds.has(a.companyId)) errors.push(`Award ${a.id} missing company ${a.companyId}`);
  if (!productIds.has(a.productId)) errors.push(`Award ${a.id} missing product ${a.productId}`);
  const company = companyById.get(a.companyId);
  if (company && !company.isAwardWinner) {
    errors.push(`Company ${company.id} has award ${a.id} but isAwardWinner is false`);
  }
  if (company && a.tier === "Best of Innovation" && !company.isBestOfInnovation) {
    errors.push(`Company ${company.id} has Best of Innovation award ${a.id} but isBestOfInnovation is false`);
  }
}

for (const b of data.booths) {
  if (!companyIds.has(b.companyId)) errors.push(`Booth ${b.id} missing company ${b.companyId}`);
  if (!venueIds.has(b.venueId)) errors.push(`Booth ${b.id} missing venue ${b.venueId}`);
  const company = companyById.get(b.companyId);
  if (company && !company.boothNumbers.includes(b.boothNumber)) {
    errors.push(`Company ${company.id} missing boothNumber "${b.boothNumber}" from booth ${b.id}`);
  }
}

for (const e of data.events) {
  if (e.venueId && !venueIds.has(e.venueId)) {
    errors.push(`Event ${e.id} missing venue ${e.venueId}`);
  }
  for (const sid of e.speakerIds) {
    if (!speakerIds.has(sid)) errors.push(`Event ${e.id} missing speaker ${sid}`);
  }
  for (const cid of e.companyIds) {
    if (!companyIds.has(cid)) errors.push(`Event ${e.id} missing company ${cid}`);
  }
  if (e.conflictId && !conflictIds.has(e.conflictId)) {
    errors.push(`Event ${e.id} missing conflict ${e.conflictId}`);
  }
}

for (const k of data.keynotes) {
  if (!speakerIds.has(k.speakerId)) errors.push(`Keynote ${k.id} missing speaker ${k.speakerId}`);
  if (!eventIds.has(k.eventId)) errors.push(`Keynote ${k.id} missing event ${k.eventId}`);
  if (k.conflictId && !conflictIds.has(k.conflictId)) {
    errors.push(`Keynote ${k.id} missing conflict ${k.conflictId}`);
  }
}

for (const s of data.speakers) {
  if (s.companyId && !companyIds.has(s.companyId)) {
    errors.push(`Speaker ${s.id} missing company ${s.companyId}`);
  }
}

for (const t of data.technologies) {
  for (const cid of t.companyIds) {
    if (!companyIds.has(cid)) errors.push(`Technology ${t.id} missing company ${cid}`);
  }
  for (const pid of t.productIds) {
    if (!productIds.has(pid)) errors.push(`Technology ${t.id} missing product ${pid}`);
  }
}

for (const opp of data.businessOpportunities) {
  for (const cid of opp.referenceCompanyIds) {
    if (!companyIds.has(cid)) errors.push(`Opportunity ${opp.id} missing referenceCompanyId ${cid}`);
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

// Validate RAG chunks index
const ragPath = path.resolve(__dirname, "../src/data/server/rag-chunks.json");
const ragRaw = JSON.parse(fs.readFileSync(ragPath, "utf-8")) as { chunks?: Array<{ id?: string; searchText?: string }> };
const ragChunks = ragRaw.chunks;
if (!Array.isArray(ragChunks) || ragChunks.length === 0) {
  errors.push("RAG chunks file missing or empty chunks array");
} else {
  const seenRagIds = new Set<string>();
  for (const ch of ragChunks) {
    if (!ch.id || seenRagIds.has(ch.id)) {
      errors.push(`RAG chunk missing or duplicate id: ${ch.id ?? "<missing>"}`);
    } else {
      seenRagIds.add(ch.id);
    }
    if (typeof ch.searchText !== "string" || ch.searchText.trim().length < 20) {
      errors.push(`RAG chunk ${ch.id ?? "<unknown>"} has short/empty searchText (<20 chars)`);
    }
  }
}

if (errors.length > 0) {
  console.error("Referential integrity checks FAILED:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log("✅ Dataset Zod validation & referential integrity PASSED!");
console.log(
  `   Companies=${data.companies.length}, Products=${data.products.length}, Awards=${data.awards.length}, Booths=${data.booths.length}, Orgs=${data.supportingOrganizations.length} (${orgTotal} cos), Events=${data.events.length}, Techs=${data.technologies.length}, Conflicts=${data.dataConflicts.length}, RAGChunks=${ragChunks?.length ?? 0}`
);
