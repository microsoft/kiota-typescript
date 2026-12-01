/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { assert, describe, it } from "vitest";
import { ParseNodeFactoryRegistry, SerializationWriterFactoryRegistry } from "@microsoft/kiota-abstractions";
import { JsonParseNode, JsonParseNodeFactory, JsonSerializationWriter, JsonSerializationWriterFactory } from "../../src/index";

const contentTypes = ["application/json", "application/json;charset=utf-8", "application/json ; charset=utf-8", "application/json\t;\tcharset=utf-8", "application/vnd.example+json ; charset=utf-8", " application/json ; charset=utf-8 "];

describe("registry content-type whitespace", () => {
	it.each(contentTypes)("deserializes %s with the registered JSON factory", (contentType) => {
		const registry = new ParseNodeFactoryRegistry();
		registry.contentTypeAssociatedFactories.set("application/json", new JsonParseNodeFactory());
		const content = new TextEncoder().encode("42").buffer;
		assert.equal(registry.getRootParseNode(contentType, content).getNumberValue(), 42);
	});

	it.each(contentTypes)("serializes %s with the registered JSON factory", (contentType) => {
		const registry = new SerializationWriterFactoryRegistry();
		registry.contentTypeAssociatedFactories.set("application/json", new JsonSerializationWriterFactory());
		const writer = registry.getSerializationWriter(contentType);
		writer.writeNumberValue(undefined, 42);
		assert.equal(new TextDecoder().decode(writer.getSerializedContent()), "42");
	});

	it("keeps an exact vendor parser ahead of the structured-suffix fallback", () => {
		const contentType = "application/vnd.example+json";
		const registry = new ParseNodeFactoryRegistry();
		registry.contentTypeAssociatedFactories.set("application/json", new JsonParseNodeFactory());
		registry.contentTypeAssociatedFactories.set(contentType, {
			getValidContentType: () => contentType,
			getRootParseNode: (receivedType) => {
				assert.equal(receivedType, contentType);
				return new JsonParseNode("vendor");
			},
		});
		const content = new TextEncoder().encode('"fallback"').buffer;
		assert.equal(registry.getRootParseNode(`${contentType} ; charset=utf-8`, content).getStringValue(), "vendor");
	});

	it("keeps an exact vendor writer ahead of the structured-suffix fallback", () => {
		const contentType = "application/vnd.example+json";
		const registry = new SerializationWriterFactoryRegistry();
		registry.contentTypeAssociatedFactories.set("application/json", new JsonSerializationWriterFactory());
		const vendorWriter = new JsonSerializationWriter();
		registry.contentTypeAssociatedFactories.set(contentType, {
			getValidContentType: () => contentType,
			getSerializationWriter: (receivedType) => {
				assert.equal(receivedType, contentType);
				return vendorWriter;
			},
		});
		assert.strictEqual(registry.getSerializationWriter(`${contentType} ; charset=utf-8`), vendorWriter);
	});

	it.each(["application/xml ; charset=utf-8", "application/ json ; charset=utf-8", "application /json ; charset=utf-8"])("does not accept an unregistered or malformed type: %s", (contentType) => {
		const readerRegistry = new ParseNodeFactoryRegistry();
		readerRegistry.contentTypeAssociatedFactories.set("application/json", new JsonParseNodeFactory());
		const writerRegistry = new SerializationWriterFactoryRegistry();
		writerRegistry.contentTypeAssociatedFactories.set("application/json", new JsonSerializationWriterFactory());
		assert.throws(() => readerRegistry.getRootParseNode(contentType, new TextEncoder().encode("42").buffer));
		assert.throws(() => writerRegistry.getSerializationWriter(contentType));
	});
});
