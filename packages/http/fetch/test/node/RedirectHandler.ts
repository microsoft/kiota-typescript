/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { trace } from "@opentelemetry/api";
import { assert, describe, it, vi } from "vitest";

import { ObservabilityOptionKey, ObservabilityOptionsImpl } from "../../src";

import { RedirectHandlerOptionKey, RedirectHandlerOptions } from "../../src/middlewares/options/redirectHandlerOptions";
import { RedirectHandler } from "../../src/middlewares/redirectHandler";
import { DummyFetchHandler } from "../common/middleware/dummyFetchHandler";

const redirectHandlerOptions = new RedirectHandlerOptions();
const redirectHandler = new RedirectHandler();
describe("RedirectHandler.ts", () => {
	describe("constructor", () => {
		it("Should create an instance with given options", () => {
			const handler = new RedirectHandler(redirectHandlerOptions);
			assert.isDefined(handler["options"]);
		});

		it("Should create an instance with default set of options", () => {
			const handler = new RedirectHandler();
			assert.isDefined(handler["options"]);
		});
	});

	describe("isRedirect", () => {
		it("Should return true for response having 301 status code", () => {
			const response = new Response("Dummy", {
				status: 301,
			});
			assert.isTrue(redirectHandler["isRedirect"](response as any));
		});

		it("Should return true for response having 302 status code", () => {
			const response = new Response("Dummy", {
				status: 302,
			});
			assert.isTrue(redirectHandler["isRedirect"](response as any));
		});

		it("Should return true for response having 303 status code", () => {
			const response = new Response("Dummy", {
				status: 303,
			});
			assert.isTrue(redirectHandler["isRedirect"](response as any));
		});

		it("Should return true for response having 307 status code", () => {
			const response = new Response("Dummy", {
				status: 307,
			});
			assert.isTrue(redirectHandler["isRedirect"](response as any));
		});

		it("Should return true for response having 308 status code", () => {
			const response = new Response("Dummy", {
				status: 308,
			});
			assert.isTrue(redirectHandler["isRedirect"](response as any));
		});

		it("Should return false for non redirect status codes", () => {
			const response = new Response("Dummy", {
				status: 200,
			});
			assert.isFalse(redirectHandler["isRedirect"](response as any));
		});
	});

	describe("hasLocationHeader", () => {
		it("Should return true for response with location header", () => {
			const res = new Response("Dummy", {
				status: 301,
				headers: {
					location: "https://dummylocation.microsoft.com",
				},
			});
			assert.isTrue(redirectHandler["hasLocationHeader"](res));
		});

		it("Should return false for response without location header", () => {
			const res = new Response("Dummy", {
				status: 301,
			});
			assert.isFalse(redirectHandler["hasLocationHeader"](res as any));
		});
	});

	describe("getLocationHeader", () => {
		it("Should return location from response", () => {
			const location = "https://dummylocation.microsoft.com";
			const res = new Response("Dummy", {
				status: 301,
				headers: {
					location,
				},
			});
			assert.equal(redirectHandler["getLocationHeader"](res as any), location);
		});

		it("Should return null for response without location header", () => {
			const res = new Response("Dummy", {
				status: 301,
			});
			assert.equal(redirectHandler["getLocationHeader"](res as any), null);
		});
	});

	describe("isRelativeURL", () => {
		it("Should return true for a relative url", () => {
			const url = "/graphproxy/me";
			assert.isTrue(redirectHandler["isRelativeURL"](url));
		});

		it("Should return false for a absolute url", () => {
			const url = "https://graph.microsoft.com/v1.0/graphproxy/me";
			assert.isFalse(redirectHandler["isRelativeURL"](url));
		});

		it("Should return true for a relative url containing an absolute url in its query string", () => {
			const url = "/graphproxy/login?returnUrl=https://contoso.com/home";
			assert.isTrue(redirectHandler["isRelativeURL"](url));
		});

		it("Should return true for a relative url containing an absolute url in its path", () => {
			const url = "graphproxy/https://contoso.com";
			assert.isTrue(redirectHandler["isRelativeURL"](url));
		});

		it("Should return false for an absolute url with an upper case scheme", () => {
			const url = "HTTPS://graph.microsoft.com/v1.0/me";
			assert.isFalse(redirectHandler["isRelativeURL"](url));
		});
	});

	describe("relative redirect url resolution", () => {
		it("Should resolve a relative Location against the request url when its query string contains an absolute url", async () => {
			const handler = new RedirectHandler();
			const requestedUrls: string[] = [];
			const dummyNext = new DummyFetchHandler();
			dummyNext.execute = async (url: string) => {
				requestedUrls.push(url);
				if (requestedUrls.length === 1) {
					return new Response("", { status: 302, headers: { Location: "/v1.0/login?returnUrl=https://contoso.com/home" } });
				}
				return new Response("ok", { status: 200 });
			};
			handler.next = dummyNext;

			const response = await handler.execute("https://graph.microsoft.com/v1.0/me", { method: "GET" });

			assert.equal(response.status, 200);
			assert.deepEqual(requestedUrls, ["https://graph.microsoft.com/v1.0/me", "https://graph.microsoft.com/v1.0/login?returnUrl=https://contoso.com/home"]);
		});
	});

	describe("set RedirectOptions in RequestInformation", () => {
		it("Should set the RedirectOptions from the context object", async () => {
			const defaultOptions = new RedirectHandlerOptions();
			const handler = new RedirectHandler(defaultOptions);
			const dummyFetchHandler = new DummyFetchHandler();
			handler.next = dummyFetchHandler;
			const maxRedirects = 2;
			const shouldRedirect = () => true;
			const options = new RedirectHandlerOptions({ maxRedirects: maxRedirects, shouldRedirect: shouldRedirect });

			const requestUrl = "https://example.com";
			const fetchRequestInit = {
				method: "PUT",
				headers: {
					"Content-Type": "application/octet-stream",
				},
			};
			const requestInformationOptions = {
				[RedirectHandlerOptionKey]: options,
			};

			dummyFetchHandler.setResponses([
				new Response(undefined, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "/location",
					},
				}),
				new Response(undefined, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "/location",
					},
				}),
				new Response("RETURNED", { status: 301 }),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["execute"](requestUrl, fetchRequestInit, requestInformationOptions);
			assert.equal(response.status, 301);
			assert.isDefined(response.body);
		});

		it("Should use default options", async () => {
			const handler = new RedirectHandler();
			const dummyFetchHandler = new DummyFetchHandler();
			handler.next = dummyFetchHandler;

			const requestUrl = "https://example.com";
			const fetchRequestInit = {
				method: "PUT",
				headers: {
					"Content-Type": "application/octet-stream",
				},
			};

			const responseBody = {
				test: "TEST",
			};
			const arr = [];
			for (let i = 0; i < 5; i++) {
				arr[i] = new Response(undefined, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "/location",
					},
				});
			}
			dummyFetchHandler.setResponses([...arr, new Response(responseBody as any, { status: 301 })]);

			const response = await handler["execute"](requestUrl, fetchRequestInit);
			assert.equal(response.status, 301);
			assert.isNotNull(response.body);
		});
	});

	describe("executeWithRedirect", async () => {
		const requestUrl = "https://example.com/me";
		const fetchRequestInit = {
			method: "GET",
		};

		const handler = new RedirectHandler();
		const dummyFetchHandler = new DummyFetchHandler();
		handler.next = dummyFetchHandler;

		it("Should not redirect for the redirect count equal to maxRedirects", async () => {
			const maxRedirect = 1;
			const options = new RedirectHandlerOptions({ maxRedirects: maxRedirect });
			const handler = new RedirectHandler(options);
			handler.next = dummyFetchHandler;
			dummyFetchHandler.setResponses([new Response("", { status: 301 }), new Response("ok", { status: 200 }) as any]);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, maxRedirect, options);
			assert.equal(response.status, 301);
		});

		it("Should not redirect for the non redirect response", async () => {
			const options = new RedirectHandlerOptions();
			const handler = new RedirectHandler(options);
			handler.next = dummyFetchHandler;
			dummyFetchHandler.setResponses([new Response("", { status: 200 })] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, options);
			assert.equal(response.status, 200);
		});

		it("Should not redirect for the redirect response without location header", async () => {
			dummyFetchHandler.setResponses([new Response("", { status: 301 }), new Response("ok", { status: 200 }) as any]);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.equal(response.status, 301);
		});

		it("Should not redirect for shouldRedirect callback returning false", async () => {
			const options = new RedirectHandlerOptions({ maxRedirects: undefined, shouldRedirect: () => false });
			const handler = new RedirectHandler(options);
			handler.next = dummyFetchHandler;
			dummyFetchHandler.setResponses([new Response("", { status: 301 }), new Response("ok", { status: 200 }) as any]);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, options);
			assert.equal(response.status, 301);
		});

		it("Should apply Fetch method, body, and body-header semantics for redirects", async () => {
			const redirectCases = [
				{ status: 301, method: "POST", expectedMethod: "GET", dropsBody: true },
				{ status: 301, method: "PUT", expectedMethod: "PUT", dropsBody: false },
				{ status: 302, method: "POST", expectedMethod: "GET", dropsBody: true },
				{ status: 302, method: "PATCH", expectedMethod: "PATCH", dropsBody: false },
				{ status: 303, method: "PATCH", expectedMethod: "GET", dropsBody: true },
				{ status: 303, method: "GET", expectedMethod: "GET", dropsBody: false },
				{ status: 303, method: "HEAD", expectedMethod: "HEAD", dropsBody: false },
				{ status: 307, method: "POST", expectedMethod: "POST", dropsBody: false },
				{ status: 308, method: "POST", expectedMethod: "POST", dropsBody: false },
			];

			for (const { status, method, expectedMethod, dropsBody } of redirectCases) {
				const fetchRequestInit = {
					method,
					body: "dummy body",
					headers: {
						"content-length": "10",
						"Transfer-Encoding": "chunked",
						"Content-Type": "text/plain",
						"Content-Encoding": "gzip",
						"Content-Language": "en-US",
						"X-Custom-Header": "preserved",
					},
				};
				dummyFetchHandler.setResponses([
					new Response("", {
						status,
						headers: {
							[RedirectHandler["LOCATION_HEADER"]]: "/location",
						},
					}),
					new Response("ok", { status: 200 }),
				] as any);

				const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());

				assert.equal(fetchRequestInit.method, expectedMethod);
				assert.equal(fetchRequestInit.headers["X-Custom-Header"], "preserved");
				if (dropsBody) {
					assert.isUndefined(fetchRequestInit.body);
					assert.notProperty(fetchRequestInit.headers, "content-length");
					assert.notProperty(fetchRequestInit.headers, "Transfer-Encoding");
					assert.notProperty(fetchRequestInit.headers, "Content-Type");
					assert.notProperty(fetchRequestInit.headers, "Content-Encoding");
					assert.notProperty(fetchRequestInit.headers, "Content-Language");
				} else {
					assert.equal(fetchRequestInit.body, "dummy body");
					assert.equal(fetchRequestInit.headers["content-length"], "10");
					assert.equal(fetchRequestInit.headers["Transfer-Encoding"], "chunked");
					assert.equal(fetchRequestInit.headers["Content-Type"], "text/plain");
					assert.equal(fetchRequestInit.headers["Content-Encoding"], "gzip");
					assert.equal(fetchRequestInit.headers["Content-Language"], "en-US");
				}
				assert.equal(response.status, 200);
			}
		});

		it("Should not drop Authorization header for relative url redirect", async () => {
			const requestUrl = "https://example.com/me";
			const fetchRequestInit = {
				method: "POST",
				body: "dummy body",
				headers: {
					Authorization: "Bearer TEST",
				},
			};

			dummyFetchHandler.setResponses([
				new Response("", {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "/location",
					},
				}),
				new Response("ok", { status: 200 }) as any,
			]);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.isDefined(fetchRequestInit.headers["Authorization"]);
			assert.equal(fetchRequestInit.headers["Authorization"], "Bearer TEST");

			assert.equal(response.status, 200);
		});

		it("Should not drop Authorization header for same authority redirect url", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const fetchRequestInit = {
				method: "POST",
				body: "dummy body",
				headers: {
					Authorization: "Bearer TEST",
				},
			};

			dummyFetchHandler.setResponses([
				new Response("", {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://graph.microsoft.com/v2.0/me",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.isDefined(fetchRequestInit.headers["Authorization"]);
			assert.equal(response.status, 200);
		});

		it("Should return success response after successful redirect", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const fetchRequestInit = {
				method: "POST",
				body: "dummy body",
			};

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://graphredirect.microsoft.com/v1.0/me",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.equal(response.status, 200);
		});

		it("Should drop Authorization and Cookie headers for cross-host redirect", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const fetchRequestInit = {
				method: "POST",
				body: "dummy body",
				headers: {
					Authorization: "Bearer TEST",
					Cookie: "session=SECRET",
					"Content-Type": "text/plain",
				},
			};

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://graphredirect.microsoft.com/v1.0/me",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.isUndefined(fetchRequestInit.headers["Authorization"]);
			assert.isUndefined(fetchRequestInit.headers["Cookie"]);
			assert.isUndefined(fetchRequestInit.headers["Content-Type"]);
			assert.isUndefined(fetchRequestInit.body);
			assert.equal(fetchRequestInit.method, "GET");
			assert.equal(response.status, 200);
		});

		it("Should drop authorization, cookie, and proxy-authorization headers regardless of key case for cross-host redirect", async () => {
			// FetchRequestAdapter.getRequestFromRequestInformation lower-cases every header
			// key before it reaches the redirect handler, so the default scrub must be
			// case-insensitive when matching sensitive header names.
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const fetchRequestInit = {
				method: "POST",
				body: "dummy body",
				headers: {
					authorization: "Bearer TEST",
					cookie: "session=SECRET",
					"proxy-authorization": "Basic dXNlcjpwYXNz",
					AUTHORIZATION: "Bearer SHOULDTY",
				},
			};

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://graphredirect.microsoft.com/v1.0/me",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			const finalHeaders = fetchRequestInit.headers as Record<string, string>;
			assert.isUndefined(finalHeaders["authorization"]);
			assert.isUndefined(finalHeaders["cookie"]);
			assert.isUndefined(finalHeaders["proxy-authorization"]);
			assert.isUndefined(finalHeaders["AUTHORIZATION"]);
			assert.equal(response.status, 200);
		});

		it("Should drop Authorization and Cookie headers for scheme change", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const fetchRequestInit = {
				method: "GET",
				headers: {
					Authorization: "Bearer TEST",
					Cookie: "session=SECRET",
				},
			};

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "http://graph.microsoft.com/v1.0/me", // HTTPS -> HTTP
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.isUndefined(fetchRequestInit.headers["Authorization"]);
			assert.isUndefined(fetchRequestInit.headers["Cookie"]);
			assert.equal(response.status, 200);
		});

		it("Should keep Authorization and Cookie headers for same host and scheme", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const fetchRequestInit = {
				method: "GET",
				headers: {
					Authorization: "Bearer TEST",
					Cookie: "session=SECRET",
				},
			};

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://graph.microsoft.com/v2.0/me",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.isDefined(fetchRequestInit.headers["Authorization"]);
			assert.equal(fetchRequestInit.headers["Authorization"], "Bearer TEST");
			assert.isDefined(fetchRequestInit.headers["Cookie"]);
			assert.equal(fetchRequestInit.headers["Cookie"], "session=SECRET");
			assert.equal(response.status, 200);
		});

		it("Should use custom scrubber when provided", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const fetchRequestInit = {
				method: "GET",
				headers: {
					Authorization: "Bearer TEST",
					Cookie: "session=SECRET",
				},
			};

			// Custom scrubber that never removes headers
			const customScrubber = (_headers: Record<string, string>, _originalUrl: string, _newUrl: string) => {
				// Don't remove any headers
			};

			const options = new RedirectHandlerOptions({ scrubSensitiveHeaders: customScrubber });
			const customHandler = new RedirectHandler(options);
			customHandler.next = dummyFetchHandler;

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://evil.attacker.com/steal",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await customHandler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, options);
			// Headers should be kept because custom scrubber doesn't remove them
			assert.isDefined(fetchRequestInit.headers["Authorization"]);
			assert.isDefined(fetchRequestInit.headers["Cookie"]);
			assert.equal(response.status, 200);
		});

		it("Should drop Authorization and Cookie from Headers instance when host changes", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const headers = new Headers();
			headers.set("Authorization", "Bearer TEST");
			headers.set("Cookie", "session=SECRET");
			headers.set("X-Custom", "keep-me");
			const fetchRequestInit = {
				method: "GET",
				headers,
			};

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://evil.attacker.com/steal",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.isNull(headers.get("authorization"));
			assert.isNull(headers.get("cookie"));
			assert.equal(headers.get("x-custom"), "keep-me");
			assert.equal(response.status, 200);
		});

		it("Should drop Authorization and Cookie from tuple array when host changes", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const headers: [string, string][] = [
				["Authorization", "Bearer TEST"],
				["Cookie", "session=SECRET"],
				["X-Custom", "keep-me"],
			];
			const fetchRequestInit = {
				method: "GET",
				headers,
			};

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://evil.attacker.com/steal",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);
			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.isUndefined(headers.find(([key]) => key.toLowerCase() === "authorization"));
			assert.isUndefined(headers.find(([key]) => key.toLowerCase() === "cookie"));
			assert.isDefined(headers.find(([key]) => key.toLowerCase() === "x-custom"));
			assert.equal(response.status, 200);
		});

		it("Should adapt Headers instance and propagate deletions from custom record scrubber", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const headers = new Headers();
			headers.set("Authorization", "Bearer TEST");
			headers.set("X-Custom-Secret", "secret-value");
			headers.set("X-Keep-Me", "keep-value");
			const fetchRequestInit = {
				method: "GET",
				headers,
			};

			// Custom record-based scrubber that deletes custom secret header
			const customScrubber = (hdrRecord: Record<string, string>, originalUrl: string, newUrl: string) => {
				const isDiff = new URL(originalUrl).host !== new URL(newUrl).host;
				if (isDiff) {
					for (const key of Object.keys(hdrRecord)) {
						if (key.toLowerCase() === "authorization" || key.toLowerCase() === "x-custom-secret") {
							delete hdrRecord[key];
						}
					}
					hdrRecord["x-redirected"] = "true";
				}
			};

			const options = new RedirectHandlerOptions({ scrubSensitiveHeaders: customScrubber });
			const customHandler = new RedirectHandler(options);
			customHandler.next = dummyFetchHandler;

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://evil.attacker.com/steal",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);

			const response = await customHandler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, options);
			assert.isNull(headers.get("authorization"));
			assert.isNull(headers.get("x-custom-secret"));
			assert.equal(headers.get("x-keep-me"), "keep-value");
			assert.equal(headers.get("x-redirected"), "true");
			assert.equal(response.status, 200);
		});

		class CrossRealmHeaders {
			private map = new Map<string, string>();
			public get(key: string): string | null {
				return this.map.get(key.toLowerCase()) ?? null;
			}
			public set(key: string, value: string): void {
				this.map.set(key.toLowerCase(), value);
			}
			public delete(key: string): void {
				this.map.delete(key.toLowerCase());
			}
			public forEach(cb: (value: string, key: string) => void): void {
				this.map.forEach(cb);
			}
			public *entries(): IterableIterator<[string, string]> {
				yield* this.map.entries();
			}
			public *[Symbol.iterator](): IterableIterator<[string, string]> {
				yield* this.map.entries();
			}
		}

		it("Should adapt cross-realm Headers instance and propagate deletions from custom record scrubber", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const headers = new CrossRealmHeaders();
			assert.isFalse(headers instanceof Headers);
			headers.set("Authorization", "Bearer TEST");
			headers.set("X-Custom-Secret", "secret-value");
			headers.set("X-Keep-Me", "keep-value");
			const fetchRequestInit = {
				method: "GET",
				headers: headers as unknown as Headers,
			};

			const customScrubber = (hdrRecord: Record<string, string>, originalUrl: string, newUrl: string) => {
				const isDiff = new URL(originalUrl).host !== new URL(newUrl).host;
				if (isDiff) {
					for (const key of Object.keys(hdrRecord)) {
						if (key.toLowerCase() === "authorization" || key.toLowerCase() === "x-custom-secret") {
							delete hdrRecord[key];
						}
					}
					hdrRecord["x-redirected"] = "true";
				}
			};

			const options = new RedirectHandlerOptions({ scrubSensitiveHeaders: customScrubber });
			const customHandler = new RedirectHandler(options);
			customHandler.next = dummyFetchHandler;

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://evil.attacker.com/steal",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);

			const response = await customHandler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, options);
			assert.isNull(headers.get("authorization"));
			assert.isNull(headers.get("x-custom-secret"));
			assert.equal(headers.get("x-keep-me"), "keep-value");
			assert.equal(headers.get("x-redirected"), "true");
			assert.equal(response.status, 200);
		});

		it("Should scrub default sensitive headers on cross-host redirects with cross-realm Headers instance", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const headers = new CrossRealmHeaders();
			assert.isFalse(headers instanceof Headers);
			headers.set("Authorization", "Bearer TEST");
			headers.set("Cookie", "session=123");
			headers.set("Proxy-Authorization", "Basic proxy");
			headers.set("X-Keep-Me", "keep-value");
			const fetchRequestInit = {
				method: "GET",
				headers: headers as unknown as Headers,
			};

			const handler = new RedirectHandler();
			handler.next = dummyFetchHandler;

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://evil.attacker.com/steal",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);

			const response = await handler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, new RedirectHandlerOptions());
			assert.isNull(headers.get("authorization"));
			assert.isNull(headers.get("cookie"));
			assert.isNull(headers.get("proxy-authorization"));
			assert.equal(headers.get("x-keep-me"), "keep-value");
			assert.equal(response.status, 200);
		});

		it("Should adapt tuple array and propagate deletions from custom record scrubber", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const headers: [string, string][] = [
				["Authorization", "Bearer TEST"],
				["X-Custom-Secret", "secret-value"],
				["X-Keep-Me", "keep-value"],
			];
			const fetchRequestInit = {
				method: "GET",
				headers,
			};

			const customScrubber = (hdrRecord: Record<string, string>, originalUrl: string, newUrl: string) => {
				const isDiff = new URL(originalUrl).host !== new URL(newUrl).host;
				if (isDiff) {
					for (const key of Object.keys(hdrRecord)) {
						if (key.toLowerCase() === "authorization" || key.toLowerCase() === "x-custom-secret") {
							delete hdrRecord[key];
						}
					}
					hdrRecord["x-redirected"] = "true";
				}
			};

			const options = new RedirectHandlerOptions({ scrubSensitiveHeaders: customScrubber });
			const customHandler = new RedirectHandler(options);
			customHandler.next = dummyFetchHandler;

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://evil.attacker.com/steal",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);

			const response = await customHandler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, options);
			const finalHeaders = fetchRequestInit.headers as [string, string][];
			assert.isUndefined(finalHeaders.find(([k]) => k.toLowerCase() === "authorization"));
			assert.isUndefined(finalHeaders.find(([k]) => k.toLowerCase() === "x-custom-secret"));
			assert.isDefined(finalHeaders.find(([k]) => k.toLowerCase() === "x-keep-me"));
			assert.isDefined(finalHeaders.find(([k]) => k.toLowerCase() === "x-redirected"));
			assert.equal(response.status, 200);
		});

		it("Should remove remaining matching tuples when custom scrubber replaces duplicate case-insensitive header", async () => {
			const requestUrl = "https://graph.microsoft.com/v1.0/me";
			const headers: [string, string][] = [
				["X-Api-Key", "first-secret"],
				["other-header", "keep-me"],
				["x-api-key", "second-secret"],
			];
			const fetchRequestInit = {
				method: "GET",
				headers,
			};

			const customScrubber = (hdrRecord: Record<string, string>, originalUrl: string, newUrl: string) => {
				const isDiff = new URL(originalUrl).host !== new URL(newUrl).host;
				if (isDiff) {
					for (const key of Object.keys(hdrRecord)) {
						if (key.toLowerCase() === "x-api-key") {
							hdrRecord[key] = "redacted";
						}
					}
				}
			};

			const options = new RedirectHandlerOptions({ scrubSensitiveHeaders: customScrubber });
			const customHandler = new RedirectHandler(options);
			customHandler.next = dummyFetchHandler;

			dummyFetchHandler.setResponses([
				new Response(null, {
					status: 301,
					headers: {
						[RedirectHandler["LOCATION_HEADER"]]: "https://evil.attacker.com/steal",
					},
				}),
				new Response("ok", { status: 200 }),
			] as any);

			const response = await customHandler["executeWithRedirect"](requestUrl, fetchRequestInit, 0, options);
			const finalHeaders = fetchRequestInit.headers as [string, string][];
			const apiKeyHeaders = finalHeaders.filter(([k]) => k.toLowerCase() === "x-api-key");
			assert.lengthOf(apiKeyHeaders, 1);
			assert.equal(apiKeyHeaders[0][1], "redacted");
			assert.isUndefined(finalHeaders.find(([_, v]) => v === "second-secret"));
			assert.isUndefined(finalHeaders.find(([_, v]) => v === "first-secret"));
			assert.isDefined(finalHeaders.find(([k]) => k.toLowerCase() === "other-header"));
			assert.equal(response.status, 200);
		});
	});

	describe("execute", async () => {
		it("Should set the redirect value in options to manual", async () => {
			const requestUrl = "/me";
			const fetchRequestInit: RequestInit = {
				method: "GET",
			};

			const dummyFetchHandler = new DummyFetchHandler();
			const handler = new RedirectHandler();
			handler.next = dummyFetchHandler;
			dummyFetchHandler.setResponses([new Response("", { status: 200 })] as any);
			await handler.execute(requestUrl, fetchRequestInit);
			assert.equal(fetchRequestInit.redirect, RedirectHandler["MANUAL_REDIRECT"]);
		});
	});
	describe("Observability", () => {
		it("maintains active span lifecycle until async redirect completes and records exception on failure", async () => {
			let spanEnded = false;
			let recordedException: unknown;
			const spanAttributes: Record<string, unknown> = {};

			const testSpan = {
				setAttribute: (key: string, value: unknown) => {
					spanAttributes[key] = value;
				},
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

			const handler = new RedirectHandler();
			const dummyNext = new DummyFetchHandler();
			dummyNext.execute = async () => {
				await downstreamBlocked;
				assert.isFalse(spanEnded);
				throw new Error("redirect network error");
			};
			handler.next = dummyNext;

			try {
				const execution = handler.execute("https://example.com", {}, { [ObservabilityOptionKey]: new ObservabilityOptionsImpl() });
				await vi.waitFor(() => assert.isDefined(releaseDownstream));
				assert.isFalse(spanEnded);
				releaseDownstream?.();
				await execution;
				assert.fail("should have thrown");
			} catch (err: any) {
				assert.equal(err.message, "redirect network error");
				assert.isTrue(spanEnded);
				assert.isDefined(recordedException);
				assert.isTrue(spanAttributes["com.microsoft.kiota.handler.redirect.enable"]);
			} finally {
				getTracerSpy.mockRestore();
			}
		});

		it("creates redirect child spans with propagated tracerName across multiple redirects", async () => {
			const spanNames: string[] = [];
			const spanCounts: number[] = [];
			const tracer = {
				startActiveSpan: (name: string, callback: (span: any) => Promise<Response>) => {
					spanNames.push(name);
					return callback({
						setAttribute: (k: string, v: unknown) => {
							if (k === "com.microsoft.kiota.handler.redirect.count") {
								spanCounts.push(v as number);
							}
						},
						recordException: () => {},
						end: () => {},
					});
				},
			};
			const getTracerSpy = vi.spyOn(trace, "getTracer").mockReturnValue(tracer as any);

			const handler = new RedirectHandler();
			let callCount = 0;
			const dummyNext = new DummyFetchHandler();
			dummyNext.execute = async (_url: string) => {
				callCount++;
				if (callCount === 1) {
					return new Response("", { status: 302, headers: { Location: "https://example.com/step2" } });
				}
				if (callCount === 2) {
					return new Response("", { status: 302, headers: { Location: "https://example.com/step3" } });
				}
				return new Response("OK", { status: 200 });
			};
			handler.next = dummyNext;

			try {
				const response = await handler.execute("https://example.com/start", {}, { [ObservabilityOptionKey]: new ObservabilityOptionsImpl() });
				assert.equal(response.status, 200);
				assert.deepEqual(spanNames, ["redirectHandler - execute", "redirectHandler - redirect 1", "redirectHandler - redirect 2"]);
				assert.deepEqual(spanCounts, [1, 2]);
			} finally {
				getTracerSpy.mockRestore();
			}
		});

		it("maintains child redirect span lifecycle until async redirected request settles and records exception on child failure", async () => {
			let childSpanEnded = false;
			let childSpanEndCount = 0;
			let childRecordedException: unknown;
			const childAttributes: Record<string, unknown> = {};

			let parentSpanEnded = false;
			let parentSpanEndCount = 0;
			let parentRecordedException: unknown;

			const tracer = {
				startActiveSpan: (name: string, callback: (span: any) => Promise<Response>) => {
					if (name === "redirectHandler - execute") {
						const parentSpan = {
							setAttribute: () => {},
							recordException: (err: unknown) => {
								parentRecordedException = err;
							},
							end: () => {
								parentSpanEnded = true;
								parentSpanEndCount++;
							},
						};
						return callback(parentSpan);
					}
					const childSpan = {
						setAttribute: (key: string, value: unknown) => {
							childAttributes[key] = value;
						},
						recordException: (err: unknown) => {
							childRecordedException = err;
						},
						end: () => {
							childSpanEnded = true;
							childSpanEndCount++;
						},
					};
					return callback(childSpan);
				},
			};
			const getTracerSpy = vi.spyOn(trace, "getTracer").mockReturnValue(tracer as any);

			let releaseRedirected: (() => void) | undefined;
			const redirectedBlocked = new Promise<void>((resolve) => {
				releaseRedirected = resolve;
			});

			let callCount = 0;
			const handler = new RedirectHandler();
			const dummyNext = new DummyFetchHandler();
			dummyNext.execute = async (_url: string) => {
				callCount++;
				if (callCount === 1) {
					return new Response("", { status: 302, headers: { Location: "https://example.com/redirected" } });
				}
				await redirectedBlocked;
				assert.isFalse(childSpanEnded);
				throw new Error("redirected request failed");
			};
			handler.next = dummyNext;

			try {
				const execution = handler.execute("https://example.com/start", {}, { [ObservabilityOptionKey]: new ObservabilityOptionsImpl() });
				await vi.waitFor(() => assert.isDefined(releaseRedirected));
				assert.isFalse(childSpanEnded);
				releaseRedirected?.();
				await execution;
				assert.fail("should have thrown");
			} catch (err: any) {
				assert.equal(err.message, "redirected request failed");
				assert.isTrue(childSpanEnded);
				assert.equal(childSpanEndCount, 1);
				assert.equal((childRecordedException as Error)?.message, "redirected request failed");
				assert.equal(childAttributes["com.microsoft.kiota.handler.redirect.count"], 1);
				assert.isTrue(parentSpanEnded);
				assert.equal(parentSpanEndCount, 1);
				assert.equal((parentRecordedException as Error)?.message, "redirected request failed");
			} finally {
				getTracerSpy.mockRestore();
			}
		});
	});

	it("strips body headers on POST-to-GET redirect for Headers instances and tuple arrays", async () => {
		const handler = new RedirectHandler();
		const headers = new Headers({
			"Content-Type": "application/json",
			"Content-Encoding": "gzip",
			"Content-Length": "18",
			"X-Keep": "retained",
		});
		const observedHeaders: Headers[] = [];
		const dummyNext = new DummyFetchHandler();
		dummyNext.execute = async (_url: string, init: RequestInit) => {
			observedHeaders.push(new Headers(init.headers));
			if (observedHeaders.length === 1) {
				return new Response("", { status: 303, headers: { Location: "https://example.com/target" } });
			}
			return new Response("OK", { status: 200 });
		};
		handler.next = dummyNext;

		const response = await handler.execute("https://example.com/start", {
			method: "POST",
			headers,
			body: JSON.stringify({ hello: "world" }),
		});
		assert.equal(response.status, 200);
		assert.equal(observedHeaders.length, 2);
		assert.isNull(observedHeaders[1].get("Content-Type"));
		assert.isNull(observedHeaders[1].get("Content-Encoding"));
		assert.isNull(observedHeaders[1].get("Content-Length"));
		assert.equal(observedHeaders[1].get("X-Keep"), "retained");

		const tupleHeaders: [string, string][] = [
			["Content-Type", "application/json"],
			["Content-Encoding", "gzip"],
			["X-Keep", "retained"],
		];
		let tupleCalls = 0;
		dummyNext.execute = async () => {
			tupleCalls++;
			if (tupleCalls === 1) {
				return new Response("", { status: 303, headers: { Location: "https://example.com/target" } });
			}
			return new Response("OK", { status: 200 });
		};
		const tupleRequestInit: RequestInit = {
			method: "POST",
			headers: tupleHeaders,
			body: "{}",
		};
		await handler.execute("https://example.com/start", tupleRequestInit);
		assert.deepEqual(tupleRequestInit.headers, [["X-Keep", "retained"]]);
	});

	it("Should remove mixed-case tuple headers when a custom scrubber deletes lowercase keys on cross-host redirect", async () => {
		const dummyNext = new DummyFetchHandler();
		const observedHeaders: Headers[] = [];
		let callCount = 0;
		dummyNext.execute = async (_url, requestInit) => {
			callCount++;
			observedHeaders.push(new Headers(requestInit.headers));
			if (callCount === 1) {
				return new Response("", {
					status: 302,
					headers: { Location: "https://other.example.com/target" },
				});
			}
			return new Response("OK", { status: 200 });
		};

		const options = new RedirectHandlerOptions({
			scrubSensitiveHeaders: (headers, originalUrl, newUrl) => {
				if (new URL(originalUrl).host !== new URL(newUrl).host) {
					delete headers["x-api-key"];
				}
			},
		});
		const handler = new RedirectHandler(options);
		handler.next = dummyNext;

		const tupleHeaders: [string, string][] = [
			["X-Api-Key", "secret"],
			["X-Keep", "retained"],
		];
		const tupleRequestInit: RequestInit = {
			method: "GET",
			headers: tupleHeaders,
		};
		const response = await handler.execute("https://example.com/start", tupleRequestInit);
		assert.equal(response.status, 200);
		assert.equal(observedHeaders.length, 2);
		assert.isNull(observedHeaders[1].get("X-Api-Key"));
		assert.equal(observedHeaders[1].get("X-Keep"), "retained");
		assert.deepEqual(tupleRequestInit.headers, [["X-Keep", "retained"]]);
	});

	it("Should clone frozen tuple arrays and immutable Headers before scrubbing and body-header removal", async () => {
		const dummyNext = new DummyFetchHandler();
		const observedHeaders: Headers[] = [];
		let callCount = 0;
		dummyNext.execute = async (_url, requestInit) => {
			callCount++;
			observedHeaders.push(new Headers(requestInit.headers));
			if (callCount % 2 === 1) {
				return new Response("", {
					status: 303,
					headers: { Location: "https://other.example.com/target" },
				});
			}
			return new Response("OK", { status: 200 });
		};

		const handler = new RedirectHandler(new RedirectHandlerOptions());
		handler.next = dummyNext;

		const frozenTuples = Object.freeze([Object.freeze(["Authorization", "Bearer secret"]), Object.freeze(["Content-Type", "application/json"]), Object.freeze(["X-Keep", "1"])]) as unknown as [string, string][];
		const frozenResponse = await handler.execute("https://example.com/start", {
			method: "POST",
			headers: frozenTuples,
			body: "{}",
		});
		assert.equal(frozenResponse.status, 200);
		assert.equal(observedHeaders.length, 2);
		assert.isNull(observedHeaders[1].get("Authorization"));
		assert.isNull(observedHeaders[1].get("Content-Type"));
		assert.equal(observedHeaders[1].get("X-Keep"), "1");

		const immutableHeaders = new Response(null, {
			headers: {
				Authorization: "Bearer secret",
				"Content-Type": "application/json",
				"X-Keep": "1",
			},
		}).headers;
		const immutableResponse = await handler.execute("https://example.com/start", {
			method: "POST",
			headers: immutableHeaders,
			body: "{}",
		});
		assert.equal(immutableResponse.status, 200);
		assert.equal(observedHeaders.length, 4);
		assert.isNull(observedHeaders[3].get("Authorization"));
		assert.isNull(observedHeaders[3].get("Content-Type"));
		assert.equal(observedHeaders[3].get("X-Keep"), "1");
	});

	it("Should not follow redirect when header scrubbing throws", async () => {
		const dummyNext = new DummyFetchHandler();
		let calls = 0;
		dummyNext.execute = async () => {
			calls++;
			return new Response("", {
				status: 302,
				headers: { Location: "https://other.example.com/target" },
			});
		};

		const options = new RedirectHandlerOptions({
			scrubSensitiveHeaders: () => {
				throw new Error("scrub failed");
			},
		});
		const handler = new RedirectHandler(options);
		handler.next = dummyNext;

		let caughtError: unknown;
		try {
			await handler.execute("https://example.com/start", {
				method: "GET",
				headers: { Authorization: "Bearer secret" },
			});
		} catch (error) {
			caughtError = error;
		}
		assert.instanceOf(caughtError, Error);
		assert.equal((caughtError as Error).message, "scrub failed");
		assert.equal(calls, 1);
	});
});
