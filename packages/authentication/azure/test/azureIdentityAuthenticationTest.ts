/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { type AccessToken, ClientSecretCredential } from "@azure/identity";
import { BaseBearerTokenAuthenticationProvider, RequestInformation } from "@microsoft/kiota-abstractions";
import { assert, describe, expect, it, vi } from "vitest";
import * as sinon from "sinon";

import { AzureIdentityAuthenticationProvider } from "../src";
import { AzureIdentityAccessTokenProvider } from "../src/azureIdentityAccessTokenProvider";

describe("Test authentication using @azure/identity", () => {
	const tenantId = "0000-1111-2222-3333";
	const clientId = "CLIENT_ID";
	const clientSecret = "CLIENT_SECRET";
	const scopes = ["test_scopes"];
	it("AccessToken is returned correctly from getAuthorizationToken function", async () => {
		const clientCredential = new ClientSecretCredential(tenantId, clientId, clientSecret);

		if (typeof clientCredential.getToken !== "function") {
			throw new Error("Method definition for getToken is not found");
		}

		const accessToken: AccessToken = {
			token: "dummy_valid_token",
			expiresOnTimestamp: 1,
		};

		const moq = sinon.mock(clientCredential);
		moq.expects("getToken").resolves(accessToken);
		const accessTokenProvider = new AzureIdentityAccessTokenProvider(clientCredential, scopes, undefined, new Set<string>(["graph.microsoft.com"]));
		const access = await accessTokenProvider.getAuthorizationToken("https://graph.microsoft.com/v1.0");
		assert.equal(access, accessToken.token);
	});

	it.skipIf(typeof document === "undefined")("derives the default scope from the resolved browser request URL", async () => {
		const base = vi.spyOn(document, "baseURI", "get").mockReturnValue("https://api.example.test/app/");
		try {
			const getToken = vi.fn().mockResolvedValue({ token: "dummy_valid_token", expiresOnTimestamp: 1 });
			const provider = new AzureIdentityAccessTokenProvider({ getToken }, undefined, undefined, new Set(["api.example.test"]));

			expect(await provider.getAuthorizationToken("/v1/items")).toBe("dummy_valid_token");
			expect(getToken).toHaveBeenCalledExactlyOnceWith(["https://api.example.test/.default"], expect.anything());
		} finally {
			base.mockRestore();
		}
	});

	it("AccessToken is appended correctly in header by AzureIdentityAuthenticationProvider", async () => {
		const clientCredential = new ClientSecretCredential(tenantId, clientId, clientSecret);

		if (typeof clientCredential.getToken !== "function") {
			throw new Error("Method definition for getToken is not found");
		}

		const accessToken: AccessToken = {
			token: "dummy_valid_token",
			expiresOnTimestamp: 1,
		};

		const moq = sinon.mock(clientCredential);
		moq.expects("getToken").resolves(accessToken);
		const request: RequestInformation = new RequestInformation();
		request.urlTemplate = "test";
		request.URL = "https://graph.microsoft.com/v1.0";
		const tokenCredentialAuthenticationProvider = new AzureIdentityAuthenticationProvider(clientCredential, scopes);
		await tokenCredentialAuthenticationProvider.authenticateRequest(request);
		assert.equal(request.headers.tryGetValue("Authorization")![0], "Bearer " + accessToken.token);
	});

	it("AccessToken is appended correctly in header by BaseBearerTokenAuthenticationProvider", async () => {
		const clientCredential = new ClientSecretCredential(tenantId, clientId, clientSecret);

		if (typeof clientCredential.getToken !== "function") {
			throw new Error("Method definition for getToken is not found");
		}

		const accessToken: AccessToken = {
			token: "dummy_valid_token",
			expiresOnTimestamp: 1,
		};

		const moq = sinon.mock(clientCredential);
		moq.expects("getToken").resolves(accessToken);
		const request: RequestInformation = new RequestInformation();
		request.urlTemplate = "test";
		request.URL = "https://graph.microsoft.com/v1.0";
		const accessTokenProvider = new AzureIdentityAccessTokenProvider(clientCredential, scopes);
		const tokenCredentialAuthenticationProvider = new BaseBearerTokenAuthenticationProvider(accessTokenProvider);
		await tokenCredentialAuthenticationProvider.authenticateRequest(request);
		assert.equal(request.headers.tryGetValue("Authorization")![0], "Bearer " + accessToken.token);
	});

	it("adds the claims to the token context", async () => {
		const clientCredential = new ClientSecretCredential(tenantId, clientId, clientSecret);
		const accessToken: AccessToken = {
			token: "dummy_valid_token",
			expiresOnTimestamp: 1,
		};

		const moq = sinon.mock(clientCredential);
		moq.expects("getToken")
			.exactly(1)
			.callsFake((_, options) => {
				assert.equal(options.claims, '{"access_token":{"nbf":{"essential":true, "value":"1652813508"}}}');
				return Promise.resolve(accessToken);
			});
		const request: RequestInformation = new RequestInformation();
		request.urlTemplate = "test";
		request.URL = "https://graph.microsoft.com/v1.0";
		request.headers.tryAdd("Authorization", ...["Bearer dummy_valid_token"]);
		const tokenCredentialAuthenticationProvider = new AzureIdentityAuthenticationProvider(clientCredential, scopes);
		await tokenCredentialAuthenticationProvider.authenticateRequest(request, {
			claims: "eyJhY2Nlc3NfdG9rZW4iOnsibmJmIjp7ImVzc2VudGlhbCI6dHJ1ZSwgInZhbHVlIjoiMTY1MjgxMzUwOCJ9fX0=",
		});
		moq.verify();
	});
});
