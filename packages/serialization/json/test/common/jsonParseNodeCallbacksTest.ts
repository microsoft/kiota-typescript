/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { assert, describe, it } from "vitest";
import { BackingStoreParseNodeFactory, InMemoryBackingStoreFactory, type BackedModel, type Parsable, type ParsableFactory } from "@microsoft/kiota-abstractions";
import { JsonParseNode, JsonParseNodeFactory } from "../../src/index";

interface TestModel extends Parsable, BackedModel {
	name?: string;
	child?: TestModel;
	children?: TestModel[];
}

const createTestModel: ParsableFactory<TestModel> =
	() =>
	(model = {}) => ({
		backingStoreEnabled: () => {},
		name: (node) => {
			model.name = node.getStringValue();
		},
		child: (node) => {
			model.child = node.getObjectValue(createTestModel);
		},
		children: (node) => {
			model.children = node.getCollectionOfObjectValues(createTestModel);
		},
	});

describe("JsonParseNode callbacks", () => {
	it("propagates callbacks through explicitly selected child nodes", () => {
		const root = new JsonParseNode({ envelope: { item: { name: "child" } } });
		const events: string[] = [];
		root.onBeforeAssignFieldValues = (model: TestModel) => {
			assert.isUndefined(model.name);
			events.push("before");
		};
		root.onAfterAssignFieldValues = (model: TestModel) => {
			assert.equal(model.name, "child");
			events.push("after");
		};

		const child = root.getChildNode("envelope")?.getChildNode("item");
		assert.isDefined(child);
		assert.deepEqual(events, []);
		const model = child!.getObjectValue(createTestModel);
		assert.equal(model.name, "child");
		assert.deepEqual(events, ["before", "after"]);
	});

	it("invokes callbacks around each root collection item", () => {
		const node = new JsonParseNode([{ name: "first" }, { name: "second" }]);
		const events: (Parsable | string)[] = [];
		node.onBeforeAssignFieldValues = (model: TestModel) => {
			assert.isUndefined(model.name);
			events.push("before", model);
		};
		node.onAfterAssignFieldValues = (model) => events.push("after", model);

		const models = node.getCollectionOfObjectValues(createTestModel)!;
		assert.deepEqual(
			models.map((model) => model.name),
			["first", "second"],
		);
		assert.deepEqual(events, ["before", models[0], "after", models[0], "before", models[1], "after", models[1]]);
	});

	it("preserves callback ordering through nested objects and collections", () => {
		const node = new JsonParseNode({ child: { name: "child" }, children: [{ name: "first", child: { name: "grandchild" } }] });
		const events: (Parsable | string)[] = [];
		node.onBeforeAssignFieldValues = (model) => events.push("before", model);
		node.onAfterAssignFieldValues = (model) => events.push("after", model);

		const model = node.getObjectValue(createTestModel);
		const first = model.children![0];
		const grandchild = first.child!;
		assert.equal(model.child!.name, "child");
		assert.equal(first.name, "first");
		assert.equal(grandchild.name, "grandchild");
		assert.deepEqual(events, ["before", model, "before", model.child!, "after", model.child!, "before", first, "before", grandchild, "after", grandchild, "after", first, "after", model]);
	});

	it.each(["before", "after"])("supports only the %s callback", (stage) => {
		const node = new JsonParseNode([{ name: "child" }]);
		const models: Parsable[] = [];
		if (stage === "before") {
			node.onBeforeAssignFieldValues = (model) => models.push(model);
		} else {
			node.onAfterAssignFieldValues = (model) => models.push(model);
		}
		const result = node.getCollectionOfObjectValues(createTestModel)!;
		assert.deepEqual(models, result);
	});

	it("does not invoke model callbacks for missing children or primitive fields", () => {
		const node = new JsonParseNode({ name: "value" });
		const events: Parsable[] = [];
		node.onBeforeAssignFieldValues = (model) => events.push(model);
		node.onAfterAssignFieldValues = (model) => events.push(model);
		assert.isUndefined(node.getChildNode("missing"));
		assert.equal(node.getChildNode("name")?.getStringValue(), "value");
		assert.deepEqual(events, []);
	});

	it.each([false, true])("initializes backing stores before tracking later edits (nested: %s)", (nested) => {
		const factory = new BackingStoreParseNodeFactory(new JsonParseNodeFactory(new InMemoryBackingStoreFactory()));
		const items = [{ name: "first" }, { name: "second" }];
		const content = new TextEncoder().encode(JSON.stringify(nested ? { children: items } : items)).buffer;
		const root = factory.getRootParseNode("application/json", content);
		const models = (nested ? root.getObjectValue(createTestModel).children : root.getCollectionOfObjectValues(createTestModel))!;

		for (const model of models) {
			const store = model.backingStore!;
			assert.isTrue(store.initializationCompleted);
			store.returnOnlyChangedValues = true;
			assert.deepEqual(store.enumerate(), []);
		}
		models[0].name = "updated";
		assert.deepEqual(models[0].backingStore!.enumerate(), [{ key: "name", value: "updated" }]);
		assert.deepEqual(models[1].backingStore!.enumerate(), []);
	});
});
