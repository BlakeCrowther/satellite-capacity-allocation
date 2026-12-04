import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FORECASTS, PROJECTIONS } from "../../config/scenarios";
import { dataService } from "./DataService";

// DataService turns a missing or malformed data file into an empty array, so the map silently renders nothing.
// This loads every dataset the control panel can select from public/ and checks it matches the selection.
const forecastIds = FORECASTS.map((forecast) => forecast.id);
const projectionIds = PROJECTIONS.map((projection) => projection.id);
const publicDir = new URL("../../../../public/", import.meta.url);

beforeEach(() => {
  vi.stubGlobal("fetch", async (url: string) => {
    try {
      return new Response(
        await readFile(fileURLToPath(new URL(`.${url}`, publicDir)), "utf8"),
      );
    } catch {
      return new Response(null, {
        status: 404,
        statusText: `${url} not found in public/`,
      });
    }
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe.each(forecastIds)("forecast %s", (forecastId) => {
  it("has demand points tagged with the forecast", async () => {
    const demand = await dataService.getDemandData(forecastId);
    expect(demand.length).toBeGreaterThan(0);
    expect(demand.every((point) => point.forecast_id === forecastId)).toBe(
      true,
    );
  });

  it.each(projectionIds)(
    "has allocations for projection %s",
    async (projectionId) => {
      const allocations = await dataService.getAllocationDataForExperiment(
        forecastId,
        projectionId,
      );
      expect(allocations.length).toBeGreaterThan(0);
      expect(
        allocations.every(
          (allocation) => allocation.forecast_id === forecastId,
        ),
      ).toBe(true);
    },
  );
});

it.each(projectionIds)(
  "has supply tagged with projection %s",
  async (projectionId) => {
    const supply = await dataService.getSupplyData(projectionId);
    expect(supply.length).toBeGreaterThan(0);
    expect(supply.every((row) => row.projection_id === projectionId)).toBe(
      true,
    );
  },
);

it("has experiments that pick an offered forecast and projection", async () => {
  const experiments = await dataService.getExperiments();
  expect(experiments.length).toBeGreaterThan(0);
  for (const experiment of experiments) {
    expect(forecastIds).toContain(experiment.forecast_id);
    expect(projectionIds).toContain(experiment.projection_id);
  }
});

it("has satellite coverage and service areas", async () => {
  expect((await dataService.getSatelliteCoverage()).length).toBeGreaterThan(0);
  expect((await dataService.getServiceAreas()).length).toBeGreaterThan(0);
});
