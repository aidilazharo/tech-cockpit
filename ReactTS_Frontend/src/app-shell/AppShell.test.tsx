import { screen, waitFor, fireEvent, within } from "@testing-library/react";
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

describe("BR change colours", () => {
  it("keeps mapped tracker menus and headings blue independently of the diagnostics toggle, without recolouring existing pages", async () => {
    const mock = mockApi();
    const gate = { brId: "BR-057", module: "GATE / PMO", title: "Control MVP1a eligibility and lifecycle progression",
      taskIds: ["COC-2646"], domainJiraIds: ["COC-2646"], verifiedComplete: 0,
      sourcePath: "NestJS_Backend/src/modules/gate/domain/lifecycle.ts", implementationStatus: "domain-policy-only", uiIntegrated: false, apiIntegrated: false };
    const tct = { ...gate, brId: "BR-050", module: "Tech Control Tower", title: "Edit commentary", taskIds: ["COC-2577"], domainJiraIds: ["COC-2577"] };
    mock.on("GET /api/v1/me/notifications/unread-count", json(200, { unread: 0 }));
    mock.on("GET /api/v1/dev/traceability", json(200, { items: [gate, tct] }));
    mock.on("GET /api/v1/dev/traceability/BR-057", json(200, gate));
    mock.on("GET /api/v1/dev/traceability/BR-050", json(200, tct));
    vi.spyOn(console, "info").mockImplementation(() => {});
    signInWith(["trm:application:read"], { username: "sqlite-dev-admin" });
    const me = useAuthStore.getState().me!;
    useAuthStore.setState({ me: { ...me, isSystemAdmin: true } });
    renderRoute("/");
    const nav = within(screen.getByRole("navigation", { name: "Main navigation" }));
    const gateLink = nav.getByRole("link", { name: "GATE / PMO BR tracker" });
    const tctLink = nav.getByRole("link", { name: "Tech Control Tower BR tracker" });
    expect(gateLink).toHaveClass("br-change-title");
    expect(tctLink).toHaveClass("br-change-title");
    expect(nav.getByRole("link", { name: "Landscape" })).not.toHaveClass("br-change-title");
    expect(await screen.findByRole("heading", { level: 1 })).not.toHaveClass("br-change-title");
    const toggle = screen.getByRole("button", { name: "BR / JIRA" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(gateLink);
    expect(await screen.findByRole("heading", { level: 1, name: "GATE / PMO BR tracker" })).toHaveClass("br-change-title");
    expect(await screen.findByRole("heading", { name: gate.title })).toHaveClass("br-change-title");
    expect(screen.queryByRole("option", { name: /BR-050/ })).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(screen.getAllByRole("region", { name: "BR / JIRA traceability" })).toHaveLength(1);
    fireEvent.click(tctLink);
    expect(await screen.findByRole("heading", { level: 1, name: "Tech Control Tower BR tracker" })).toHaveClass("br-change-title");
    expect(await screen.findByRole("heading", { name: tct.title })).toHaveClass("br-change-title");
    expect(screen.queryByRole("option", { name: /BR-057/ })).not.toBeInTheDocument();
  });

  it("hides tracker navigation and denies direct tracker access for normal accounts", async () => {
    signInWith([]);
    renderRoute("/dev/br/gate");
    expect(await screen.findByRole("heading", { level: 1, name: "You do not have access to this page" })).not.toHaveClass("br-change-title");
    expect(screen.queryByRole("link", { name: "GATE / PMO BR tracker" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "BR / JIRA traceability" })).not.toBeInTheDocument();
  });
});
