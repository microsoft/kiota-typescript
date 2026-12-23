/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { inNodeEnv } from "../utils/inNodeEnv";
import { resolveRequestUrl } from "./resolveRequestUrl";

const localhostStrings: Set<string> = new Set<string>(["localhost", "[::1]", "::1", "127.0.0.1"]);

/**
 * Validates the protocol of the url.
 * @param url - The url to validate.
 */
export const validateProtocol = (url: string): void => {
	const parsed = resolveRequestUrl(url);
	if (!parsed || (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && localhostStrings.has(parsed.hostname))) || !wasProtocolEligible(url)) {
		throw new Error("Authentication scheme can only be used with https requests");
	}
};

const wasProtocolEligible = (url: string): boolean => url.toLowerCase().startsWith("https://") || isLocalhostUrl(url) || (!inNodeEnv() && typeof window !== "undefined" && window.location.protocol === "https:");

/**
 * Checks if the url is a localhost url.
 * @param urlString - The url to check.
 * @returns True if the url is a localhost url, false otherwise.
 */
export const isLocalhostUrl = (urlString: string): boolean => {
	try {
		const url = new URL(urlString);
		return localhostStrings.has(url.hostname);
	} catch {
		return false;
	}
};
