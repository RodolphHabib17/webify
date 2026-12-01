import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ApiStatus from "./ApiStatus";
import { api, ApiError } from "@/lib/api";

vi.mock("@/lib/api", () => {
  class MockApiError extends Error {
    constructor(
      message: string,
      public readonly status: number,
    ) {
      super(message);
      this.name = "ApiError";
    }
  }

  return {
    api: {
      get: vi.fn(),
    },
    ApiError: MockApiError,
  };
});

const mockApiGet = vi.mocked(api.get);

describe("ApiStatus", () => {
  beforeEach(() => {
    mockApiGet.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("displays a successful connection when the API responds", async () => {
    mockApiGet.mockResolvedValue({
      status: "ok",
      service: "webify-api",
      message: "Webify API is running successfully.",
      timestamp: "2026-12-01T20:48:33.093Z",
    } as never);

    render(<ApiStatus />);

    expect(
      await screen.findByText("Connected successfully"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Webify API is running successfully."),
    ).toBeInTheDocument();

    expect(screen.getByText("Service: webify-api")).toBeInTheDocument();

    expect(mockApiGet).toHaveBeenCalledWith("/health");
  });

  it("displays an API error when the backend returns an error", async () => {
    mockApiGet.mockRejectedValue(new ApiError("Service unavailable", 503));

    render(<ApiStatus />);

    expect(await screen.findByText("Connection failed")).toBeInTheDocument();

    expect(
      screen.getByText("API error (503): Service unavailable"),
    ).toBeInTheDocument();
  });

  it("displays a connection error when the API cannot be reached", async () => {
    mockApiGet.mockRejectedValue(
      new Error(
        "Unable to connect to the Webify API. Please check that the backend is running.",
      ),
    );

    render(<ApiStatus />);

    expect(await screen.findByText("Connection failed")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Unable to connect to the Webify API. Please check that the backend is running.",
      ),
    ).toBeInTheDocument();
  });
});
