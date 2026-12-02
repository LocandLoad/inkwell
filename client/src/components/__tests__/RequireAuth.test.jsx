// client/src/components/__tests__/RequireAuth.test.jsx
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { test, expect, beforeEach } from "vitest";
import { RequireAuth } from "../RequireAuth";
import { saveToken } from "../../lib/auth";

beforeEach(() => {
    localStorage.clear();
});

function renderAtWrite() {
    render(
        <MemoryRouter initialEntries={["/write"]}>
            <Routes>
                <Route path="/login" element={<p>Login page</p>} />
                <Route
                    path="/write"
                    element={
                        <RequireAuth>
                            <p>Editor page</p>
                        </RequireAuth>
                    }
                />
            </Routes>
        </MemoryRouter>
    );
}

test("sends a signed-out visitor to /login", () => {
    renderAtWrite();
    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Editor page")).not.toBeInTheDocument();
});

test("renders the protected page for a signed-in user", () => {
    saveToken("tok-123");
    renderAtWrite();
    expect(screen.getByText("Editor page")).toBeInTheDocument();
});
