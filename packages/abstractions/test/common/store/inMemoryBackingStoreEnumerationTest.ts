/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { describe, expect, it } from "vitest";
import { InMemoryBackingStore } from "../../../src/store";

describe("InMemoryBackingStore enumeration", () => {
	it("returns no entries for an empty store", () => {
		expect(new InMemoryBackingStore().enumerate()).toEqual([]);
	});

	it.each([{ value: "text" }, { value: false }, { value: 0 }, { value: "" }, { value: null }, { value: undefined }])("returns the stored value $value without tracking metadata", ({ value }) => {
		const store = new InMemoryBackingStore();
		store.set("property", value);
		expect(store.enumerate()).toEqual([{ key: "property", value }]);
	});

	it.each([{ value: { changed: "model field", value: "model value" } }, { value: ["first", "second"] }])("preserves the identity of object and collection values: $value", ({ value }) => {
		const store = new InMemoryBackingStore();
		store.set("property", value);
		expect(store.enumerate()[0].value).toBe(value);
	});

	it("filters unchanged entries while still returning the stored values", () => {
		const store = new InMemoryBackingStore();
		store.set("unchanged", "original");
		store.set("updated", "old");
		store.initializationCompleted = true;
		store.set("updated", "new");
		store.set("added", false);
		store.returnOnlyChangedValues = true;

		expect(store.enumerate()).toEqual([
			{ key: "updated", value: "new" },
			{ key: "added", value: false },
		]);

		store.returnOnlyChangedValues = false;
		expect(store.enumerate()).toEqual([
			{ key: "unchanged", value: "original" },
			{ key: "updated", value: "new" },
			{ key: "added", value: false },
		]);
	});

	it("returns no changed entries after initialization completes", () => {
		const store = new InMemoryBackingStore();
		store.initializationCompleted = false;
		store.set("property", "loaded");
		store.initializationCompleted = true;
		store.returnOnlyChangedValues = true;
		expect(store.enumerate()).toEqual([]);
	});
});
