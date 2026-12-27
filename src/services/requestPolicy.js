const DEFAULT_API_TIMEOUT_MS = 120000;
const DEFAULT_MAX_RETRIES = 8;
const DEFAULT_RETRY_BASE_DELAY_MS = 1000;
const DEFAULT_RETRY_MAX_DELAY_MS = 16000;

function readNonNegativeNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export const apiTimeoutMs = readNonNegativeNumber(
  import.meta.env.VITE_API_TIMEOUT_MS,
  DEFAULT_API_TIMEOUT_MS,
);

export const retrySettings = {
  maxRetries: Math.floor(readNonNegativeNumber(
    import.meta.env.VITE_API_RETRY_MAX_RETRIES,
    DEFAULT_MAX_RETRIES,
  )),
  baseDelayMs: readNonNegativeNumber(
    import.meta.env.VITE_API_RETRY_BASE_DELAY_MS,
    DEFAULT_RETRY_BASE_DELAY_MS,
  ),
  maxDelayMs: readNonNegativeNumber(
    import.meta.env.VITE_API_RETRY_MAX_DELAY_MS,
    DEFAULT_RETRY_MAX_DELAY_MS,
  ),
};

function isRetryableStatus(status) {
  return status === 408 || status === 429 || status >= 500;
}

export function getRetryDelay(error, retryCount) {
  const retryAfter = error.response?.headers?.["retry-after"];
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.min(seconds * 1000, retrySettings.maxDelayMs);
    }

    const retryDate = Date.parse(retryAfter);
    if (Number.isFinite(retryDate)) {
      return Math.min(
        Math.max(retryDate - Date.now(), 0),
        retrySettings.maxDelayMs,
      );
    }
  }

  return Math.min(
    retrySettings.baseDelayMs * 2 ** (retryCount - 1),
    retrySettings.maxDelayMs,
  );
}

export function shouldRetryRequest(error) {
  const config = error.config;
  const method = config?.method?.toLowerCase();
  const status = error.response?.status;
  const retryCount = config?.__retryCount || 0;

  if (!config || error.code === "ERR_CANCELED" || retryCount >= retrySettings.maxRetries) {
    return false;
  }

  const temporaryFailure = !error.response || isRetryableStatus(status);
  return method === "get" && temporaryFailure ||
    method === "post" && config.url?.endsWith("/auth/login") && temporaryFailure;
}

export async function retryRequest(client, error) {
  if (!shouldRetryRequest(error)) return null;

  const config = error.config;
  config.__retryCount = (config.__retryCount || 0) + 1;
  await new Promise((resolve) => setTimeout(
    resolve,
    getRetryDelay(error, config.__retryCount),
  ));
  return client.request(config);
}
