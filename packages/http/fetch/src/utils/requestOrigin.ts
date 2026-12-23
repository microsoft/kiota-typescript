/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

/**
 * Gets a URL's HTTP(S) origin, or undefined if the origin cannot be determined.
 * @param url - The URL to inspect.
 * @param baseUrl - The base used to resolve relative URLs, if available.
 * @returns The origin, if it can be determined.
 */
export const getHttpOrigin = (url: string, baseUrl?: string): string | undefined => {
	try {
		const parsed = new URL(url, baseUrl);
		return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.origin : undefined;
	} catch {
		return undefined;
	}
};

/**
 * Gets the origin that fetch uses for a request URL.
 * @param url - The URL sent to fetch.
 * @returns The origin, if it can be determined.
 */
export const getRequestOrigin = (url: string): string | undefined => {
	const baseUrl = typeof document !== "undefined" ? document.baseURI : typeof location !== "undefined" ? location.href : undefined;
	return getHttpOrigin(url, baseUrl);
};
