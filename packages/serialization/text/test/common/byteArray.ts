/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { assert, describe, it } from "vitest";
import { TextParseNode, TextSerializationWriter } from "../../src";

const vectors = [
	{ base64: "AA==", bytes: [0] },
	{ base64: "/w==", bytes: [255] },
	{ base64: "AID/", bytes: [0, 128, 255] },
	{ base64: "w6k=", bytes: [195, 169] },
	{ base64: "77u/", bytes: [239, 187, 191] },
	{ base64: "8J+agA==", bytes: [240, 159, 154, 128] },
	{ base64: "SGVsbG8=", bytes: [72, 101, 108, 108, 111] },
];

describe("Text byte array values", () => {
	it.each(vectors)("decodes $base64 as bytes", ({ base64, bytes }) => {
		const buffer = new TextParseNode(base64).getByteArrayValue();
		assert.isDefined(buffer);
		assert.deepEqual(new Uint8Array(buffer!), new Uint8Array(bytes));
	});

	it.each(vectors)("encodes bytes as $base64", ({ base64, bytes }) => {
		const writer = new TextSerializationWriter();
		writer.writeByteArrayValue(undefined, new Uint8Array(bytes).buffer);
		assert.equal(new TextDecoder().decode(writer.getSerializedContent()), base64);
	});

	it("preserves large binary arrays without argument overflow", () => {
		const bytes = Uint8Array.from({ length: 3 * 65536 }, (_, index) => [0, 128, 255][index % 3]);
		const writer = new TextSerializationWriter();
		writer.writeByteArrayValue(undefined, bytes.buffer);
		const base64 = new TextDecoder().decode(writer.getSerializedContent());
		assert.equal(base64, "AID/".repeat(65536));
		assert.deepEqual(new Uint8Array(new TextParseNode(base64).getByteArrayValue()!), bytes);
	});

	it("keeps empty byte array reads undefined", () => {
		assert.isUndefined(new TextParseNode("").getByteArrayValue());
	});
});
