/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { AllowedHostsValidator, BaseBearerTokenAuthenticationProvider, inNodeEnv } from "@microsoft/kiota-abstractions";
import { assert, describe, expect, it, vi } from "vitest";

import { CustomFetchHandler, HeadersInspectionHandler, BodyInspectionHandler, KiotaClientFactory, ParametersNameDecodingHandler, RedirectHandler, RetryHandler, UrlReplaceHandler, UserAgentHandler } from "../../src/browser";

describe("browser - KiotaClientFactory", () => {
	it.skipIf(typeof document === "undefined")("uses one resolved URL for authentication, dispatch, and retry", async () => {
		const url = "https://api.example.test/app/items";
		const base = vi.spyOn(document, "baseURI", "get").mockReturnValue("https://api.example.test/app/");
		try {
			const getAuthorizationToken = vi.fn(async (_url: string) => {
				await Promise.resolve();
				base.mockReturnValue("https://api.example.test/other/");
				return "test-token";
			});
			const provider = new BaseBearerTokenAuthenticationProvider({
				getAuthorizationToken,
				getAllowedHostsValidator: () => new AllowedHostsValidator(new Set(["api.example.test"])),
			});
			const transport = vi
				.fn<(url: string, init: RequestInit) => Promise<Response>>()
				.mockResolvedValueOnce(new Response(null, { status: 401, headers: { "WWW-Authenticate": 'Bearer claims="test"' } }))
				.mockResolvedValueOnce(new Response(null, { status: 204 }));
			const client = KiotaClientFactory.create(transport, undefined, provider);

			expect((await client.executeFetch("items", {})).status).toBe(204);
			expect(getAuthorizationToken.mock.calls.map(([requestUrl]) => requestUrl)).toEqual([url, url]);
			expect(transport.mock.calls.map(([requestUrl]) => requestUrl)).toEqual([url, url]);
		} finally {
			base.mockRestore();
		}
	});

	it("Should return the http client", () => {
		const httpClient = KiotaClientFactory.create();
		assert.isDefined(httpClient);
		assert.isDefined(httpClient["middleware"]);
		let middleware = httpClient["middleware"];
		const handlers = [];
		while (middleware && !(middleware instanceof CustomFetchHandler)) {
			handlers.push(middleware.constructor);
			middleware = middleware.next;
		}
		assert.deepEqual(handlers, [UrlReplaceHandler, ParametersNameDecodingHandler, UserAgentHandler, ...(inNodeEnv() ? [RedirectHandler] : []), RetryHandler, HeadersInspectionHandler, BodyInspectionHandler]);
		assert.instanceOf(middleware, CustomFetchHandler);
	});
});
