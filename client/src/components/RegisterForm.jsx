import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth-context";

export function RegisterForm() {
    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);

    const navigate = useNavigate();
    const { signIn } = useAuth();

    async function handleRegister(event) {
        event.preventDefault();
        setSubmitting(true);
        setErrorMessage(null);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ displayName, email, password })
            });

            if (!response.ok) {
                const { error } = await response.json();
                setErrorMessage(error.message);
                return;
            }

            signIn(await response.json());
            navigate("/");
        } catch {
            setErrorMessage("Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    const inputClass = "mt-1 block w-full rounded border-gray-300 shadow-sm";
    const labelClass = "block text-sm font-medium text-gray-700";

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Register</h1>

            <form className="space-y-4" onSubmit={handleRegister}>
                <div>
                    <label htmlFor="register-display-name" className={labelClass}>Display name</label>
                    <input
                        id="register-display-name"
                        autoComplete="nickname"
                        required
                        value={displayName}
                        onChange={(event) => setDisplayName(event.target.value)}
                        className={inputClass}
                    />
                </div>
                <div>
                    <label htmlFor="register-email" className={labelClass}>Email</label>
                    <input
                        id="register-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={inputClass}
                        aria-describedby={errorMessage ? "register-error" : undefined}
                    />
                </div>
                <div>
                    <label htmlFor="register-password" className={labelClass}>Password</label>
                    <input
                        id="register-password"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className={inputClass}
                        aria-describedby="register-password-hint"
                    />
                    <p id="register-password-hint" className="mt-1 text-sm text-gray-600">
                        Use at least 8 characters.
                    </p>
                </div>

                {errorMessage && (
                    <p id="register-error" role="alert" className="text-sm text-red-600">{errorMessage}</p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full md:w-auto min-h-[44px] rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
                >
                    {submitting ? "Registering…" : "Register"}
                </button>
            </form>

            <p className="mt-4 text-sm text-gray-600">
                Already have an account? <Link to="/login" className="text-indigo-600 underline">Log in</Link>
            </p>
        </div>
    );
}
