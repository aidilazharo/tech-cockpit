import { screen, waitFor, fireEvent } from "@testing-library/react";
import { useAuthStore } from "../auth/auth-store";
import { useTraceStore } from "../features/traceability/trace-store";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SAD_ANY } from "../features/sad/permissions";
import { json, mockApi, renderRoute, signInWith } from "../test/harness";

beforeEach(() => {
  const api = mockApi();
  api.on("GET /api/v1/me/notifications/unread-count", json(200, { unread: 0 }));
  api.on("GET /api/v1/me/api-keys", json(200, { items: [] }));
  api.on(
    "GET /api/v1/sad/documents",
    json(200, { items: [], page: 1, pageSize: 25, total: 0 }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  useTraceStore.getState().setEnabled(false);
  vi.restoreAllMocks();
});

describe("page width", () => {
  it("lets the SAD pages use the screen up to 1920px", async () => {
    signInWith(SAD_ANY);
    renderRoute("/sad");
    await screen.findByRole("heading", { level: 1 });
    await waitFor(() =>
      expect(screen.getByRole("main")).toHaveClass("max-w-480"),
    );
    expect(screen.getByRole("main")).not.toHaveClass("max-w-6xl");
  });

  it("keeps every other page at 1152px", async () => {
    signInWith(["apikey:own:manage"]);
    renderRoute("/me/api-keys");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.getByRole("main")).toHaveClass("max-w-6xl");
    expect(screen.getByRole("main")).not.toHaveClass("max-w-480");
  });
});

describe("BR / JIRA development traceability", () => {
  it("shows the inventory only to the synthetic admin and toggles it without changing the page", async () => {
    const mock = mockApi();
    const entry = { brId: "BR-057", module: "GATE / PMO", title: "Control MVP1a eligibility and lifecycle progression",
      taskIds: ["COC-2646", "COC-2648"], domainJiraIds: ["COC-2646"], verifiedComplete: 0,
      sourcePath: "NestJS_Backend/src/modules/gate/domain/lifecycle.ts", implementationStatus: "domain-policy-only", uiIntegrated: false, apiIntegrated: false };
    mock.on("GET /api/v1/me/notifications/unread-count", json(200, { unread: 0 }));
    mock.on("GET /api/v1/dev/traceability", json(200, { items: [entry] }));
    mock.on("GET /api/v1/dev/traceability/BR-057", json(200, entry));
    vi.spyOn(console, "info").mockImplementation(() => {});
    signInWith([], { username: "sqlite-dev-admin" });
    const me = useAuthStore.getState().me!;
    useAuthStore.setState({ me: { ...me, isSystemAdmin: true } });
    renderRoute("/");
    const toggle = await screen.findByRole("button", { name: "BR / JIRA" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(toggle);
    await screen.findByRole("link", { name: "COC-2648" });
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(toggle);
    expect(screen.queryByRole("region", { name: "BR / JIRA traceability" })).not.toBeInTheDocument();
  });
  it("does not show the toggle for existing users", async () => {
    signInWith([]);
    renderRoute("/");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("button", { name: "BR / JIRA" })).not.toBeInTheDocument();
  });
});
