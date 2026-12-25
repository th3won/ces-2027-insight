import datasetJson from "@/data/normalized/ces2027-dataset.json";
import type { CesDataset } from "@/types/schema";

export const cesDataset = datasetJson as unknown as CesDataset;

export function getCompanyById(id: string) {
  return cesDataset.companies.find((c) => c.id === id) ?? null;
}

export function getProductById(id: string) {
  return cesDataset.products.find((p) => p.id === id) ?? null;
}

export function getTechnologyById(id: string) {
  return cesDataset.technologies.find((t) => t.id === id) ?? null;
}

export function getAssessmentByTechId(techId: string) {
  return cesDataset.technologyAssessments.find((a) => a.technologyId === techId) ?? null;
}

export function getVenueById(id: string) {
  return cesDataset.venues.find((v) => v.id === id) ?? null;
}

export function getConflictById(id: string | null) {
  if (!id) return null;
  return cesDataset.dataConflicts.find((c) => c.id === id) ?? null;
}

export function getProductsByCompany(companyId: string) {
  return cesDataset.products.filter((p) => p.companyId === companyId);
}

export function getAwardsByCompany(companyId: string) {
  return cesDataset.awards.filter((a) => a.companyId === companyId);
}

export function getBoothsByCompany(companyId: string) {
  return cesDataset.booths.filter((b) => b.companyId === companyId);
}
