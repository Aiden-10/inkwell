// server/src/services/__tests__/auth.service.test.js
//
// Section 4.6: AuthService is tested in isolation using hand-written
// test doubles for its dependencies, not the real database or a real
// TokenService — this test verifies ONLY AuthService's own logic.

import { jest } from "@jest/globals";
import bcrypt from "bcrypt";

const mockUserRepository = {
    findByEmail: jest.fn(),
    create: jest.fn(),
};

const mockTokenService = {
    issueTokens: jest.fn(() => ({
        accessToken: "fake-access",
        refreshToken: "fake-refresh",
    })),
};

jest.unstable_mockModule("../../repositories/user.repository.js", () => ({
    UserRepository: mockUserRepository,
}));

jest.unstable_mockModule("../token.service.js", () => ({
    TokenService: mockTokenService,
}));

const {
    AuthService,
    EmailAlreadyRegisteredError,
    InvalidCredentialsError,
    WeakPasswordError,
    ValidationError,
} = await import("../auth.service.js");

beforeEach(() => {
    jest.clearAllMocks();
});

describe("AuthService.login", () => {
    test("rejects an incorrect password with InvalidCredentialsError", async () => {
        mockUserRepository.findByEmail.mockResolvedValue({
            id: "u1",
            passwordHash: await bcrypt.hash("correcthorse", 4),
        });

        await expect(
            AuthService.login({ email: "a@x.com", password: "wrongpassword" })
        ).rejects.toBeInstanceOf(InvalidCredentialsError);
        expect(mockTokenService.issueTokens).not.toHaveBeenCalled();
    });

    test("returns the public user alongside the issued tokens", async () => {
        mockUserRepository.findByEmail.mockResolvedValue({
            id: "u1",
            email: "a@x.com",
            displayName: "Alice",
            passwordHash: await bcrypt.hash("correcthorse", 4),
        });

        await expect(AuthService.login({ email: "a@x.com", password: "correcthorse" }))
            .resolves.toEqual({
                user: { id: "u1", displayName: "Alice" },
                accessToken: "fake-access",
                refreshToken: "fake-refresh",
            });
    });
});

describe("AuthService.register", () => {
    test("creates a user and issues tokens for valid input (row 1)", async () => {
        mockUserRepository.findByEmail.mockResolvedValue(null);
        mockUserRepository.create.mockResolvedValue({
            id: "u1",
            email: "a@x.com",
            displayName: "Alice",
            passwordHash: "private-hash",
        });

        const result = await AuthService.register({
            email: "a@x.com",
            displayName: "Alice",
            password: "correcthorse",
        });

        expect(result.user).toEqual({ id: "u1", displayName: "Alice" });
        expect(result.accessToken).toBe("fake-access");
    });

    test("rejects an already-registered email (row 2)", async () => {
        mockUserRepository.findByEmail.mockResolvedValue({ id: "existing" });

        await expect(
            AuthService.register({
                email: "a@x.com",
                displayName: "Alice",
                password: "correcthorse",
            })
        ).rejects.toBeInstanceOf(EmailAlreadyRegisteredError);
    });

    test("rejects a 7-character password (row 3, boundary)", async () => {
        mockUserRepository.findByEmail.mockResolvedValue(null);

        await expect(
            AuthService.register({
                email: "a@x.com",
                displayName: "Alice",
                password: "1234567",
            })
        ).rejects.toBeInstanceOf(WeakPasswordError);
    });

    test("accepts an 8-character password (row 4, boundary)", async () => {
        mockUserRepository.findByEmail.mockResolvedValue(null);
        mockUserRepository.create.mockResolvedValue({ id: "u1" });

        await expect(
            AuthService.register({
                email: "a@x.com",
                displayName: "Alice",
                password: "12345678",
            })
        ).resolves.toBeDefined();
    });

    test("rejects a missing email (row 5, white-box branch)", async () => {
        await expect(
            AuthService.register({
                email: "",
                displayName: "Alice",
                password: "correcthorse",
            })
        ).rejects.toBeInstanceOf(ValidationError);
    });

    test("converts a repository failure into EmailAlreadyRegisteredError, not a leaked error (row 6, white-box branch)", async () => {
        mockUserRepository.findByEmail.mockResolvedValue(null);
        mockUserRepository.create.mockRejectedValue(
            new Error("unique constraint violated")
        );

        await expect(
            AuthService.register({
                email: "a@x.com",
                displayName: "Alice",
                password: "correcthorse",
            })
        ).rejects.toBeInstanceOf(EmailAlreadyRegisteredError);
    });
});
