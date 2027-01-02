import { beforeEach, describe, expect, it, vi } from "vitest";

import { signIn } from "@/lib/auth/actions";
import { requireDoctor } from "@/lib/auth/signed-in-doctor";

const { neonAuth, query } = vi.hoisted(() => ({
  neonAuth: { getSession: vi.fn(), signIn: { email: vi.fn() } },
  query: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/neon-auth", () => ({ neonAuth }));
vi.mock("@/lib/database", () => ({ database: { query } }));
// The real one also stops the code that calls it, by throwing.
vi.mock("next/navigation", () => ({
  redirect: (address: string) => {
    throw new Error(`redirect to ${address}`);
  },
}));

const SIGNED_IN = { data: { user: { id: "account-1" } }, error: null };

beforeEach(() => {
  neonAuth.getSession.mockResolvedValue(SIGNED_IN);
  query.mockResolvedValue({ rows: [] });
});

describe("requireDoctor", () => {
  it("gives the doctor that the account is linked to", async () => {
    query.mockResolvedValue({ rows: [{ id: "7", name: "Dr Test" }] });
    expect(await requireDoctor()).toEqual({ id: "7", name: "Dr Test" });
    expect(query.mock.calls[0][1]).toEqual(["neon", "account-1"]);
  });

  it("sends a signed-out visitor to the login page", async () => {
    neonAuth.getSession.mockResolvedValue({ data: null, error: null });
    await expect(requireDoctor()).rejects.toThrow("redirect to /login");
    expect(query).not.toHaveBeenCalled();
  });

  it("keeps out an account without a doctor", async () => {
    await expect(requireDoctor()).rejects.toThrow("redirect to /no-access");
  });

  it("does not treat a fault at Neon as being signed out", async () => {
    neonAuth.getSession.mockResolvedValue({
      data: null,
      error: { status: 502, code: "NETWORK_TIMEOUT" },
    });
    await expect(requireDoctor()).rejects.toThrow("NETWORK_TIMEOUT");
  });
});

describe("signIn", () => {
  function trySignIn() {
    const form = new FormData();
    form.set("email", " doctor@example.com ");
    form.set("password", " secret ");
    return signIn({ problem: null, email: "" }, form);
  }

  it("opens the calendar, and keeps spaces in the password", async () => {
    neonAuth.signIn.email.mockResolvedValue({ error: null });
    await expect(trySignIn()).rejects.toThrow("redirect to /");
    expect(neonAuth.signIn.email).toHaveBeenCalledWith({
      email: "doctor@example.com",
      password: " secret ",
    });
  });

  it.each([
    [401, "The email or password is wrong."],
    [429, "Too many tries."],
    [502, "Sign-in isn't working right now."],
  ])("explains error %i", async (status, message) => {
    neonAuth.signIn.email.mockResolvedValue({ error: { status } });
    const result = await trySignIn();
    expect(result.problem).toContain(message);
    expect(result.email).toBe("doctor@example.com");
  });
});
