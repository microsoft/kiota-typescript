/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { validateProtocol, isLocalhostUrl } from "../../../src/authentication";
import { inNodeEnv } from "../../../src/utils/inNodeEnv";
import { describe, beforeEach, afterEach, it, expect, vi } from "vitest";

vi.mock("../../../src/utils/inNodeEnv", () => ({
	inNodeEnv: vi.fn(),
}));

describe("validateProtocol", () => {
	beforeEach(() => {
		vi.mocked(inNodeEnv).mockReturnValue(false);
		if (typeof window === "undefined") {
			vi.stubGlobal("window", { location: { protocol: "http:" } });
		}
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

	it("should throw an error for non-https and non-localhost URLs", () => {
		expect(() => validateProtocol("http://example.com")).to.throw("Authentication scheme can only be used with https requests");
	});

	it.each(["HTTP://example.com", "ftp://example.com", "javascript:alert(1)", "data:text/plain,value", "https://", "ftp://localhost"])("should reject insecure or invalid URLs: %s", (url) => {
		expect(() => validateProtocol(url)).to.throw("Authentication scheme can only be used with https requests");
	});

	it.skipIf(typeof window !== "undefined").each([
		{ url: "http://example.test/items", baseUrl: "https://app.example.test/view" },
		{ url: "/items", baseUrl: "http://example.test/base/" },
	])("should reject $url resolved to HTTP even when the page uses HTTPS", ({ url, baseUrl }) => {
		vi.stubGlobal("window", { location: { protocol: "https:" } });
		vi.spyOn(document, "baseURI", "get").mockReturnValue(baseUrl);
		expect(() => validateProtocol(url)).to.throw("Authentication scheme can only be used with https requests");
	});

	it.skipIf(typeof window !== "undefined")("should preserve support for relative HTTPS destinations on HTTPS pages", () => {
		vi.stubGlobal("window", { location: { protocol: "https:" } });
		expect(() => validateProtocol("/path")).to.not.throw();
	});

	it.skipIf(typeof window !== "undefined" && window.location.protocol === "https:")("should not broaden protocol eligibility solely because a document base uses HTTPS", () => {
		expect(() => validateProtocol("/path")).to.throw("Authentication scheme can only be used with https requests");
	});

	it.each(["/path", "path", "//example.com/path"])("should reject relative URLs resolved against an HTTP document base: %s", (url) => {
		vi.spyOn(document, "baseURI", "get").mockReturnValue("http://example.com/base/");
		expect(() => validateProtocol(url)).to.throw("Authentication scheme can only be used with https requests");
	});

	it("should allow HTTPS URLs even with an HTTP document base", () => {
		vi.spyOn(document, "baseURI", "get").mockReturnValue("http://example.com/base/");
		expect(() => validateProtocol("https://example.com/path")).to.not.throw();
	});

	it.skipIf(typeof window !== "undefined" && window.location.protocol === "https:")("should not broaden localhost eligibility solely because a document base uses HTTP localhost", () => {
		vi.spyOn(document, "baseURI", "get").mockReturnValue("http://localhost:3000/base/");
		expect(() => validateProtocol("/path")).to.throw("Authentication scheme can only be used with https requests");
	});

	it.each(["/path", "example.com/path", "//example.com/path"])("should reject relative URLs in Node.js: %s", (url) => {
		vi.mocked(inNodeEnv).mockReturnValue(true);
		expect(() => validateProtocol(url)).to.throw("Authentication scheme can only be used with https requests");
	});

	it("should not throw an error for https URLs", () => {
		expect(() => validateProtocol("https://example.com")).to.not.throw();
	});

	it("should not throw an error for localhost URLs", () => {
		expect(() => validateProtocol("http://localhost")).to.not.throw();
		expect(() => validateProtocol("HTTP://LOCALHOST")).to.not.throw();
		expect(() => validateProtocol("http://127.0.0.1")).to.not.throw();
		expect(() => validateProtocol("http://[::1]")).to.not.throw();
	});
});

describe("isLocalhostUrl", () => {
	it("should return true for localhost URLs", () => {
		expect(isLocalhostUrl("http://localhost")).to.be.true;
		expect(isLocalhostUrl("http://127.0.0.1")).to.be.true;
		expect(isLocalhostUrl("http://[::1]")).to.be.true;
	});

	it("should return false for non-localhost URLs", () => {
		expect(isLocalhostUrl("https://example.com")).to.be.false;
	});

	it("should return false for invalid URLs", () => {
		expect(isLocalhostUrl("not a url")).to.be.false;
	});
});
