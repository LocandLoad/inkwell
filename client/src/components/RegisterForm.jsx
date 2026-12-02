// client/src/components/RegisterForm.jsx
//
// Same structure as LoginForm: one state machine, one error message
// anchored to the form, and the same save-then-navigate success path.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveToken, saveUser } from "../lib/auth";
const STATES = { IDLE: "idle", EDITING: "editing", SUBMITTING: "submitting" };
const MIN_PASSWORD_LENGTH = 8; // matches AuthService's server-side rule
export function RegisterForm() {
    const [status, setStatus] = useState(STATES.IDLE);
    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState(null);
    const navigate = useNavigate();
    async function handleRegister() {
        if (password.length < MIN_PASSWORD_LENGTH) {
            setErrorMessage(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
            setStatus(STATES.EDITING);
            return;
        }
        setStatus(STATES.SUBMITTING);
        setErrorMessage(null);
        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ displayName, email, password }),
            });
            if (!response.ok) {
                const { error } = await response.json();
                setErrorMessage(error.message);
                setStatus(STATES.EDITING);
                return;
            }
            const { accessToken, user } = await response.json();
            saveToken(accessToken);
            saveUser(user);
            navigate("/");
        } catch {
            setErrorMessage("Something went wrong. Please try again.");
            setStatus(STATES.EDITING);
        }
    }
    const describedBy = errorMessage ? "register-error" : undefined;
    return (
    <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Register</h1>
        <form
            className="space-y-4"
            onSubmit={(e) => {
                e.preventDefault();
                handleRegister();
            }}
        >
            <div>
                <label
                    htmlFor="register-display-name"
                    className="block text-sm font-medium text-gray-700"
                >
                    Display name
                </label>
                <input
                    id="register-display-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => {
                        setDisplayName(e.target.value);
                        setStatus(STATES.EDITING);
                    }}
                    className="mt-1 block w-full rounded border-gray-300 shadow-sm"
                    aria-describedby={describedBy}
                />
            </div>
            <div>
                <label
                    htmlFor="register-email"
                    className="block text-sm font-medium text-gray-700"
                >
                    Email
                </label>
                <input
                    id="register-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        setStatus(STATES.EDITING);
                    }}
                    className="mt-1 block w-full rounded border-gray-300 shadow-sm"
                    aria-describedby={describedBy}
                />
            </div>
            <div>
                <label
                    htmlFor="register-password"
                    className="block text-sm font-medium text-gray-700"
                >
                    Password
                </label>
                <input
                    id="register-password"
                    type="password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setStatus(STATES.EDITING);
                    }}
                    className="mt-1 block w-full rounded border-gray-300 shadow-sm"
                    aria-describedby={describedBy}
                />
            </div>
            {errorMessage && (
            <p id="register-error" role="alert" className="text-sm text-red-600">
                {errorMessage}
            </p>
            )}
            <button
                type="submit"
                disabled={status === STATES.SUBMITTING}
                className="w-full md:w-auto min-h-[44px] rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
            >
                {status === STATES.SUBMITTING ? "Registering…" : "Register"}
            </button>
        </form>
    </div>
    );
}
