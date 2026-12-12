import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "./AuthContext";

const { api, db, sync, salesApi } = vi.hoisted(() => ({
  api: { get: vi.fn(), post: vi.fn() },
  db: { clearCatalog: vi.fn(), clearShopData: vi.fn(), unsyncedCount: vi.fn() },
  sync: { syncOutbox: vi.fn() },
  salesApi: { refreshCatalogFromServer: vi.fn() },
}));

vi.mock("../services/api", () => ({ default: api }));
vi.mock("../db", () => db);
vi.mock("../sync", () => sync);
vi.mock("../services/salesApi", () => salesApi);
vi.mock("./ToastContext", () => ({ useToast: () => ({ showToast: vi.fn() }) }));

function Probe() {
  const { user, loading, login } = useAuth();
  return <div><output data-testid="loading">{String(loading)}</output><output data-testid="user">{user?.username || "anonymous"}</output><button onClick={() => login("demo-user", "demo-password")}>login</button></div>;
}

describe("AuthProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: { username: "cached-user", role: "cashier" } });
    salesApi.refreshCatalogFromServer.mockResolvedValue([]);
    sync.syncOutbox.mockResolvedValue(undefined);
  });

  it("hydrates the authenticated user and clears stale identity after a 401", async () => {
    localStorage.setItem("retail_user", JSON.stringify({ username: "stale-user" }));
    const error = Object.assign(new Error("expired"), { response: { status: 401 } });
    api.get.mockRejectedValueOnce(error);

    render(<AuthProvider><Probe /></AuthProvider>);

    await waitFor(() => expect(screen.getByTestId("loading")).toHaveTextContent("false"));
    expect(screen.getByTestId("user")).toHaveTextContent("anonymous");
    expect(localStorage.getItem("retail_user")).toBeNull();
  });

  it("stores the user and resumes the outbox after login", async () => {
    const user = { username: "demo-user", role: "cashier" };
    api.get.mockResolvedValueOnce({ data: null }).mockResolvedValueOnce({ data: user });
    api.post.mockResolvedValue({ data: {} });
    render(<AuthProvider><Probe /></AuthProvider>);

    await act(async () => { await screen.findByText("login").click(); });

    expect(screen.getByTestId("user")).toHaveTextContent("demo-user");
    expect(JSON.parse(localStorage.getItem("retail_user"))).toEqual(user);
    expect(sync.syncOutbox).toHaveBeenCalled();
  });
});
