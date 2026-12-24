/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
/* eslint-disable @typescript-eslint/no-unused-vars*/
import { AnonymousAuthenticationProvider, type DateOnly, type Duration, HttpMethod, RequestInformation, type RequestOption, type TimeOnly } from "@microsoft/kiota-abstractions";
import { assert, describe, expect, it, vi } from "vitest";

import { FetchRequestAdapter } from "../../src/fetchRequestAdapter";
import { HttpClient } from "../../src/httpClient";
import { BodyInspectionHandler } from "../../src/middlewares/bodyInspectionHandler";
import { HeadersInspectionHandler } from "../../src/middlewares/headersInspectionHandler";
import type { Middleware } from "../../src/middlewares/middleware";
import { BodyInspectionOptions } from "../../src/middlewares/options/bodyInspectionOptions";
import { HeadersInspectionOptions } from "../../src/middlewares/options/headersInspectionOptions";
import { RedirectHandler } from "../../src/middlewares/redirectHandler";
import { RetryHandler } from "../../src/middlewares/retryHandler";
import { getResponse } from "../testUtils";
import { createMockEntityFromDiscriminatorValue } from "./mockEntity";
import { MockParseNode, MockParseNodeFactory } from "./mockParseNodeFactory";
import { JsonParseNode, JsonParseNodeFactory } from "@microsoft/kiota-serialization-json";
import { TextParseNodeFactory } from "@microsoft/kiota-serialization-text";
import { FormParseNodeFactory } from "@microsoft/kiota-serialization-form";

// eslint-disable-next-line no-var
var Response = Response;
if (typeof Response !== "object") {
	Response = getResponse();
}

const TestEnumObject = {
	A: "a",
	B: "b",
	C: "c",
} as const;

type TestEnum = (typeof TestEnumObject)[keyof typeof TestEnumObject];

