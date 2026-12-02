// client/src/components/__tests__/NavBar.test.jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { test, expect, beforeEach } from "vitest";
import { NavBar } from "../NavBar";
import { saveToken, saveUser, getToken, getUser } from "../../lib/auth";

beforeEach(() => {
    localStorage.clear();
});

test("signed out: shows Log in and Register, not Write or Log out", () => {
    render(<NavBar />, { wrapper: MemoryRouter });
    expect(screen.getByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Write" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Log out" })).not.toBeInTheDocument();
});

test("signed in: shows Write, the user's name and Log out, not Log in or Register", () => {
    saveToken("tok-123");
    saveUser({ id: "u1", displayName: "Alice" });
    render(<NavBar />, { wrapper: MemoryRouter });
    expect(screen.getByRole("link", { name: "Write" })).toBeInTheDocument();
    expect(screen.getByText("Signed in as Alice")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Register" })).not.toBeInTheDocument();
});

test("Log out clears the stored token and user and shows the signed-out links", async () => {
    saveToken("tok-123");
    saveUser({ id: "u1", displayName: "Alice" });
    render(<NavBar />, { wrapper: MemoryRouter });
    await userEvent.click(screen.getByRole("button", { name: "Log out" }));
    expect(getToken()).toBeNull();
    expect(getUser()).toBeNull();
    expect(await screen.findByRole("link", { name: "Log in" })).toBeInTheDocument();
    expect(screen.queryByText(/Signed in as/)).not.toBeInTheDocument();
});
