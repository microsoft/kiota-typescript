/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { AccessTokenProvider, AllowedHostsValidator, BaseBearerTokenAuthenticationProvider } from "@microsoft/kiota-abstractions";
import { trace } from "@opentelemetry/api";
import { assert, beforeEach, describe, expect, it, vi } from "vitest";

import { AuthorizationHandler, CompressionHandler, ObservabilityOptionKey, ObservabilityOptionsImpl } from "../../../src";
import { CustomFetchHandler } from "../../../src/middlewares/customFetchHandler";
import { DummyFetchHandler } from "./dummyFetchHandler";

describe("AuthorizationHandler", () => {
	let authorizationHandler: AuthorizationHandler;
	let nextMiddleware: DummyFetchHandler;
	let tokenProvider: AccessTokenProvider;

	beforeEach(() => {
		nextMiddleware = new DummyFetchHandler();
		const validator = new AllowedHostsValidator();
		tokenProvider = {
			getAuthorizationToken: async () => "New Token",
			getAllowedHostsValidator: () => validator,
		};
		const provider = new BaseBearerTokenAuthenticationProvider(tokenProvider);
		authorizationHandler = new AuthorizationHandler(provider);
		authorizationHandler.next = nextMiddleware;
	});

	it("should not add a header if authorization header exists", async () => {
		const url = "https://example.com";
		const requestInit = {
			headers: {
				Authorization: "Bearer Existing Token",
			},
		};
		nextMiddleware.setResponses([new Response("ok", { status: 200 })]);

		await authorizationHandler.execute(url, requestInit);

		expect((requestInit.headers as Record<string, string>)["Authorization"]).toBe("Bearer Existing Token");
	});

	it("should attempt to authenticate when the header does not exist", async () => {
		const url = "https://example.com";
		const requestInit = { headers: {} };
		nextMiddleware.setResponses([new Response("ok", { status: 200 })]);

		await authorizationHandler.execute(url, requestInit);

		expect((requestInit.headers as Record<string, string>)["Authorization"]).toBe("Bearer New Token");
	});

	it("replaces the bearer token on claims replay when the request body is compressed", async () => {
		const claims = "required-claims";
		tokenProvider.getAuthorizationToken = async (_url, context) => (context?.claims === claims ? "claims-token" : "initial-token");
		const compression = new CompressionHandler();
		authorizationHandler.next = compression;
		const sent: { authorization: string | null; encoding: string | null }[] = [];
		compression.next = new CustomFetchHandler(async (url, init) => {
			const headers = new Headers(init.headers);
			sent.push({ authorization: headers.get("Authorization"), encoding: headers.get("Content-Encoding") });
			if (sent.length !== 1) return new Response(null, { status: 200 });
			const response = new Response(null, { status: 401, headers: { "WWW-Authenticate": `Bearer claims="${claims}"` } });
			Object.defineProperty(response, "url", { value: url });
			return response;
		});

		const response = await authorizationHandler.execute("https://example.com", { method: "POST", body: "payload" });
		expect(response.status).toBe(200);
		expect(sent).toEqual([
			{ authorization: "Bearer initial-token", encoding: "gzip" },
			{ authorization: "Bearer claims-token", encoding: "gzip" },
		]);
	});

	it.each(["", "https://other.example.test/challenge", "http://example.com/challenge", "https://example.com:8443/challenge"])("does not retry a claims challenge from response URL %j", async (responseUrl) => {
		const getAuthorizationToken = vi.spyOn(tokenProvider, "getAuthorizationToken");
		const response = new Response(null, { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"' } });
		Object.defineProperty(response, "url", { value: responseUrl });
		nextMiddleware.setResponses([response]);
		const execute = vi.spyOn(nextMiddleware, "execute");

		expect(await authorizationHandler.execute("https://example.com", { headers: {} })).toBe(response);
		expect(getAuthorizationToken).toHaveBeenCalledTimes(1);
		expect(execute).toHaveBeenCalledTimes(1);
	});

	it.each(["redirected", "stream"])("does not retry a challenge when the final request is %s", async (kind) => {
		const url = "https://example.com/";
		const challenge = new Response(null, { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"' } });
		Object.defineProperties(challenge, { url: { value: url }, redirected: { value: kind === "redirected" } });
		const send = vi.fn().mockResolvedValue(challenge);
		authorizationHandler.next = new CustomFetchHandler(send);
		const getAuthorizationToken = vi.spyOn(tokenProvider, "getAuthorizationToken");
		const body = kind === "stream" ? new ReadableStream() : "payload";

		expect(await authorizationHandler.execute(url, { method: "POST", body })).toBe(challenge);
		expect(send).toHaveBeenCalledTimes(1);
		expect(getAuthorizationToken).toHaveBeenCalledTimes(1);
	});

	it("replays without waiting for challenge body cancellation", async () => {
		const url = "https://example.com/";
		const challenge = new Response("challenge", { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"' } });
		Object.defineProperty(challenge, "url", { value: url });
		const retained = challenge.clone();
		const success = new Response(null, { status: 200 });
		authorizationHandler.next = new CustomFetchHandler(vi.fn().mockResolvedValueOnce(challenge).mockResolvedValueOnce(success));
		try {
			expect(await authorizationHandler.execute(url, {})).toBe(success);
		} finally {
			await retained.text();
		}
	});

	it.skipIf(typeof document !== "undefined")("retries a same-origin claims challenge for a relative worker URL", async () => {
		vi.stubGlobal("location", new URL("https://example.com/workers/client.js"));
		try {
			const getAuthorizationToken = vi.spyOn(tokenProvider, "getAuthorizationToken");
			const challenge = new Response(null, { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"' } });
			Object.defineProperty(challenge, "url", { value: "https://example.com/api/messages" });
			const success = new Response(null, { status: 200 });
			const fetch = vi.fn().mockResolvedValueOnce(challenge).mockResolvedValueOnce(success);
			authorizationHandler.next = new CustomFetchHandler(fetch);

			expect(await authorizationHandler.execute("/api/messages", { headers: {} })).toBe(success);
			expect(getAuthorizationToken).toHaveBeenLastCalledWith("https://example.com/api/messages", { claims: "test" });
		} finally {
			vi.unstubAllGlobals();
		}
	});

	describe("observability", () => {
		it("encloses downstream execution and records exception on failure", async () => {
			let spanEnded = false;
			let recordedException: unknown;
			const testSpan = {
				setAttribute: () => {},
				addEvent: () => {},
				recordException: (err: unknown) => {
					recordedException = err;
				},
				end: () => {
					spanEnded = true;
				},
			};
			const tracer = {
				startActiveSpan: (_name: string, callback: (span: typeof testSpan) => Promise<Response>) => {
					return callback(testSpan);
				},
			};
			const getTracerSpy = vi.spyOn(trace, "getTracer").mockReturnValue(tracer as any);
			let releaseDownstream: (() => void) | undefined;
			const downstreamBlocked = new Promise<void>((resolve) => {
				releaseDownstream = resolve;
			});
			nextMiddleware.execute = async () => {
				await downstreamBlocked;
				assert.isFalse(spanEnded);
				throw new Error("downstream auth failure");
			};

			try {
				const execution = authorizationHandler.execute("https://example.com", { headers: {} }, { [ObservabilityOptionKey]: new ObservabilityOptionsImpl() });
				await vi.waitFor(() => assert.isDefined(releaseDownstream));
				assert.isFalse(spanEnded);
				releaseDownstream?.();
				await execution;
				assert.fail("should have thrown");
			} catch (err: any) {
				assert.equal(err.message, "downstream auth failure");
				assert.isTrue(spanEnded);
				assert.isDefined(recordedException);
			} finally {
				getTracerSpy.mockRestore();
			}
		});

		it("records exception when token acquisition fails", async () => {
			let spanEnded = false;
			let recordedException: unknown;
			const testSpan = {
				setAttribute: () => {},
				addEvent: () => {},
				recordException: (err: unknown) => {
					recordedException = err;
				},
				end: () => {
					spanEnded = true;
				},
			};
			const tracer = {
				startActiveSpan: (_name: string, callback: (span: typeof testSpan) => Promise<Response>) => {
					return callback(testSpan);
				},
			};
			const getTracerSpy = vi.spyOn(trace, "getTracer").mockReturnValue(tracer as any);
			tokenProvider.getAuthorizationToken = async () => {
				assert.isFalse(spanEnded);
				throw new Error("token fetch error");
			};

			try {
				await authorizationHandler.execute("https://example.com", { headers: {} }, { [ObservabilityOptionKey]: new ObservabilityOptionsImpl() });
				assert.fail("should have thrown");
			} catch (err: any) {
				assert.equal(err.message, "token fetch error");
				assert.isTrue(spanEnded);
				assert.isDefined(recordedException);
			} finally {
				getTracerSpy.mockRestore();
			}
		});

		it("sets token_present attribute when authorization header is already provided", async () => {
			let tokenPresentAttribute: unknown;
			const testSpan = {
				setAttribute: (name: string, value: unknown) => {
					if (name === "com.microsoft.kiota.handler.authorization.token_present") {
						tokenPresentAttribute = value;
					}
				},
				addEvent: () => {},
				recordException: () => {},
				end: () => {},
			};
			const tracer = {
				startActiveSpan: (_name: string, callback: (span: typeof testSpan) => Promise<Response>) => {
					return callback(testSpan);
				},
			};
			const getTracerSpy = vi.spyOn(trace, "getTracer").mockReturnValue(tracer as any);
			nextMiddleware.setResponses([new Response("ok", { status: 200 })]);

			try {
				await authorizationHandler.execute("https://example.com", { headers: { Authorization: "Bearer test-token" } }, { [ObservabilityOptionKey]: new ObservabilityOptionsImpl() });
				assert.isTrue(tokenPresentAttribute);
			} finally {
				getTracerSpy.mockRestore();
			}
		});
	});
});
