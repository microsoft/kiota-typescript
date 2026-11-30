/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { describe, expect, it, vi } from "vitest";
import type { SerializationWriter, SerializationWriterFactory } from "../../../src/serialization";
import { BackingStoreSerializationWriterProxyFactory, InMemoryBackingStore } from "../../../src/store";

describe("InMemoryBackingStore null changes", () => {
	it.each([false, 0, -0, "", NaN, [], {}])("does not report a non-null value %s as cleared", (value) => {
		const store = new InMemoryBackingStore();
		store.set("value", value);
		expect(store.enumerateKeysForValuesChangedToNull()).toEqual([]);
	});

	it.each([null, undefined])("reports a changed nullish value %s", (value) => {
		const store = new InMemoryBackingStore();
		store.set("value", "original");
		store.initializationCompleted = true;
		store.set("value", value);
		expect(store.enumerateKeysForValuesChangedToNull()).toEqual(["value"]);
	});

	it.each([null, undefined])("does not report an unchanged nullish value %s", (value) => {
		const store = new InMemoryBackingStore();
		store.initializationCompleted = false;
		store.set("value", value);
		store.initializationCompleted = true;
		expect(store.enumerateKeysForValuesChangedToNull()).toEqual([]);
	});

	it("only writes nullish changes through the serialization proxy", () => {
		const store = new InMemoryBackingStore();
		store.set("unchanged", null);
		store.initializationCompleted = true;
		store.set("cleared", null);
		store.set("removed", undefined);
		store.set("enabled", false);
		store.set("count", 0);
		store.set("name", "");

		const writeNullValue = vi.fn();
		const writer = { writeNullValue } as unknown as SerializationWriter;
		const concrete: SerializationWriterFactory = {
			getValidContentType: () => "application/json",
			getSerializationWriter: () => writer,
		};
		const proxy = new BackingStoreSerializationWriterProxyFactory(concrete);
		const proxiedWriter = proxy.getSerializationWriter("application/json");
		const model = { backingStore: store };

		proxiedWriter.onBeforeObjectSerialization?.(model);
		proxiedWriter.onStartObjectSerialization?.(model, proxiedWriter);
		expect(writeNullValue.mock.calls).toEqual([["cleared"], ["removed"]]);
		expect(store.get("enabled")).toBe(false);
		expect(store.get("count")).toBe(0);
		expect(store.get("name")).toBe("");
	});
});
