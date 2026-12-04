import { readFile } from "node:fs/promises";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dataService } from "./DataService";

// DataService turns a missing or malformed data file into an empty array, so the map silently renders nothing.
// This loads every dataset the control panel can select from public/ and checks it matches the selection.
// Keep these ids in step with the forecast and projection options in ControlPanel.tsx.
const forecastIds = ["base_forecast", "peak_forecast"];
const projectionIds = ["baseline", "optimized"];

beforeEach(() => {
  vi.stubGlobal("fetch", async (url: string) => {
    try {
      return new Response(await readFile(path.join("public", url), "utf8"));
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

it("has satellite coverage and service areas", async () => {
  expect((await dataService.getSatelliteCoverage()).length).toBeGreaterThan(0);
  expect((await dataService.getServiceAreas()).length).toBeGreaterThan(0);
});
