import { render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { Feed } from "../Feed";

afterEach(() => vi.unstubAllGlobals());

test("shows the author and publish date from the feed response", async () => {
    const publishedAt = "2026-12-02T15:00:00.000Z";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
            posts: [{
                id: "p1",
                title: "Hello",
                body: "My post",
                author: { displayName: "Ada" },
                publishedAt,
            }],
        }),
    }));

    render(<Feed />, { wrapper: MemoryRouter });

    expect(await screen.findByText("By Ada")).toBeVisible();
    expect(screen.getByText(new Date(publishedAt).toLocaleDateString()))
        .toHaveAttribute("datetime", publishedAt);
});

test("shows an error instead of leaving the feed loading when the request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    render(<Feed />, { wrapper: MemoryRouter });

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load posts");
    expect(screen.queryByText("Loading posts…")).not.toBeInTheDocument();
});
