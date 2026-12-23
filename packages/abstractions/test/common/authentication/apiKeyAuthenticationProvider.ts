/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { assert, describe, beforeEach, afterEach, it, vi } from "vitest";

import { ApiKeyAuthenticationProvider, ApiKeyLocation } from "../../../src/authentication";
import { RequestInformation } from "../../../src/requestInformation";
import { inNodeEnv } from "../../../src/utils/inNodeEnv";

vi.mock("../../../src/utils/inNodeEnv", () => ({
	inNodeEnv: vi.fn(),
}));

describe("ApiKeyAuthenticationProvider", () => {
	beforeEach(() => {
		vi.mocked(inNodeEnv).mockReturnValue(false);
		if (typeof document === "undefined") {
			vi.stubGlobal("document", {
				get baseURI() {
					return "https://app.example.test/view";
				},
			});
		} else {
			vi.spyOn(document, "baseURI", "get").mockReturnValue("https://app.example.test/view");
		}
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it.each([ApiKeyLocation.Header, ApiKeyLocation.QueryParameter])("Does not attach credentials to a relative URL outside the allowed browser host (%s)", async (location) => {
		const provider = new ApiKeyAuthenticationProvider("key", "param", location, new Set(["example.com"]));
		const request = new RequestInformation();
		request.URL = "/example.com/path";
		await provider.authenticateRequest(request);
		assert.equal(request.URL, "/example.com/path");
		assert.isNull(request.headers.tryGetValue("param"));
	});

	it.each([ApiKeyLocation.Header, ApiKeyLocation.QueryParameter])("Does not begin adding credentials to a relative URL just because its browser base is allowed (%s)", async (location) => {
		const provider = new ApiKeyAuthenticationProvider("key", "param", location, new Set(["app.example.test"]));
		const request = new RequestInformation();
		request.URL = "/v1.0/me";
		await provider.authenticateRequest(request);
		assert.equal(request.URL, "/v1.0/me");
		assert.isNull(request.headers.tryGetValue("param"));
	});

	it.each([ApiKeyLocation.Header, ApiKeyLocation.QueryParameter])("Rejects HTTP before attaching credentials on an HTTPS page (%s)", (location) => {
		const provider = new ApiKeyAuthenticationProvider("key", "param", location, new Set(["example.com"]));
		const request = new RequestInformation();
		request.URL = "http://example.com/path";
		assert.throws(() => provider.authenticateRequest(request), "Authentication scheme can only be used with https requests");
		assert.equal(request.URL, "http://example.com/path");
		assert.isNull(request.headers.tryGetValue("param"));
	});

	it("Throws on invalid initialization", () => {
		assert.throws(() => new ApiKeyAuthenticationProvider("", "param", ApiKeyLocation.QueryParameter));
		assert.throws(() => new ApiKeyAuthenticationProvider("param", "", ApiKeyLocation.QueryParameter));
		assert.throws(() => new ApiKeyAuthenticationProvider("param", "key", 2 as unknown as ApiKeyLocation));
	});
	it("Adds in query parameters", async () => {
		const provider = new ApiKeyAuthenticationProvider("key", "param", ApiKeyLocation.QueryParameter);
		const request = new RequestInformation();
		request.urlTemplate = "https://localhost{?param1}";
		await provider.authenticateRequest(request);
		assert.equal(request.URL, "https://localhost?param=key");
		assert.isNull(request.headers.tryGetValue("param"));
	});
	it("Adds in query parameters with other parameters", async () => {
		const provider = new ApiKeyAuthenticationProvider("key", "param", ApiKeyLocation.QueryParameter);
		const request = new RequestInformation();
		request.urlTemplate = "https://localhost{?param1}";
		request.queryParameters["param1"] = "value1";
		await provider.authenticateRequest(request);
		assert.equal(request.URL, "https://localhost?param1=value1&param=key");
		assert.isNull(request.headers.tryGetValue("param"));
	});
	it("Adds in headers", async () => {
		const provider = new ApiKeyAuthenticationProvider("key", "param", ApiKeyLocation.Header);
		const request = new RequestInformation();
		request.urlTemplate = "https://localhost{?param1}";
		await provider.authenticateRequest(request);
		assert.equal(request.URL, "https://localhost");
		assert.equal(request.headers.tryGetValue("param")![0], "key");
	});
});
