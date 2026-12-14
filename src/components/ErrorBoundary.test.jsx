import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorBoundary from "./ErrorBoundary";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function BrokenPage() {
  throw new Error("The staff directory could not render.");
}

describe("ErrorBoundary", () => {
  it("shows the render failure cause to the user", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <ErrorBoundary resetKey="/staff">
        <BrokenPage />
      </ErrorBoundary>
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "The staff directory could not render."
    );
  });
});
