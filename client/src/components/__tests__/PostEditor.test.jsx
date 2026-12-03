// client/src/components/__tests__/PostEditor.test.jsx
//
// A component integration test: renders PostEditor for real, simulates
// real user interaction, and mocks only the network boundary (fetch) —
// everything else (React state, event handlers, rendering) is real.

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi, test, expect, beforeEach, afterEach } from "vitest";

import { AuthProvider } from "../AuthProvider";
import { PostEditor } from "../PostEditor";

beforeEach(() => {
    localStorage.setItem("inkwell_access_token", "test-token");
    localStorage.setItem("inkwell_user", JSON.stringify({ id: "u1", displayName: "Ada" }));
    vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
});

function renderEditor() {
    render(
        <AuthProvider>
            <MemoryRouter initialEntries={["/write"]}>
                <Routes>
                    <Route path="/write" element={<PostEditor />} />
                    <Route path="/login" element={<h1>Login page</h1>} />
                </Routes>
            </MemoryRouter>
        </AuthProvider>
    );
}

test("shows an error message anchored to the form when publish fails", async () => {
    globalThis.fetch.mockResolvedValue({
        ok: false,
        json: async () => ({
            error: {
                message: "Title is required."
            }
        }),
    });

    renderEditor();

    await userEvent.type(
        screen.getByLabelText(/body/i),
        "Some content"
    );

    await userEvent.click(
        screen.getByRole("button", { name: /publish/i })
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
        "Title is required."
    );
});

test("publishes without a client author ID and signs out on an expired token", async () => {
    globalThis.fetch.mockResolvedValue({ ok: false, status: 401 });
    renderEditor();

    await userEvent.type(screen.getByLabelText("Title"), "My post");
    await userEvent.type(screen.getByLabelText("Body"), "My content");
    await userEvent.click(screen.getByRole("button", { name: "Publish" }));

    expect(await screen.findByRole("heading", { name: "Login page" })).toBeVisible();
    expect(globalThis.fetch).toHaveBeenCalledWith("/api/posts", expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer test-token" }),
        body: JSON.stringify({ title: "My post", body: "My content" }),
    }));
    expect(localStorage.getItem("inkwell_access_token")).toBeNull();
    expect(localStorage.getItem("inkwell_user")).toBeNull();
});
