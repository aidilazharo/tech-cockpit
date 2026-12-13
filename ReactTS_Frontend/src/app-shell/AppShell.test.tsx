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
  it("shows the inventory only while tracing is on and returns to the feature when off", async () => {
    const mock = mockApi();
    const entry = { brId: "BR-057", module: "GATE / PMO", title: "Control MVP1a eligibility and lifecycle progression",
      taskIds: ["COC-2646", "COC-2648"], domainJiraIds: ["COC-2646", "COC-2648"], verifiedComplete: 0,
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
    expect(screen.queryByRole("region", { name: "BR / JIRA traceability" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "GATE / PMO BR tracker" }));
    expect((await screen.findAllByText("COC-2648 — Policy only")).length).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: "COC-2648" })).not.toBeInTheDocument();
    expect(screen.getByText("NestJS_Backend/src/modules/gate/domain/lifecycle.ts")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Inspect API trace again" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(toggle);
    expect(screen.queryByText("COC-2648 — Policy only")).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { level: 1, name: "Project eligibility" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "BR / JIRA traceability" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Back to GATE / PMO tracker" })).not.toBeInTheDocument();
  });
  it("does not show the toggle for existing users", async () => {
    signInWith([]);
    renderRoute("/");
    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("button", { name: "BR / JIRA" })).not.toBeInTheDocument();
  });
});

