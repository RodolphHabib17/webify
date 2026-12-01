import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./api";
const mockFetch = vi.fn();

function createResponse({
  ok = true,
  status = 200,
  contentType = "application/json",
  jsonData = {},
  textData = "",
}: {
  ok?: boolean;
  status?: number;
  contentType?: string;
  jsonData?: unknown;
  textData?: string;
} = {}) {
  return {
    ok,
    status,
    headers: {
      get: vi.fn().mockReturnValue(contentType),
    },
    json: vi.fn().mockResolvedValue(jsonData),
    text: vi.fn().mockResolvedValue(textData),
  } as unknown as Response;
}

describe("API client", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    vi.stubGlobal("fetch", mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("makes a GET request and returns JSON data", async () => {
    const responseData = { status: "ok", service: "webify-api" };

    mockFetch.mockResolvedValue(createResponse({ jsonData: responseData }));

    const result = await api.get("/health");

    expect(result).toEqual(responseData);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:4000/health",
      expect.objectContaining({
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }),
    );
  });

  it("normalizes endpoints without a leading slash", async () => {
    mockFetch.mockResolvedValue(createResponse());

    await api.get("health");

    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:4000/health",
      expect.any(Object),
    );
  });

  it("returns text when the response is not JSON", async () => {
    mockFetch.mockResolvedValue(
      createResponse({
        contentType: "text/plain",
        textData: "Webify API is running",
      }),
    );

    const result = await api.get<string>("/health");

    expect(result).toBe("Webify API is running");
  });

  it("returns null when JSON parsing fails", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      headers: {
        get: () => "application/json",
      },
      json: vi.fn().mockRejectedValue(new Error("Invalid JSON")),
      text: vi.fn(),
    });

    const result = await api.get("/health");

    expect(result).toBeNull();
  });

  it("throws ApiError when the API returns an error message", async () => {
    mockFetch.mockResolvedValue(
      createResponse({
        ok: false,
        status: 503,
        jsonData: { message: "Service unavailable" },
      }),
    );

    await expect(api.get("/health")).rejects.toMatchObject({
      name: "ApiError",
      message: "Service unavailable",
      status: 503,
    });
  });

  it("joins multiple validation error messages", async () => {
    mockFetch.mockResolvedValue(
      createResponse({
        ok: false,
        status: 400,
        jsonData: {
          message: ["Email is required", "Password is required"],
        },
      }),
    );

    await expect(api.get("/health")).rejects.toThrow(
      "Email is required, Password is required",
    );
  });

  it("uses a fallback message when the API provides no error message", async () => {
    mockFetch.mockResolvedValue(
      createResponse({
        ok: false,
        status: 500,
        jsonData: {},
      }),
    );

    await expect(api.get("/health")).rejects.toThrow(
      "API request failed (500)",
    );
  });

  it("converts network failures into a connection error", async () => {
    mockFetch.mockRejectedValue(new Error("Network error"));

    await expect(api.get("/health")).rejects.toThrow(
      "Unable to connect to the Webify API. Please check that the backend is running.",
    );
  });
});
