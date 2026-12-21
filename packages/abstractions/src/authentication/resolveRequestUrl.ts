/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { inNodeEnv } from "../utils/inNodeEnv";

/**
 * Resolves a request URL using the browser's document base, if available.
 * @param url The request URL to resolve.
 * @returns The resolved URL, or undefined if it cannot be resolved.
 */
export const resolveRequestUrl = (url: string): URL | undefined => {
	try {
		const baseUrl = !inNodeEnv() && typeof document !== "undefined" ? document.baseURI : undefined;
		return new URL(url, baseUrl);
	} catch {
		return undefined;
	}
};