describe("BR change colours", () => {
  it("keeps feature menus blue and shows tracker navigation only when tracing is on", async () => {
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
    expect(nav.getByRole("link", { name: "Project eligibility" })).toHaveClass("br-change-title");
    expect(nav.getByRole("link", { name: "AI update readiness" })).toHaveClass("br-change-title");
    expect(nav.queryByRole("link", { name: "GATE / PMO BR tracker" })).not.toBeInTheDocument();
    expect(nav.queryByRole("link", { name: "Tech Control Tower BR tracker" })).not.toBeInTheDocument();
    expect(nav.getByRole("link", { name: "Landscape" })).not.toHaveClass("br-change-title");
    expect(await screen.findByRole("heading", { level: 1 })).not.toHaveClass("br-change-title");
    const toggle = screen.getByRole("button", { name: "BR / JIRA" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(toggle);
    const gateLink = nav.getByRole("link", { name: "GATE / PMO BR tracker" });
    const tctLink = nav.getByRole("link", { name: "Tech Control Tower BR tracker" });
    expect(gateLink).toHaveClass("br-change-title");
    expect(tctLink).toHaveClass("br-change-title");
    fireEvent.click(gateLink);
    expect(await screen.findByRole("heading", { level: 1, name: "GATE / PMO BR tracker" })).toHaveClass("br-change-title");
    expect(await screen.findByRole("heading", { name: gate.title })).toHaveClass("br-change-title");
    expect(screen.queryByRole("option", { name: /BR-050/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Inspect API trace again" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /BR-057/ })).toBeInTheDocument();
    fireEvent.click(tctLink);
    expect(await screen.findByRole("heading", { level: 1, name: "Tech Control Tower BR tracker" })).toHaveClass("br-change-title");
    expect(await screen.findByRole("heading", { name: tct.title })).toHaveClass("br-change-title");
    expect(screen.queryByRole("option", { name: /BR-057/ })).not.toBeInTheDocument();
    fireEvent.click(toggle);
    expect(await screen.findByRole("heading", { level: 1, name: "AI update readiness" })).toBeInTheDocument();
    expect(nav.queryByRole("link", { name: "GATE / PMO BR tracker" })).not.toBeInTheDocument();
    expect(nav.queryByRole("link", { name: "Tech Control Tower BR tracker" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "BR / JIRA traceability" })).not.toBeInTheDocument();
  });

  it("hides tracker navigation and denies direct tracker access for normal accounts", async () => {
    signInWith([]);
    renderRoute("/dev/br/gate");
    expect(await screen.findByRole("heading", { level: 1, name: "You do not have access to this page" })).not.toHaveClass("br-change-title");
    expect(screen.queryByRole("link", { name: "GATE / PMO BR tracker" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "BR / JIRA traceability" })).not.toBeInTheDocument();
  });
});

describe("BR-055 implementation destinations", () => {
  it("opens the actual readiness preview from a mapped task and leaves pending tasks unmapped", async () => {
    const mock = mockApi();
    const preview = { uiPath: "/dev/br/tct/BR-055/readiness", apiPath: "/api/v1/dev/traceability/BR-055/readiness", label: "Readiness" };
    const sourcePath = "NestJS_Backend/src/modules/tct/domain/br55-ai-update-readiness.ts";
    const entry = { brId: "BR-055", module: "Tech Control Tower", title: "AI readiness",
      taskIds: ["COC-2627", "COC-2629"], domainJiraIds: ["COC-2627"], verifiedComplete: 0, sourcePath,
      implementationStatus: "domain-policy-only", uiIntegrated: false, apiIntegrated: false, preview,
      implementationLinks: [{ jiraId: "COC-2627", status: "domain-policy-only", sourcePath, preview },
        { jiraId: "COC-2629", status: "pending", sourcePath: null, preview: null }] };
    const initial = { ...entry, brId: "BR-050", title: "Commentary" };
    mock.on("GET /api/v1/me/notifications/unread-count", json(200, { unread: 0 }));
    mock.on("GET /api/v1/dev/traceability", json(200, { items: [initial, entry] }));
    mock.on("GET /api/v1/dev/traceability/BR-050", json(200, initial));
    mock.on("GET /api/v1/dev/traceability/BR-055", json(200, entry));
    mock.on("GET /api/v1/dev/traceability/BR-055/readiness", json(200, { brId: "BR-055", jiraIds: ["COC-2627"], mode: "synthetic-policy-execution", sourcePath,
      cases: [{ enabled: true, sourceVerified: true, targetsDefined: true, section: "3/5", allowed: true }] }));
    signInWith([], { username: "sqlite-dev-admin" });
    const me = useAuthStore.getState().me!;
    useAuthStore.setState({ me: { ...me, isSystemAdmin: true } });
    useTraceStore.getState().setEnabled(true);
    renderRoute("/dev/br/tct");
    fireEvent.change(await screen.findByRole("combobox", { name: "Select BR" }), { target: { value: "BR-055" } });
    await screen.findByText("COC-2629 — Pending");
    expect(screen.queryByRole("link", { name: "COC-2629" })).not.toBeInTheDocument();
    const links = await screen.findAllByRole("link", { name: "COC-2627" });
    fireEvent.click(links[0]);
    expect(await screen.findByRole("heading", { level: 1, name: "BR-055 — AI update readiness" })).toHaveClass("br-change-title");
    expect(await screen.findByText("Ready to prepare")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open API response (GET)" })).toHaveAttribute("href", preview.apiPath);
    expect(screen.queryByRole("link", { name: "Backend policy source" })).not.toBeInTheDocument();
    expect(screen.getByText(/API trace ON/)).toBeInTheDocument();
    expect(screen.getByText(sourcePath)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "BR / JIRA" }));
    expect(screen.getByRole("heading", { level: 1, name: "AI update readiness" })).toBeInTheDocument();
    expect(screen.queryByText("COC-2627 (selected)")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Open API response (GET)" })).not.toBeInTheDocument();
  });
});

describe("PMO policy preview", () => {
  it("shows identifiers only while tracing is on and calls the eligibility API", async () => {
    const mock = mockApi();
    mock.on("GET /api/v1/me/notifications/unread-count", json(200, { unread: 0 }));
    mock.on("GET /api/v1/dev/traceability/BR-057/eligibility", call => {
      expect(call.path).toBe("/api/v1/dev/traceability/BR-057/eligibility?totalMyr=249999.99");
      return json(200, { eligibility: "eligible", totalMyr: "249999.99" });
    });
    signInWith([], { username: "sqlite-dev-admin" });
    const me = useAuthStore.getState().me!;
    useAuthStore.setState({ me: { ...me, isSystemAdmin: true } });
    renderRoute("/dev/gate/project-eligibility");
    expect(await screen.findByRole("heading", { level: 1, name: "Project eligibility" })).toBeInTheDocument();
    expect(screen.queryByText("COC-2646", { exact: true })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Back to GATE / PMO tracker" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "BR / JIRA" }));
    expect(screen.getByText("COC-2646", { exact: true })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to GATE / PMO tracker" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Total implementation cost (MYR)" }), { target: { value: "249999.99" } });
    fireEvent.click(screen.getByRole("button", { name: "Check eligibility" }));
    expect(await screen.findByText("Eligible for MVP1a")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "BR / JIRA" }));
    expect(screen.queryByText("COC-2646", { exact: true })).not.toBeInTheDocument();
    expect(screen.getByText("Eligible for MVP1a")).toBeInTheDocument();
  });
});

describe("Tracker direct navigation", () => {
  it("redirects a saved tracker URL while tracing is off without loading the inventory", async () => {
    const mock = mockApi();
    mock.on("GET /api/v1/me/notifications/unread-count", json(200, { unread: 0 }));
    signInWith([], { username: "sqlite-dev-admin" });
    const me = useAuthStore.getState().me!;
    useAuthStore.setState({ me: { ...me, isSystemAdmin: true } });
    const { here } = renderRoute("/dev/br/gate");
    expect(await screen.findByRole("heading", { level: 1, name: "Project eligibility" })).toBeInTheDocument();
    expect(here()).toBe("/dev/gate/project-eligibility");
    expect(mock.callsTo("GET /api/v1/dev/traceability")).toHaveLength(0);
  });
});
