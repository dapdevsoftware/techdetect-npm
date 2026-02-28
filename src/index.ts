/**
 * TechDetect - lightweight client for the Technology Detection API.
 *
 * Works in Node.js (18+) and modern browsers.
 * Supports both CommonJS and ESM.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface TechDetectOptions {
  /** API key for authentication. Falls back to TECHDETECT_API_KEY env var. */
  apiKey?: string;
  /** Base URL of the API. Defaults to https://techdetect.dapdev.tech */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to 30000. */
  timeout?: number;
}

export interface DetectOptions {
  /** Override the API key for this single request. */
  apiKey?: string;
  /** Request timeout in milliseconds (overrides instance default). */
  timeout?: number;
  /** Additional query parameters to forward to the API. */
  params?: Record<string, string>;
}

export interface Technology {
  name: string;
  categories: string[];
  confidence: number;
  version: string | null;
  detected_by: string[];
}

export interface ScanMeta {
  scan_time_ms: number;
  layers_used: string[];
}

export interface DetectResult {
  url: string;
  technologies: Technology[];
  meta: ScanMeta;
}

export interface ErrorBody {
  detail?: string;
  message?: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------

export class TechDetectError extends Error {
  public readonly status?: number;
  public readonly body?: ErrorBody;

  constructor(message: string, status?: number, body?: ErrorBody) {
    super(message);
    this.name = "TechDetectError";
    this.status = status;
    this.body = body;
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getEnvApiKey(): string | undefined {
  if (typeof process !== "undefined" && process.env) {
    return process.env.TECHDETECT_API_KEY;
  }
  return undefined;
}

function getFetch(): typeof globalThis.fetch {
  if (typeof globalThis !== "undefined" && typeof globalThis.fetch === "function") {
    return globalThis.fetch;
  }
  if (typeof require === "function") {
    try {
      return require("node-fetch") as unknown as typeof globalThis.fetch;
    } catch {
      // ignore
    }
  }
  throw new TechDetectError(
    "No fetch implementation found. Use Node.js >= 18 or install node-fetch."
  );
}

// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------

const DEFAULT_BASE_URL = "https://techdetect.dapdev.tech";
const DEFAULT_TIMEOUT = 30_000;

export class TechDetect {
  private readonly apiKey: string | undefined;
  private readonly baseUrl: string;
  private readonly timeout: number;

  constructor(options: TechDetectOptions = {}) {
    this.apiKey = options.apiKey || getEnvApiKey();
    this.baseUrl = (options.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.timeout = options.timeout ?? DEFAULT_TIMEOUT;
  }

  async detect(url: string, options: DetectOptions = {}): Promise<DetectResult> {
    const apiKey = options.apiKey || this.apiKey;
    if (!apiKey) {
      throw new TechDetectError(
        "API key is required. Pass it via the constructor, detect() options, or set TECHDETECT_API_KEY env var."
      );
    }

    const timeout = options.timeout ?? this.timeout;
    const fetchFn = getFetch();

    const endpoint = new URL(this.baseUrl + "/detect");
    endpoint.searchParams.set("url", url);
    if (options.params) {
      for (const [k, v] of Object.entries(options.params)) {
        endpoint.searchParams.set(k, v);
      }
    }

    const controller = typeof AbortController !== "undefined" ? new AbortController() : undefined;
    const timer = controller
      ? setTimeout(() => controller.abort(), timeout)
      : undefined;

    try {
      const response = await fetchFn(endpoint.toString(), {
        method: "GET",
        headers: {
          "X-API-Key": apiKey,
          "Accept": "application/json",
        },
        signal: controller?.signal,
      });

      if (!response.ok) {
        let body: ErrorBody | undefined;
        try {
          body = (await response.json()) as ErrorBody;
        } catch {
          // ignore parse errors
        }
        const msg = body?.detail || body?.message || response.statusText;
        throw new TechDetectError(
          "API error " + response.status + ": " + msg,
          response.status,
          body
        );
      }

      const data = (await response.json()) as DetectResult;
      return data;
    } catch (err) {
      if (err instanceof TechDetectError) throw err;
      if (err instanceof Error && err.name === "AbortError") {
        throw new TechDetectError("Request timed out after " + timeout + "ms");
      }
      throw new TechDetectError(
        "Network error: " + (err instanceof Error ? err.message : String(err))
      );
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  }
}

export default TechDetect;
