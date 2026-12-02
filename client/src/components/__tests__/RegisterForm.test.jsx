// client/src/components/__tests__/RegisterForm.test.jsx
//
// Renders RegisterForm for real inside a router and mocks only fetch.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { vi, test, expect, beforeEach } from "vitest";
import { RegisterForm } from "../RegisterForm";
import { getToken, getUser } from "../../lib/auth";

beforeEach(() => {
    localStorage.clear();
    globalThis.fetch = vi.fn();
});

function renderAtRegister() {
    render(
        <MemoryRouter initialEntries={["/register"]}>
            <Routes>
                <Route path="/" element={<p>Feed page</p>} />
                <Route path="/register" element={<RegisterForm />} />
            </Routes>
        </MemoryRouter>
    );
}

async function fillForm({ displayName = "Alice", email = "alice@example.com", password = "correcthorse" } = {}) {
    await userEvent.type(screen.getByLabelText("Display name"), displayName);
    await userEvent.type(screen.getByLabelText("Email"), email);
    await userEvent.type(screen.getByLabelText("Password"), password);
    await userEvent.click(screen.getByRole("button", { name: "Register" }));
}

test("a successful registration signs the user in and goes to the feed", async () => {
    globalThis.fetch.mockResolvedValue({
        ok: true,
        status: 201,
        json: async () => ({ accessToken: "tok-123", user: { id: "u1", displayName: "Alice" } }),
    });
    renderAtRegister();
    await fillForm();
    expect(await screen.findByText("Feed page")).toBeInTheDocument();
    expect(globalThis.fetch).toHaveBeenCalledWith("/api/auth/register", expect.objectContaining({ method: "POST" }));
    const sentBody = JSON.parse(globalThis.fetch.mock.calls[0][1].body);
    expect(sentBody).toEqual({ displayName: "Alice", email: "alice@example.com", password: "correcthorse" });
    expect(getToken()).toBe("tok-123");
    expect(getUser()).toEqual({ id: "u1", displayName: "Alice" });
});

test("shows the server's error on the form and stores nothing", async () => {
    globalThis.fetch.mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ error: { code: "EMAIL_ALREADY_REGISTERED", message: "This email is already registered." } }),
    });
    renderAtRegister();
    await fillForm();
    expect(await screen.findByRole("alert")).toHaveTextContent("This email is already registered.");
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-describedby", "register-error");
    expect(getToken()).toBeNull();
    expect(getUser()).toBeNull();
});

test("rejects a password shorter than 8 characters without calling the server", async () => {
    renderAtRegister();
    await fillForm({ password: "1234567" });
    expect(await screen.findByRole("alert")).toHaveTextContent("Password must be at least 8 characters.");
    expect(globalThis.fetch).not.toHaveBeenCalled();
});
