// client/src/components/__tests__/PostCard.test.jsx
import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import { PostCard } from "../PostCard";

const post = {
    id: "p1",
    title: "Hello, Inkwell",
    body: "My first real post.",
    // Midday UTC, so the calendar date is the same in every test-runner time zone.
    publishedAt: "2026-12-02T12:00:00.000Z",
    author: { id: "u1", displayName: "Alice" },
};

test("shows the author's name", () => {
    render(<PostCard post={post} />);
    expect(screen.getByText(/By Alice/)).toBeInTheDocument();
});

test("shows the publish date in a machine-readable <time> element", () => {
    render(<PostCard post={post} />);
    const time = screen.getByText("December 2, 2026");
    expect(time.tagName).toBe("TIME");
    expect(time).toHaveAttribute("dateTime", "2026-12-02T12:00:00.000Z");
});
