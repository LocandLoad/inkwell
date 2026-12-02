// client/src/components/__tests__/PostEditor.test.jsx
//
// A component integration test: renders PostEditor for real, simulates
// real user interaction, and mocks only the network boundary (fetch) —
// everything else (React state, event handlers, rendering) is real.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { vi, test, expect, beforeEach } from "vitest";
import { PostEditor } from "../PostEditor";
import { saveToken, saveUser, getToken, getUser } from "../../lib/auth";
beforeEach(() => {
    globalThis.fetch = vi.fn();
});
test("shows an error message anchored to the form when publish fails", async () => {
    globalThis.fetch.mockResolvedValue({
        ok: false,
        json: async () => ({ error: { message: "Title is required." } }),
    });
    render(<PostEditor />, { wrapper: MemoryRouter });
    await userEvent.type(screen.getByLabelText(/body/i), "Some content");
    await userEvent.click(screen.getByRole("button", { name: /publish/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Title is required.");
});

function renderAtWrite() {
    render(
        <MemoryRouter initialEntries={["/write"]}>
            <Routes>
                <Route path="/" element={<p>Feed page</p>} />
                <Route path="/login" element={<p>Login page</p>} />
                <Route path="/write" element={<PostEditor />} />
            </Routes>
        </MemoryRouter>
    );
}

test("a 401 (expired token) signs the user out and goes to /login", async () => {
    localStorage.clear();
    saveToken("expired-token");
    saveUser({ id: "u1", displayName: "Alice" });
    globalThis.fetch.mockResolvedValue({
        ok: false,
        status: 401,
        json: async () => ({ error: { code: "UNAUTHENTICATED", message: "Invalid or expired token." } }),
    });
    renderAtWrite();
    await userEvent.type(screen.getByLabelText(/title/i), "Hello");
    await userEvent.type(screen.getByLabelText(/body/i), "Some content");
    await userEvent.click(screen.getByRole("button", { name: /publish/i }));
    expect(await screen.findByText("Login page")).toBeInTheDocument();
    expect(getToken()).toBeNull();
    expect(getUser()).toBeNull();
});

test("never sends an authorId; the server takes the author from the token", async () => {
    localStorage.clear();
    saveToken("tok-123");
    saveUser({ id: "u1", displayName: "Alice" });
    globalThis.fetch.mockResolvedValue({ ok: true, status: 201, json: async () => ({}) });
    renderAtWrite();
    await userEvent.type(screen.getByLabelText(/title/i), "Hello");
    await userEvent.type(screen.getByLabelText(/body/i), "Some content");
    await userEvent.click(screen.getByRole("button", { name: /publish/i }));
    expect(await screen.findByText("Feed page")).toBeInTheDocument();
    const [, options] = globalThis.fetch.mock.calls[0];
    expect(JSON.parse(options.body)).toEqual({ title: "Hello", body: "Some content" });
    expect(options.headers.Authorization).toBe("Bearer tok-123");
});