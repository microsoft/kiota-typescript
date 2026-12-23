/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { expect, describe, beforeEach, afterEach, it, vi } from "vitest";
import { AllowedHostsValidator } from "../../../src/authentication";
import { inNodeEnv } from "../../../src/utils/inNodeEnv";

vi.mock("../../../src/utils/inNodeEnv", () => ({
	inNodeEnv: vi.fn(),
}));

describe("AllowedHostsValidator", () => {
	let validator: AllowedHostsValidator;

	beforeEach(() => {
		validator = new AllowedHostsValidator(new Set(["example.com", "test.com"]));
		vi.mocked(inNodeEnv).mockReturnValue(false);
		if (typeof document === "undefined") {
			vi.stubGlobal("document", {
				get baseURI() {
					return "https://app.example.test/view";
				},
			});
		} else {
			vi.spyOn(document, "baseURI", "get").mockReturnValue("https://app.example.test/view");
		}
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	it("constructor should validate hosts", () => {
		expect(() => new AllowedHostsValidator(new Set(["http://invalid.com"]))).to.throw("host should not contain http or https prefix");
	});

	it("getAllowedHosts should return correct hosts", () => {
		expect(JSON.stringify(validator.getAllowedHosts())).to.equal(JSON.stringify(["example.com", "test.com"]));
	});

	it("setAllowedHosts should update allowed hosts", () => {
		validator.setAllowedHosts(new Set(["newhost.com"]));
		expect(JSON.stringify(validator.getAllowedHosts())).to.equal(JSON.stringify(["newhost.com"]));
	});

	it("setAllowedHosts should validate new hosts", () => {
		expect(() => validator.setAllowedHosts(new Set(["https://invalid.com"]))).to.throw("host should not contain http or https prefix");
	});

	it("isUrlHostValid should return true for valid hosts", () => {
		expect(validator.isUrlHostValid("http://example.com/path")).to.be.true;
		expect(validator.isUrlHostValid("http://test.com/path")).to.be.true;
	});

	it("isUrlHostValid should return false for invalid hosts", () => {
		expect(validator.isUrlHostValid("http://invalid.com/path")).to.be.false;
	});

	it("isUrlHostValid should validate protocol-relative urls without an explicit scheme", () => {
		expect(validator.isUrlHostValid("//example.com/path")).to.be.true;
		expect(validator.isUrlHostValid("//invalid.com/path")).to.be.false;
	});

	it.each(["/example.com/path", "example.com/path", "./example.com/path", "/example.com/path?next=https://example.com"])("isUrlHostValid should not treat a hostname in a relative path as the destination: %s", (url) => {
		expect(validator.isUrlHostValid(url)).to.be.false;
	});

	it.each(["/path", "path", "./path", "../path", "?query=value", "#fragment"])("isUrlHostValid should not broaden relative URL eligibility: %s", (url) => {
		validator.setAllowedHosts(new Set(["app.example.test"]));
		expect(validator.isUrlHostValid(url)).to.be.false;
	});

	it("isUrlHostValid should preserve eligibility for protocol-relative hosts with ports", () => {
		vi.spyOn(document, "baseURI", "get").mockReturnValue("https://example.com:8443/base/");
		expect(validator.isUrlHostValid("//example.com:8443/path")).to.be.true;
	});

	it.skipIf(typeof window !== "undefined")("isUrlHostValid should retain eligible same-scheme URLs resolved to the page host", () => {
		vi.stubGlobal("window", { location: { protocol: "https:", host: "example.com" } });
		vi.spyOn(document, "baseURI", "get").mockReturnValue("https://example.com/app/");
		expect(validator.isUrlHostValid("https:items")).to.be.true;
	});

	it.each(["/example.com/path", "example.com/path", "//example.com/path"])("isUrlHostValid should reject relative URLs in Node.js: %s", (url) => {
		vi.mocked(inNodeEnv).mockReturnValue(true);
		expect(validator.isUrlHostValid(url)).to.be.false;
	});

	it("isUrlHostValid should return true for subdomain matching allowed suffix", () => {
		validator = new AllowedHostsValidator(new Set([".fabric.microsoft.com"]));
		expect(validator.isUrlHostValid("https://abc.123.graphql.fabric.microsoft.com/path")).to.be.true;
	});

	it("isUrlHostValid should return false for bare domain when allowed as suffix", () => {
		validator = new AllowedHostsValidator(new Set([".fabric.microsoft.com"]));
		expect(validator.isUrlHostValid("https://fabric.microsoft.com/path")).to.be.false;
	});

	it("isUrlHostValid suffix matching should be case insensitive", () => {
		validator = new AllowedHostsValidator(new Set([".Fabric.Microsoft.COM"]));
		expect(validator.isUrlHostValid("https://ABC.z2c.graphql.fabric.microsoft.com/path")).to.be.true;
	});

	it("isUrlHostValid should allow multiple valid hosts with suffix entries", () => {
		validator = new AllowedHostsValidator(new Set(["example.com", "api.example.com", ".fabric.microsoft.com"]));
		expect(validator.isUrlHostValid("https://example.com/path")).to.be.true;
		expect(validator.isUrlHostValid("https://api.example.com/path")).to.be.true;
		expect(validator.isUrlHostValid("https://other.com/path")).to.be.false;
		expect(validator.isUrlHostValid("https://abc.123.graphql.fabric.microsoft.com/path")).to.be.true;
	});

	it("isUrlHostValid should allow suffix based hosts after update", () => {
		validator.setAllowedHosts(new Set([".fabric.microsoft.com"]));
		expect(validator.isUrlHostValid("https://abc.123.graphql.fabric.microsoft.com/path")).to.be.true;
	});

	it("isUrlHostValid should return false for invalid URLs", () => {
		expect(validator.isUrlHostValid("invalid")).to.be.false;
	});

	it("isUrlHostValid should return false for a mismatched host in the userinfo section", () => {
		expect(validator.isUrlHostValid("https://example.com:443@evil.com/path")).to.be.false;
	});

	it("isUrlHostValid should return false when userinfo is present", () => {
		expect(validator.isUrlHostValid("https://user:pass@example.com/path")).to.be.false;
	});
});