describe("FetchRequestAdapter.ts", () => {
	describe("getClaimsFromResponse", () => {
		it("should get claims from response header", async () => {
			let executeFetchCount = 0;
			const mockHttpClient = new HttpClient(async (url) => {
				let response = new Response(null, {
					status: 204,
				} as ResponseInit);
				if (executeFetchCount === 0) {
					response = new Response("", {
						status: 401,
					} as ResponseInit);
					Object.defineProperty(response, "url", { value: url });
					response.headers.set("WWW-authenticate", 'Bearer realm="", authorization_uri="https://login.microsoftonline.com/common/oauth2/authorize", client_id="00000003-0000-0000-c000-000000000000", error="insufficient_claims", claims="eyJhY2Nlc3NfdG9rZW4iOnsibmJmIjp7ImVzc2VudGlhbCI6dHJ1ZSwgInZhbHVlIjoiMTY1MjgxMzUwOCJ9fX0="');
				}
				executeFetchCount++;
				return Promise.resolve(response);
			});
			const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), undefined, undefined, mockHttpClient);
			const requestInformation = new RequestInformation();
			requestInformation.URL = "https://www.example.com";
			requestInformation.httpMethod = HttpMethod.GET;
			await requestAdapter.sendNoResponseContent(requestInformation, undefined);
			assert.equal(executeFetchCount, 2);
		});

		it("retries the final GET after a managed redirect", async () => {
			const original = "https://www.example.com/start";
			const final = "https://www.example.com/final";
			const requests: unknown[] = [];
			const fetch = vi.fn(async (url: string, init: RequestInit) => {
				requests.push([url, init.method, init.body, new Headers(init.headers).get("Content-Type")]);
				if (url === original) return new Response(null, { status: 303, headers: { Location: final } });
				if (requests.length === 3) return new Response(null, { status: 204 });
				const response = new Response(null, { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"' } });
				Object.defineProperty(response, "url", { value: url });
				return response;
			});
			const provider = new AnonymousAuthenticationProvider();
			const authenticate = vi.spyOn(provider, "authenticateRequest");
			const adapter = new FetchRequestAdapter(provider, undefined, undefined, new HttpClient(fetch, new RedirectHandler()));
			const info = new RequestInformation(HttpMethod.POST);
			info.URL = original;
			info.content = new Uint8Array([1]).buffer;
			info.headers.add("Content-Type", "application/octet-stream");

			await adapter.sendNoResponseContent(info, undefined);

			expect(requests).toEqual([
				[original, "POST", info.content, "application/octet-stream"],
				[final, "GET", undefined, null],
				[final, "GET", undefined, null],
			]);
			expect(authenticate).toHaveBeenCalledTimes(2);
			expect(authenticate.mock.calls[1][0].URL).toBe(final);
		});

		it("authenticates the exact replay bytes and inspects the retried response", async () => {
			const transform: Middleware = {
				execute: vi.fn(async (url, init, options) => {
					init.body = new Uint8Array([0, 1, 2, 0]).subarray(1, 3);
					return await transform.next!.execute(url, init, options);
				}),
			};
			const send = vi.fn(async (url: string, init: RequestInit) => {
				expect([...new Uint8Array(await new Response(init.body).arrayBuffer())]).toEqual([1, 2]);
				if (new Headers(init.headers).has("Authorization")) return new Response("success", { headers: { "X-Result": "retry" } });
				(init.body as Uint8Array).fill(0);
				const challenge = new Response("challenge", { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"', "X-Result": "initial" } });
				Object.defineProperty(challenge, "url", { value: url });
				return challenge;
			});
			const bodies = new BodyInspectionOptions({ inspectResponseBody: true });
			const headers = new HeadersInspectionOptions({ inspectResponseHeaders: true });
			const client = new HttpClient(send, transform, new HeadersInspectionHandler(), new BodyInspectionHandler());
			const provider = new AnonymousAuthenticationProvider();
			vi.spyOn(provider, "authenticateRequest").mockImplementation(async (request, context) => {
				if (context?.claims) {
					expect([...new Uint8Array(request.content!)]).toEqual([1, 2]);
					request.headers.add("Authorization", "Bearer replay");
				}
			});
			const info = new RequestInformation(HttpMethod.POST);
			info.URL = "https://www.example.com/";
			info.addRequestOptions([bodies, headers]);

			await new FetchRequestAdapter(provider, undefined, undefined, client).sendNoResponseContent(info, undefined);

			expect(transform.execute).toHaveBeenCalledTimes(1);
			expect(send).toHaveBeenCalledTimes(2);
			expect(headers.getResponseHeaders().tryGetValue("X-Result")).toEqual(["retry"]);
			expect(new TextDecoder().decode(bodies.responseBody)).toBe("success");
		});

		it("honors the retry policy after claims authentication", async () => {
			const send = vi.fn(async (url: string) => {
				if (send.mock.calls.length === 1) {
					const challenge = new Response(null, { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"' } });
					Object.defineProperty(challenge, "url", { value: url });
					return challenge;
				}
				if (send.mock.calls.length === 2) return new Response(null, { status: 503, headers: { "Retry-After": "0" } });
				return new Response(null, { status: 204 });
			});
			const provider = new AnonymousAuthenticationProvider();
			const authenticate = vi.spyOn(provider, "authenticateRequest");
			const info = new RequestInformation(HttpMethod.GET);
			info.URL = "https://www.example.com/";
			const client = new HttpClient(send, new RetryHandler());
			await new FetchRequestAdapter(provider, undefined, undefined, client).sendNoResponseContent(info, undefined);
			expect(send).toHaveBeenCalledTimes(3);
			expect(authenticate).toHaveBeenCalledTimes(2);
		});

		it.each(["", "https://other.example.test/challenge", "http://www.example.com/challenge", "https://www.example.com:8443/challenge", "https://www.example.com/challenge"])("does not retry a claims challenge without matching request metadata for %j", async (responseUrl) => {
			const response = new Response(null, { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"' } });
			Object.defineProperty(response, "url", { value: responseUrl });
			const executeFetch = vi.fn().mockResolvedValue(response);
			const mockHttpClient = new HttpClient(executeFetch);
			const authProvider = new AnonymousAuthenticationProvider();
			const authenticateRequest = vi.spyOn(authProvider, "authenticateRequest");
			const requestAdapter = new FetchRequestAdapter(authProvider, undefined, undefined, mockHttpClient);
			const requestInformation = new RequestInformation();
			requestInformation.URL = "https://www.example.com";
			requestInformation.httpMethod = HttpMethod.GET;
			await expect(requestAdapter.sendNoResponseContent(requestInformation, undefined)).rejects.toMatchObject({ responseStatusCode: 401 });
			expect(executeFetch).toHaveBeenCalledTimes(1);
			expect(authenticateRequest).toHaveBeenCalledTimes(1);
		});
	});
	describe("request headers", () => {
		it("should join multiple header values with a comma", async () => {
			const mockHttpClient = new HttpClient();
			let headers: Record<string, string> | undefined;
			mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
				headers = requestInit.headers as Record<string, string>;
				return Promise.resolve(new Response(null, { status: 204 } as ResponseInit));
			};
			const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), undefined, undefined, mockHttpClient);
			const requestInformation = new RequestInformation();
			requestInformation.URL = "https://www.example.com";
			requestInformation.httpMethod = HttpMethod.GET;
			requestInformation.headers.add("Prefer", "respond-async", "wait=10");
			await requestAdapter.sendNoResponseContent(requestInformation, undefined);
			assert.equal(headers?.prefer, "respond-async, wait=10");
		});
	});
	describe("send stream returns stream", () => {
		for (const statusCode of [200, 201, 202, 203, 206]) {
			it(`should return stream for status code ${statusCode}`, async () => {
				const mockHttpClient = new HttpClient();
				mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
					const response = new Response("", {
						status: statusCode,
					} as ResponseInit);
					return Promise.resolve(response);
				};
				const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), undefined, undefined, mockHttpClient);
				const requestInformation = new RequestInformation();
				requestInformation.URL = "https://www.example.com";
				requestInformation.httpMethod = HttpMethod.GET;
				const result = await requestAdapter.sendPrimitive(requestInformation, "ArrayBuffer", undefined);
				assert.isDefined(result);
			});
		}
	});
	describe("send stream returns null on no content", () => {
		for (const statusCode of [200, 201, 202, 203, 204]) {
			it(`should return null for status code ${statusCode}`, async () => {
				const mockHttpClient = new HttpClient();
				mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
					const response = new Response(null, {
						status: statusCode,
					} as ResponseInit);
					return Promise.resolve(response);
				};
				const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), undefined, undefined, mockHttpClient);
				const requestInformation = new RequestInformation();
				requestInformation.URL = "https://www.example.com";
				requestInformation.httpMethod = HttpMethod.GET;
				const result = await requestAdapter.sendPrimitive(requestInformation, "ArrayBuffer", undefined);
				assert.isUndefined(result);
			});
		}
	});
	describe("send returns null on no content", () => {
		for (const statusCode of [200, 201, 202, 203, 204, 205]) {
			it(`should return null for status code ${statusCode}`, async () => {
				const mockHttpClient = new HttpClient();
				mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
					const response = new Response(null, {
						status: statusCode,
					} as ResponseInit);
					return Promise.resolve(response);
				};
				const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), undefined, undefined, mockHttpClient);
				const requestInformation = new RequestInformation();
				requestInformation.URL = "https://www.example.com";
				requestInformation.httpMethod = HttpMethod.GET;
				const result = await requestAdapter.send(requestInformation, createMockEntityFromDiscriminatorValue, undefined);
				assert.isUndefined(result);
			});
		}
	});
	describe("send returns object on content", () => {
		for (const statusCode of [200, 201, 202, 203]) {
			it(`should return object for status code ${statusCode}`, async () => {
				const mockHttpClient = new HttpClient();
				mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
					const response = new Response("test", {
						status: statusCode,
					} as ResponseInit);
					response.headers.set("Content-Type", "application/json");
					return Promise.resolve(response);
				};
				const mockFactory = new MockParseNodeFactory(new MockParseNode({}));
				const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), mockFactory, undefined, mockHttpClient);
				const requestInformation = new RequestInformation();
				requestInformation.URL = "https://www.example.com";
				requestInformation.httpMethod = HttpMethod.GET;
				const result = await requestAdapter.send(requestInformation, createMockEntityFromDiscriminatorValue, undefined);
				assert.isDefined(result);
			});
		}
	});
	describe("send primitive", () => {
		for (const [responseType, value] of [
			["Duration", "PT1H"],
			["DateOnly", "2024-05-06"],
			["TimeOnly", "08:30:00.0000000"],
		] as const) {
			it(`should return a ${responseType}`, async () => {
				const mockHttpClient = new HttpClient();
				mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
					return Promise.resolve(new Response(JSON.stringify(value), { status: 200, headers: { "Content-Type": "application/json" } } as ResponseInit));
				};
				const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), new JsonParseNodeFactory(), undefined, mockHttpClient);
				const requestInformation = new RequestInformation();
				requestInformation.URL = "https://www.example.com";
				requestInformation.httpMethod = HttpMethod.GET;
				const result = await requestAdapter.sendPrimitive<Duration | DateOnly | TimeOnly>(requestInformation, responseType, undefined);
				assert.equal(result?.toString(), value);
			});
		}
	});
	describe("send enum", () => {
		for (const statusCode of [200, 201, 202, 203]) {
			const enumResponse = "a";
			it(`should return object for status code ${statusCode}`, async () => {
				const mockHttpClient = new HttpClient();
				mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
					const response = new Response(enumResponse, {
						status: statusCode,
					} as ResponseInit);
					response.headers.set("Content-Type", "text/plain");
					return Promise.resolve(response);
				};
				const mockFactory = new TextParseNodeFactory();
				const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), mockFactory, undefined, mockHttpClient);
				const requestInformation = new RequestInformation();
				requestInformation.URL = "https://www.example.com";
				requestInformation.httpMethod = HttpMethod.GET;
				const result: TestEnum | undefined = await requestAdapter.sendEnum(requestInformation, TestEnumObject, undefined);
				assert.isDefined(result);
				assert.equal(result, enumResponse);
			});
		}
	});
	describe("send and deserialize collection of enum", () => {
		for (const statusCode of [200, 201, 202, 203]) {
			const enumResponse = `["a","b","c","e","f"]`;
			it(`should return object for status code ${statusCode}`, async () => {
				const mockHttpClient = new HttpClient();
				mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
					const response = new Response(enumResponse, {
						status: statusCode,
					} as ResponseInit);
					response.headers.set("Content-Type", "application/json");
					return Promise.resolve(response);
				};
				const mockFactory = new JsonParseNodeFactory();
				const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), mockFactory, undefined, mockHttpClient);
				const requestInformation = new RequestInformation();
				requestInformation.URL = "https://www.example.com";
				requestInformation.httpMethod = HttpMethod.GET;
				const result: TestEnum[] | undefined = await requestAdapter.sendCollectionOfEnum(requestInformation, TestEnumObject, undefined);
				assert.isDefined(result);
				assert.equal(result?.length, 3);
				assert.equal(result![0], "a");
				assert.equal(result![1], "b");
				assert.equal(result![2], "c");
			});
		}
	});
	describe("Throws API error", () => {
		it("should throw API error", async () => {
			const mockHttpClient = new HttpClient();
			mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
				const response = new Response("", {
					status: 500,
				} as ResponseInit);
				response.headers.set("client-request-id", "example-guid");
				return Promise.resolve(response);
			};
			const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), undefined, undefined, mockHttpClient);
			const requestInformation = new RequestInformation();
			requestInformation.URL = "https://www.example.com";
			requestInformation.httpMethod = HttpMethod.GET;

			try {
				await requestAdapter.sendNoResponseContent(requestInformation, undefined);
				assert.fail("Should have thrown an error");
			} catch (error) {
				assert.equal(error.responseStatusCode, 500);
				assert.equal(error.responseHeaders["client-request-id"], "example-guid");
			}
		});
	});
	describe("returns null on 3XX responses without location header", () => {
		it("should not throw API error when 3XX response with no Location header", async () => {
			const mockHttpClient = new HttpClient();
			mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
				const response = new Response(null, {
					status: 304,
				} as ResponseInit);
				response.headers.set("Content-Type", "application/json");
				return Promise.resolve(response);
			};
			const mockFactory = new MockParseNodeFactory(new MockParseNode({}));
			const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), mockFactory, undefined, mockHttpClient);
			const requestInformation = new RequestInformation();
			requestInformation.URL = "https://www.example.com";
			requestInformation.httpMethod = HttpMethod.GET;
			try {
				const result = await requestAdapter.send(requestInformation, createMockEntityFromDiscriminatorValue, undefined);
				assert.isUndefined(result);
			} catch (error) {
				assert.fail("Should not throw an error");
			}
		});
		it("should throw API error when 3XX response with a Location header", async () => {
			const mockHttpClient = new HttpClient();
			mockHttpClient.executeFetch = async (url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>) => {
				const response = new Response(null, {
					status: 304,
				} as ResponseInit);
				response.headers.set("Content-Type", "application/json");
				response.headers.set("Location", "xxx");
				return Promise.resolve(response);
			};
			const mockFactory = new MockParseNodeFactory(new MockParseNode({}));
			const requestAdapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), mockFactory, undefined, mockHttpClient);
			const requestInformation = new RequestInformation();
			requestInformation.URL = "https://www.example.com";
			requestInformation.httpMethod = HttpMethod.GET;
			try {
				await requestAdapter.sendNoResponseContent(requestInformation, undefined);
				assert.fail("Should have thrown an error");
			} catch (error) {
				assert.equal(error.responseStatusCode, 304);
			}
		});
	});
});
