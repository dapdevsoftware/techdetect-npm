/**
 * TechDetect - lightweight client for the Technology Detection API.
 *
 * Works in Node.js (18+) and modern browsers.
 * Supports both CommonJS and ESM.
 */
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
export declare class TechDetectError extends Error {
    readonly status?: number;
    readonly body?: ErrorBody;
    constructor(message: string, status?: number, body?: ErrorBody);
}
export declare class TechDetect {
    private readonly apiKey;
    private readonly baseUrl;
    private readonly timeout;
    constructor(options?: TechDetectOptions);
    detect(url: string, options?: DetectOptions): Promise<DetectResult>;
}
export default TechDetect;
//# sourceMappingURL=index.d.ts.map