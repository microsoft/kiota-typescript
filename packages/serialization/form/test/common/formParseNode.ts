/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { assert, describe, it } from "vitest";

import { DateOnly, TimeOnly } from "@microsoft/kiota-abstractions";
import { FormParseNode, FormSerializationWriter } from "../../src/index";
import { createTestParserFromDiscriminatorValue, type TestEntity } from "../testEntity";

describe("FormParseNode", () => {
	const testUserForm =
		"displayName=Megan+Bowen&" +
		"numbers=one,two,thirtytwo&" +
		"givenName=Megan&" +
		"accountEnabled=true&" +
		"createdDateTime=2017-07-29T03:07:25Z&" +
		"jobTitle=Auditor&" +
		"mail=MeganB@M365x214355.onmicrosoft.com&" +
		"mobilePhone=null&" +
		"officeLocation=null&" +
		"preferredLanguage=en-US&" +
		"surname=Bowen&" +
		"workDuration=PT1H&" +
		"startWorkTime=08:00:00.0000000&" +
		"endWorkTime=17:00:00.0000000&" +
		"userPrincipalName=MeganB@M365x214355.onmicrosoft.com&" +
		"birthday=2017-09-04&" +
		"deviceNames=device1&deviceNames=device2&" + //collection property
		"id=48d31887-5fad-4d73-a9f5-3c356e68a038";
	it("getsEntityValueFromForm", () => {
		const parseNode = new FormParseNode(testUserForm);
		const testEntity = parseNode.getObjectValue(createTestParserFromDiscriminatorValue) as TestEntity;
		assert.isNotNull(testEntity);
		assert.isUndefined(testEntity.officeLocation);
		assert.equal(testEntity.id, "48d31887-5fad-4d73-a9f5-3c356e68a038");
		assert.equal((testEntity as any)["jobTitle"], "Auditor");
		assert.equal(Object.prototype.hasOwnProperty.call(testEntity, "mobilePhone"), false);
		assert.equal(testEntity.workDuration?.toString(), "PT1H");
		assert.equal(2, testEntity.deviceNames?.length);
		assert.equal(testEntity.deviceNames?.[0], "device1");
		assert.equal(testEntity.deviceNames?.[1], "device2");
		assert.equal(testEntity.startWorkTime?.toString(), "08:00:00.0000000");
		assert.equal(testEntity.endWorkTime?.toString(), "17:00:00.0000000");
		assert.equal(testEntity.birthday?.toString(), "2017-09-04");
	});
	it("getCollectionOfObjectValuesFromForm", () => {
		const parseNode = new FormParseNode(testUserForm);
		assert.throw(() => parseNode.getCollectionOfObjectValues(createTestParserFromDiscriminatorValue));
	});
	it.each([
		["Senior+Engineer", "Senior Engineer"],
		["Senior%20Engineer", "Senior Engineer"],
		["R%26D%3D1%2B2", "R&D=1+2"],
		["%252B%2520", "%2B%20"],
		["caf%C3%A9", "caf\u00e9"],
		["%6Eull", "null"],
		["Auditor", "Auditor"],
		["", ""],
		["0", "0"],
		["false", "false"],
	])("decodes unknown field %j consistently with known fields", (encoded, expected) => {
		const parseNode = new FormParseNode(`id=${encoded}&jobTitle=${encoded}`);
		const entity = parseNode.getObjectValue(createTestParserFromDiscriminatorValue);
		assert.equal(entity.id, expected);
		assert.equal((entity as Record<string, unknown>)["jobTitle"], expected);
	});
	it.each([
		["jobTitle=Senior+Engineer&jobTitle=R%26D", "Senior Engineer,R&D"],
		["jobTitle=&jobTitle=Senior%20Engineer", ",Senior Engineer"],
		["jobTitle=Auditor&jobTitle=Author", "Auditor,Author"],
	])("decodes repeated unknown fields in %j without changing their representation", (raw, expected) => {
		const entity = new FormParseNode(raw).getObjectValue(createTestParserFromDiscriminatorValue);
		assert.equal((entity as Record<string, unknown>)["jobTitle"], expected);
	});
	it("decodes unknown fields serialized by the form writer", () => {
		const writer = new FormSerializationWriter();
		const additionalData = { "job title": "R&D + 100%", description: "%20 is literal" };
		writer.writeAdditionalData(additionalData);
		const raw = new TextDecoder().decode(writer.getSerializedContent());
		const entity = new FormParseNode(raw).getObjectValue(createTestParserFromDiscriminatorValue);
		assert.deepEqual(entity, additionalData);
	});
	it("returnsDefaultIfChildNodeDoesNotExist", () => {
		const parseNode = new FormParseNode(testUserForm);
		const imaginaryNode = parseNode.getChildNode("imaginaryNode");
		assert.isUndefined(imaginaryNode);
	});
	it("parses time only with fractional seconds correctly", () => {
		const node1 = new FormParseNode("startWorkTime=08%3A30%3A45.5");
		const child1 = node1.getChildNode("startWorkTime");
		const time1 = child1?.getTimeOnlyValue();
		assert.isDefined(time1);
		assert.equal(time1?.picoseconds, 5000000);
		assert.equal(time1?.toString(), "08:30:45.5000000");

		const node2 = new FormParseNode("startWorkTime=08%3A30%3A45.123");
		const child2 = node2.getChildNode("startWorkTime");
		const time2 = child2?.getTimeOnlyValue();
		assert.isDefined(time2);
		assert.equal(time2?.picoseconds, 1230000);
		assert.equal(time2?.toString(), "08:30:45.1230000");
	});
	it("Test enum values with special or reserved characters", async () => {
		type Test_status = (typeof Test_statusObject)[keyof typeof Test_statusObject];
		const Test_statusObject = {
			IN_PROGRESS: "IN_PROGRESS",
			INPROGRESS: "IN PROGRESS",
			NEW_ESCAPED: "NEW",
		} as const;

		const enumValueResult = new FormParseNode("NEW").getEnumValue(Test_statusObject) as Test_status;
		assert.equal(enumValueResult, Test_statusObject.NEW_ESCAPED);

		const enumValueResult2 = new FormParseNode("IN_PROGRESS").getEnumValue(Test_statusObject) as Test_status;
		assert.equal(enumValueResult2, Test_statusObject.IN_PROGRESS);

		const enumValueResult3 = new FormParseNode("IN PROGRESS").getEnumValue(Test_statusObject) as Test_status;
		assert.equal(enumValueResult3, Test_statusObject.INPROGRESS);
	});
	it("getCollectionOfPrimitiveValues returns decoded string values for explicit string primitive", () => {
		const result = new FormParseNode("one,two,three").getCollectionOfPrimitiveValues<string>("string");
		assert.deepEqual(result, ["one", "two", "three"]);
	});
	it("getCollectionOfPrimitiveValues returns string values when requested and elements look typed", () => {
		const result = new FormParseNode("1,true,2023-01-01").getCollectionOfPrimitiveValues<string>("string");
		assert.deepEqual(result, ["1", "true", "2023-01-01"]);
	});
	it("getCollectionOfPrimitiveValues returns decoded string values when requested", () => {
		const result = new FormParseNode("hello%20world,foo%26bar").getCollectionOfPrimitiveValues<string>("string");
		assert.deepEqual(result, ["hello world", "foo&bar"]);
	});
	it("getCollectionOfPrimitiveValues returns number values when requested", () => {
		const result = new FormParseNode("1,2.5,3").getCollectionOfPrimitiveValues<number>("number");
		assert.deepEqual(result, [1, 2.5, 3]);
	});
	it("getCollectionOfPrimitiveValues returns boolean values when requested", () => {
		const result = new FormParseNode("true,0,1,false").getCollectionOfPrimitiveValues<boolean>("boolean");
		assert.deepEqual(result, [true, false, true, false]);
	});
	it("getCollectionOfPrimitiveValues returns Date values when requested", () => {
		const result = new FormParseNode("2023-01-01T00%3A00%3A00.000Z,2023-06-15T00%3A00%3A00.000Z").getCollectionOfPrimitiveValues<Date>("Date");
		assert.deepEqual(
			result?.map((x) => x.toISOString()),
			["2023-01-01T00:00:00.000Z", "2023-06-15T00:00:00.000Z"],
		);
	});
	it("getCollectionOfPrimitiveValues returns DateOnly values when requested", () => {
		const result = new FormParseNode("2023-01-01,2023-06-15").getCollectionOfPrimitiveValues<DateOnly>("DateOnly");
		assert.deepEqual(
			result?.map((x) => x.toString()),
			["2023-01-01", "2023-06-15"],
		);
		assert.instanceOf(result?.[0], DateOnly);
	});
	it("getCollectionOfPrimitiveValues returns TimeOnly values when requested", () => {
		const result = new FormParseNode("08%3A00%3A00.0000000,17%3A30%3A00.0000000").getCollectionOfPrimitiveValues<TimeOnly>("TimeOnly");
		assert.deepEqual(
			result?.map((x) => x.toString()),
			["08:00:00.0000000", "17:30:00.0000000"],
		);
		assert.instanceOf(result?.[0], TimeOnly);
	});
	it("decodesPlusSignsAsSpacesInStringValuesAndKeys", () => {
		const raw = "first+name=Megan+Bowen&last+name=Smith&formula=1%2B1%3D2";
		const parseNode = new FormParseNode(raw);

		const firstName = parseNode.getChildNode("first name")?.getStringValue();
		assert.equal(firstName, "Megan Bowen");

		const lastName = parseNode.getChildNode("last name")?.getStringValue();
		assert.equal(lastName, "Smith");

		const formula = parseNode.getChildNode("formula")?.getStringValue();
		assert.equal(formula, "1+1=2");
	});
	it("decodesMixedPercentEncodingAndPlusSignsCorrectly", () => {
		const raw = "query=search+terms%20with%20spaces%2Bplus&user+address%20line=123+Main+St.";
		const parseNode = new FormParseNode(raw);

		const query = parseNode.getChildNode("query")?.getStringValue();
		assert.equal(query, "search terms with spaces+plus");

		const address = parseNode.getChildNode("user address line")?.getStringValue();
		assert.equal(address, "123 Main St.");

		const collection = new FormParseNode("one+two,three+four").getCollectionOfPrimitiveValues<string>("string");
		assert.deepEqual(collection, ["one two", "three four"]);
	});
	it("preservesEqualsSignInValues", () => {
		const raw = "client_secret=secret=with=equals&token=abc==&query=a=1&b=2";
		const parseNode = new FormParseNode(raw);

		const secret = parseNode.getChildNode("client_secret")?.getStringValue();
		assert.equal(secret, "secret=with=equals");

		const token = parseNode.getChildNode("token")?.getStringValue();
		assert.equal(token, "abc==");

		const query = parseNode.getChildNode("query")?.getStringValue();
		assert.equal(query, "a=1");

		const b = parseNode.getChildNode("b")?.getStringValue();
		assert.equal(b, "2");
	});
	it("handlesEmptyValuesAndEmptyChildNodes", () => {
		const raw = "key=&other=value";
		const parseNode = new FormParseNode(raw);

		const emptyChild = parseNode.getChildNode("key");
		assert.isDefined(emptyChild);
		assert.equal(emptyChild?.getStringValue(), "");

		const otherChild = parseNode.getChildNode("other");
		assert.isDefined(otherChild);
		assert.equal(otherChild?.getStringValue(), "value");

		const emptyNode = new FormParseNode("");
		assert.equal(emptyNode.getStringValue(), "");
	});
	it("preservesEmptyValuesInRepeatedKeys", () => {
		const parseNodeWithValues = new FormParseNode("items=&items=value");
		const itemsWithValues = parseNodeWithValues.getChildNode("items")?.getCollectionOfPrimitiveValues<string>("string");
		assert.deepEqual(itemsWithValues, ["", "value"]);

		const parseNodeBothEmpty = new FormParseNode("items=&items=");
		const itemsBothEmpty = parseNodeBothEmpty.getChildNode("items")?.getCollectionOfPrimitiveValues<string>("string");
		assert.deepEqual(itemsBothEmpty, ["", ""]);
	});
	it("deserializesObjectWithEmptyFieldsWithoutThrowing", () => {
		const raw = "id=&officeLocation=&jobTitle=Auditor";
		const parseNode = new FormParseNode(raw);
		const testEntity = parseNode.getObjectValue(createTestParserFromDiscriminatorValue) as TestEntity;
		assert.isNotNull(testEntity);
		assert.equal(testEntity.id, "");
		assert.equal(testEntity.officeLocation, "");
		assert.equal((testEntity as Record<string, unknown>)["jobTitle"], "Auditor");
	});
	it("getNumberValueHandlesZeroEmptyAndInvalidValues", () => {
		assert.equal(new FormParseNode("0").getNumberValue(), 0);
		assert.equal(new FormParseNode("42.5").getNumberValue(), 42.5);
		assert.isUndefined(new FormParseNode("").getNumberValue());
		assert.isUndefined(new FormParseNode("   ").getNumberValue());
		assert.isUndefined(new FormParseNode("not-a-number").getNumberValue());
	});
});
