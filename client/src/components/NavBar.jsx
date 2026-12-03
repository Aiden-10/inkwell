import { NavLink } from "react-router-dom";
import reactLogo from "../assets/react.svg";
import { useAuth } from "../lib/auth-context";

const linkClass = ({ isActive }) =>
    `text-sm ${isActive ? "font-semibold text-indigo-600" : "text-gray-600"}`;

export function NavBar() {
    const { user, signOut } = useAuth();

    return (
        <nav className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-gray-200">
            <div className="flex items-center gap-2">
                <img src={reactLogo} alt="Inkwell" className="w-7 h-7" />
                <span className="font-bold text-lg">Inkwell</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <NavLink to="/" className={linkClass}>Feed</NavLink>
                {user ? (
                    <>
                        <NavLink to="/write" className={linkClass}>Write</NavLink>
                        <span className="text-sm text-gray-600">Signed in as {user.displayName}</span>
                        <button type="button" onClick={signOut} className="text-sm text-indigo-600 underline">
                            Log out
                        </button>
                    </>
                ) : (
                    <>
                        <NavLink to="/login" className={linkClass}>Log in</NavLink>
                        <NavLink to="/register" className={linkClass}>Register</NavLink>
                    </>
                )}
            </div>
        </nav>
    );
}
