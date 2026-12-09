/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { assert, it } from "vitest";
import { BackingStoreSerializationWriterProxyFactory, InMemoryBackingStore } from "@microsoft/kiota-abstractions";
import { JsonSerializationWriterFactory } from "../../src/index";

it("serializes changed falsy values without duplicate null properties", () => {
	const backingStore = new InMemoryBackingStore();
	backingStore.set("unchanged", null);
	backingStore.initializationCompleted = true;
	backingStore.set("cleared", null);
	backingStore.set("removed", undefined);
	backingStore.set("enabled", false);
	backingStore.set("count", 0);
	backingStore.set("name", "");

	const factory = new BackingStoreSerializationWriterProxyFactory(new JsonSerializationWriterFactory());
	const writer = factory.getSerializationWriter("application/json");
	writer.writeObjectValue(undefined, { backingStore }, (serializer, model) => {
		serializer.writeBooleanValue("enabled", model?.backingStore?.get<boolean>("enabled"));
		serializer.writeNumberValue("count", model?.backingStore?.get<number>("count"));
		serializer.writeStringValue("name", model?.backingStore?.get<string>("name"));
	});

	const content = new TextDecoder().decode(writer.getSerializedContent());
	assert.equal(content, '{"cleared":null,"removed":null,"enabled":false,"count":0,"name":""}');
});

it("writes values changed to null once", () => {
	const backingStore = new InMemoryBackingStore();
	backingStore.set("status", "notStarted");
	backingStore.set("name", "name");
	backingStore.initializationCompleted = true;
	backingStore.set("status", null);
	backingStore.set("name", null);

	const factory = new BackingStoreSerializationWriterProxyFactory(new JsonSerializationWriterFactory());
	const writer = factory.getSerializationWriter("application/json");
	writer.writeObjectValue(undefined, { backingStore }, (serializer, model) => {
		serializer.writeEnumValue("status", model?.backingStore?.get<string>("status"));
		serializer.writeStringValue("name", model?.backingStore?.get<string>("name"));
		serializer.writeObjectValue("nested", { status: null }, (nestedSerializer, nested) => {
			nestedSerializer.writeEnumValue("status", nested?.status);
		});
	});

	const content = new TextDecoder().decode(writer.getSerializedContent());
	assert.equal(content, '{"status":null,"name":null,"nested":{"status":null}}');
});
