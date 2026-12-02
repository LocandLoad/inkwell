// client/src/components/NavBar.jsx
//
// Base (unprefixed) classes target mobile first (Section 4.5).
// md: and lg: prefixes layer on enhancements for larger viewports —
// never the reverse.
//
// Signed-in state lives in localStorage (lib/auth.js). Every sign-in,
// registration and sign-out ends in a navigation, so subscribing to the
// location is enough to re-read it at the right moments.
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import image from "../assets/Inkwell.png";
import { getUser, signOut } from "../lib/auth";

const linkClass = ({ isActive }) =>
    `text-sm ${isActive ? "font-semibold text-indigo-600" : "text-gray-600"}`;

export function NavBar() {
    useLocation(); // re-render on navigation so the signed-in state stays current
    const navigate = useNavigate();
    const user = getUser();
    function handleLogout() {
        signOut();
        navigate("/");
    }
    return (
        <nav className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <div className="flex gap-4">
                <span className="font-bold text-lg">Inkwell</span>
                <img src={image} alt="Inkwell Icon" width="100" height="100"></img>
            </div>
            <div className="flex flex-wrap items-center gap-4">
                <NavLink to="/" className={linkClass}>
                    Feed
                </NavLink>
                {user ? (
                    <>
                        <NavLink to="/write" className={linkClass}>
                            Write
                        </NavLink>
                        <span className="text-sm text-gray-600">
                            Signed in as {user.displayName}
                        </span>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="text-sm text-gray-600 underline"
                        >
                            Log out
                        </button>
                    </>
                ) : (
                    <>
                        <NavLink to="/login" className={linkClass}>
                            Log in
                        </NavLink>
                        <NavLink to="/register" className={linkClass}>
                            Register
                        </NavLink>
                    </>
                )}
            </div>
        </nav>
    );
}
