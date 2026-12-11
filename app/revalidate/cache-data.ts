import { unstable_cache } from "next/cache";

export interface CachedBlock {
  key: string;
  generationId: string;
  generatedAt: string;
  tags: string[];
}

export const getSharedCatalog = unstable_cache(
  async (): Promise<CachedBlock> => ({
    key: "catalog",
    generationId: crypto.randomUUID().slice(0, 8),
    generatedAt: new Date().toISOString(),
    tags: ["revalidate-demo", "rev-shared", "rev-group-a", "rev-data"],
  }),
  ["rev-matrix-catalog"],
  {
    tags: ["revalidate-demo", "rev-shared", "rev-group-a", "rev-data"],
    revalidate: 60,
  }
);

export const getSharedPricing = unstable_cache(
  async (): Promise<CachedBlock> => ({
    key: "pricing",
    generationId: crypto.randomUUID().slice(0, 8),
    generatedAt: new Date().toISOString(),
    tags: ["revalidate-demo", "rev-shared", "rev-group-b", "rev-data"],
  }),
  ["rev-matrix-pricing"],
  {
    tags: ["revalidate-demo", "rev-shared", "rev-group-b", "rev-data"],
    revalidate: 60,
  }
);

export const getControlData = unstable_cache(
  async (): Promise<CachedBlock> => ({
    key: "control",
    generationId: crypto.randomUUID().slice(0, 8),
    generatedAt: new Date().toISOString(),
    tags: ["rev-control"],
  }),
  ["rev-matrix-control"],
  {
    tags: ["rev-control"],
    revalidate: 60,
  }
);

const getAlphaItem = unstable_cache(
  async (): Promise<CachedBlock> => ({
    key: "item-alpha",
    generationId: crypto.randomUUID().slice(0, 8),
    generatedAt: new Date().toISOString(),
    tags: ["rev-shared", "rev-group-a", "rev-item-alpha"],
  }),
  ["rev-matrix-item-alpha"],
  {
    tags: ["rev-shared", "rev-group-a", "rev-item-alpha"],
    revalidate: 60,
  }
);

const getBetaItem = unstable_cache(
  async (): Promise<CachedBlock> => ({
    key: "item-beta",
    generationId: crypto.randomUUID().slice(0, 8),
    generatedAt: new Date().toISOString(),
    tags: ["rev-shared", "rev-group-b", "rev-item-beta"],
  }),
  ["rev-matrix-item-beta"],
  {
    tags: ["rev-shared", "rev-group-b", "rev-item-beta"],
    revalidate: 60,
  }
);

const getControlItem = unstable_cache(
  async (): Promise<CachedBlock> => ({
    key: "item-control",
    generationId: crypto.randomUUID().slice(0, 8),
    generatedAt: new Date().toISOString(),
    tags: ["rev-control"],
  }),
  ["rev-matrix-item-control"],
  {
    tags: ["rev-control"],
    revalidate: 60,
  }
);

export async function getSlugItem(slug: string): Promise<CachedBlock> {
  if (slug === "alpha") return getAlphaItem();
  if (slug === "beta") return getBetaItem();
  return getControlItem();
}
