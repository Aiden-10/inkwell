import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "../../App";

const publicUser = { id: "u1", displayName: "Ada" };

beforeEach(() => {
    window.history.replaceState(null, "", "/");
    localStorage.clear();
    vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => vi.unstubAllGlobals());

async function submitRegistration() {
    window.history.replaceState(null, "", "/register");
    render(<App />);
    await userEvent.type(screen.getByLabelText("Display name"), "Ada");
    await userEvent.type(screen.getByLabelText("Email"), "ada@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "correcthorse");
    await userEvent.click(screen.getByRole("button", { name: "Register" }));
}

test("registers and signs in, then updates navigation and storage on logout", async () => {
    globalThis.fetch
        .mockResolvedValueOnce({ ok: true, json: async () => ({ user: publicUser, accessToken: "token" }) })
        .mockResolvedValueOnce({ ok: true, json: async () => ({ posts: [] }) });

    await submitRegistration();

    expect(await screen.findByRole("heading", { name: "Feed" })).toBeVisible();
    expect(screen.getByText("Signed in as Ada")).toBeVisible();
    expect(screen.getByRole("link", { name: "Write", exact: true })).toBeVisible();
    expect(globalThis.fetch).toHaveBeenCalledWith("/api/auth/register", expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ displayName: "Ada", email: "ada@example.com", password: "correcthorse" }),
    }));
    expect(localStorage.getItem("inkwell_access_token")).toBe("token");
    expect(JSON.parse(localStorage.getItem("inkwell_user"))).toEqual(publicUser);

    await userEvent.click(screen.getByRole("button", { name: "Log out" }));

    expect(screen.getByRole("link", { name: "Log in" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Register" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Write", exact: true })).not.toBeInTheDocument();
    expect(localStorage.getItem("inkwell_access_token")).toBeNull();
    expect(localStorage.getItem("inkwell_user")).toBeNull();
});

test("shows the server's duplicate email message on the registration form", async () => {
    globalThis.fetch.mockResolvedValue({
        ok: false,
        json: async () => ({ error: { message: "This email is already registered." } }),
    });

    await submitRegistration();

    expect(await screen.findByRole("alert")).toHaveTextContent("This email is already registered.");
    expect(window.location.pathname).toBe("/register");
    expect(localStorage.getItem("inkwell_access_token")).toBeNull();
});

test("redirects an unauthenticated writer with corrupted storage to login", async () => {
    localStorage.setItem("inkwell_access_token", "old-token");
    localStorage.setItem("inkwell_user", "{");
    window.history.replaceState(null, "", "/write");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Log In" })).toBeVisible();
    expect(window.location.pathname).toBe("/login");
    expect(screen.queryByRole("button", { name: "Publish" })).not.toBeInTheDocument();
});
