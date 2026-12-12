import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../db", () => ({ clearCatalog: vi.fn() }));

import api from "./api";
import platformApi from "./platformApi";

const originalAdapters = {
  api: api.defaults.adapter,
  platformApi: platformApi.defaults.adapter,
};

async function captureRequestConfig(client, url) {
  const adapter = vi.fn(async (config) => ({
    data: {},
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  }));
  client.defaults.adapter = adapter;
  await client.get(url);
  return adapter.mock.calls[0][0];
}

describe("API auth headers", () => {
  afterEach(() => {
    localStorage.clear();
    api.defaults.adapter = originalAdapters.api;
    platformApi.defaults.adapter = originalAdapters.platformApi;
  });

  it("sends the stored shop token as a bearer token", async () => {
    localStorage.setItem("retail_access_token", "shop-token");

    const config = await captureRequestConfig(api, "/auth/me");

    expect(config.headers.Authorization).toBe("Bearer shop-token");
  });

  it("sends the stored platform token as a bearer token", async () => {
    localStorage.setItem("platform_access_token", "platform-token");

    const config = await captureRequestConfig(platformApi, "/platform/overview");

    expect(config.headers.Authorization).toBe("Bearer platform-token");
  });
});
