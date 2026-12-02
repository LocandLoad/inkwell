// client/src/components/RequireAuth.jsx
//
// Route guard: pages that need a signed-in user render only when a token
// is stored; otherwise the visitor is sent to /login. The server still
// enforces this with requireAuth — this guard is for the user's sake.
import { Navigate } from "react-router-dom";
import { getToken } from "../lib/auth";
export function RequireAuth({ children }) {
    return getToken() ? children : <Navigate to="/login" replace />;
}
