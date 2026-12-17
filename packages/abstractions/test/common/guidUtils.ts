/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { assert, describe, it } from "vitest";

import { v1 as uuidv1, v4 as uuidv4, v5 as uuidv5 } from "uuid";

import { parseGuidString } from "../../src/utils/guidUtils";

describe("ParseGuidString", () => {
	it("parses a guid string", () => {
		let result = parseGuidString("");
		assert.isUndefined(result);

		result = parseGuidString(undefined);
		assert.isUndefined(result);

		result = parseGuidString("invalid-guid-string"); // invalid guid string
		assert.isUndefined(result);

		const v1 = uuidv1();
		const v1Guid = parseGuidString(v1);
		assert.isDefined(v1Guid);

		const v4 = uuidv4();
		const v4Guid = parseGuidString(v4);
		assert.isDefined(v4Guid);

		const v5 = uuidv5("example.com", uuidv5.URL);
		const v5Guid = parseGuidString(v5);
		assert.isDefined(v5Guid);
	});

	it("rejects strings with non-hexadecimal characters", () => {
		assert.isUndefined(parseGuidString("zzzzzzzz-zzzz-zzzz-zzzz-zzzzzzzzzzzz"));
		assert.isUndefined(parseGuidString("0f8fad5b-d9cb-469f-a165-70867728950g"));
		assert.equal(parseGuidString("0F8FAD5B-D9CB-469F-A165-70867728950E"), "0F8FAD5B-D9CB-469F-A165-70867728950E");
	});
});
