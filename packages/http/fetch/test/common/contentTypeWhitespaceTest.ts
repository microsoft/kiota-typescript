/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { assert, it } from "vitest";
import { AnonymousAuthenticationProvider, HttpMethod, ParseNodeFactoryRegistry, RequestInformation } from "@microsoft/kiota-abstractions";
import { JsonParseNodeFactory } from "@microsoft/kiota-serialization-json";
import { FetchRequestAdapter } from "../../src/fetchRequestAdapter";
import { HttpClient } from "../../src/httpClient";

it.each(["application/json ; charset=utf-8", "application/json\t;\tcharset=utf-8", "application/vnd.example+json ; charset=utf-8"])("deserializes a response with optional whitespace before parameters: %s", async (contentType) => {
	const registry = new ParseNodeFactoryRegistry();
	registry.contentTypeAssociatedFactories.set("application/json", new JsonParseNodeFactory());
	const client = new HttpClient(async () => new Response("42", { headers: { "Content-Type": contentType } }));
	const adapter = new FetchRequestAdapter(new AnonymousAuthenticationProvider(), registry, undefined, client);
	const request = new RequestInformation();
	request.URL = "https://example.com/value";
	request.httpMethod = HttpMethod.GET;
	assert.equal(await adapter.sendPrimitive(request, "number", undefined), 42);
});
