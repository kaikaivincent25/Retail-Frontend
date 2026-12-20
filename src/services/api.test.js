import axios from "axios";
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
    vi.useRealTimers();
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

  it("retries a login request after a cold-start network error", async () => {
    vi.useFakeTimers();
    const adapter = vi.fn()
      .mockImplementationOnce(async (config) => {
        throw new axios.AxiosError(
          "Network Error",
          "ERR_NETWORK",
          config,
          {},
          undefined,
        );
      })
      .mockResolvedValueOnce({
        data: { access_token: "token" },
        status: 200,
        statusText: "OK",
        headers: {},
        config: {},
      });
    api.defaults.adapter = adapter;

    const request = api.post("/auth/login", new URLSearchParams());
    await vi.advanceTimersByTimeAsync(1000);
    await request;

    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it("honors a server Retry-After delay", async () => {
    vi.useFakeTimers();
    const adapter = vi.fn()
      .mockImplementationOnce(async (config) => {
        throw new axios.AxiosError(
          "Service Unavailable",
          "ERR_BAD_RESPONSE",
          config,
          {},
          {
            data: {},
            status: 503,
            statusText: "Service Unavailable",
            headers: { "retry-after": "2" },
            config,
          },
        );
      })
      .mockResolvedValueOnce({
        data: {},
        status: 200,
        statusText: "OK",
        headers: {},
        config: {},
      });
    api.defaults.adapter = adapter;

    const request = api.get("/dashboard/summary");
    await vi.advanceTimersByTimeAsync(1999);
    expect(adapter).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await request;

    expect(adapter).toHaveBeenCalledTimes(2);
  });

  it("does not retry mutating requests other than login", async () => {
    const adapter = vi.fn().mockRejectedValue(
      new axios.AxiosError("Network Error", "ERR_NETWORK", undefined, {}, undefined),
    );
    api.defaults.adapter = adapter;

    await expect(api.post("/sales", {})).rejects.toMatchObject({
      code: "ERR_NETWORK",
    });
    expect(adapter).toHaveBeenCalledTimes(1);
  });
});
