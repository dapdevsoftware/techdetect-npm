"use strict";
/**
 * TechDetect - lightweight client for the Technology Detection API.
 *
 * Works in Node.js (18+) and modern browsers.
 * Supports both CommonJS and ESM.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TechDetect = exports.TechDetectError = void 0;
// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------
class TechDetectError extends Error {
    constructor(message, status, body) {
        super(message);
        this.name = "TechDetectError";
        this.status = status;
        this.body = body;
    }
}
exports.TechDetectError = TechDetectError;
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getEnvApiKey() {
    if (typeof process !== "undefined" && process.env) {
        return process.env.TECHDETECT_API_KEY;
    }
    return undefined;
}
function getFetch() {
    if (typeof globalThis !== "undefined" && typeof globalThis.fetch === "function") {
        return globalThis.fetch;
    }
    if (typeof require === "function") {
        try {
            return require("node-fetch");
        }
        catch (_a) {
            // ignore
        }
    }
    throw new TechDetectError("No fetch implementation found. Use Node.js >= 18 or install node-fetch.");
}
// ---------------------------------------------------------------------------
// Client
// ---------------------------------------------------------------------------
const DEFAULT_BASE_URL = "https://techdetect.dapdev.tech";
const DEFAULT_TIMEOUT = 30000;
class TechDetect {
    constructor(options = {}) {
        var _a;
        this.apiKey = options.apiKey || getEnvApiKey();
        this.baseUrl = (options.baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, "");
        this.timeout = (_a = options.timeout) !== null && _a !== void 0 ? _a : DEFAULT_TIMEOUT;
    }
    async detect(url, options = {}) {
        var _a;
        const apiKey = options.apiKey || this.apiKey;
        if (!apiKey) {
            throw new TechDetectError("API key is required. Pass it via the constructor, detect() options, or set TECHDETECT_API_KEY env var.");
        }
        const timeout = (_a = options.timeout) !== null && _a !== void 0 ? _a : this.timeout;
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
                signal: controller === null || controller === void 0 ? void 0 : controller.signal,
            });
            if (!response.ok) {
                let body;
                try {
                    body = (await response.json());
                }
                catch (_b) {
                    // ignore parse errors
                }
                const msg = (body === null || body === void 0 ? void 0 : body.detail) || (body === null || body === void 0 ? void 0 : body.message) || response.statusText;
                throw new TechDetectError("API error " + response.status + ": " + msg, response.status, body);
            }
            const data = (await response.json());
            return data;
        }
        catch (err) {
            if (err instanceof TechDetectError)
                throw err;
            if (err instanceof Error && err.name === "AbortError") {
                throw new TechDetectError("Request timed out after " + timeout + "ms");
            }
            throw new TechDetectError("Network error: " + (err instanceof Error ? err.message : String(err)));
        }
        finally {
            if (timer !== undefined)
                clearTimeout(timer);
        }
    }
}
exports.TechDetect = TechDetect;
exports.default = TechDetect;
//# sourceMappingURL=index.js.map