/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import type { FetchHeadersInit, FetchRequestInit } from "./fetchDefinitions";

/**
 * @module MiddlewareUtil
 */

export interface HeadersLike {
	get(name: string): string | null;
	set(name: string, value: string): void;
	delete(name: string): void;
	forEach?(callbackfn: (value: string, key: string, parent: unknown) => void, thisArg?: unknown): void;
	entries?(): IterableIterator<[string, string]>;
	[Symbol.iterator]?(): IterableIterator<[string, string]>;
}

export const isHeadersLike = (headers: unknown): headers is HeadersLike => {
	return typeof headers === "object" && headers !== null && typeof (headers as Partial<HeadersLike>).get === "function" && typeof (headers as Partial<HeadersLike>).set === "function" && typeof (headers as Partial<HeadersLike>).delete === "function";
};

/**
 * To get the request header from the request
 * @param options - The request options object
 * @param key - The header key string
 * @returns A header value for the given key from the request
 */
export const getRequestHeader = (options: FetchRequestInit | RequestInit | undefined, key: string): string | undefined => {
	const headers = options?.headers;
	if (!headers || !key) {
		return undefined;
	}
	if (isHeadersLike(headers)) {
		const value = headers.get(key);
		return value !== null ? value : undefined;
	}
	const lowerKey = key.toLowerCase();
	if (Array.isArray(headers)) {
		const values: string[] = [];
		for (const entry of headers) {
			if (Array.isArray(entry) && typeof entry[0] === "string" && entry[0].toLowerCase() === lowerKey) {
				values.push(entry[1]);
			}
		}
		return values.length > 0 ? values.join(", ") : undefined;
	}
	const record = headers as Record<string, string>;
	const recordValues: string[] = [];
	for (const existingKey of Object.keys(record)) {
		if (existingKey.toLowerCase() === lowerKey) {
			recordValues.push(record[existingKey]);
		}
	}
	return recordValues.length > 0 ? recordValues.join(", ") : undefined;
};

/**
 * To set the header value to the given request
 * @param options - The request options object
 * @param key - The header key string
 * @param value - The header value string
 */
export const setRequestHeader = (options: FetchRequestInit | RequestInit | undefined, key: string, value: string): void => {
	if (!options || !key) {
		return;
	}
	if (!options.headers) {
		options.headers = { [key]: value };
		return;
	}
	if (isHeadersLike(options.headers)) {
		options.headers.set(key, value);
		return;
	}
	const lowerKey = key.toLowerCase();
	if (Array.isArray(options.headers)) {
		const entries = options.headers;
		let firstIndex = -1;
		for (let i = 0; i < entries.length; i++) {
			if (Array.isArray(entries[i]) && typeof entries[i][0] === "string" && entries[i][0].toLowerCase() === lowerKey) {
				firstIndex = i;
				break;
			}
		}
		if (firstIndex === -1) {
			entries.push([key, value]);
			return;
		}
		entries[firstIndex] = [key, value];
		for (let i = entries.length - 1; i > firstIndex; i--) {
			if (Array.isArray(entries[i]) && typeof entries[i][0] === "string" && entries[i][0].toLowerCase() === lowerKey) {
				entries.splice(i, 1);
			}
		}
		return;
	}
	const record = options.headers as Record<string, string>;
	for (const existingKey of Object.keys(record)) {
		if (existingKey !== key && existingKey.toLowerCase() === lowerKey) {
			delete record[existingKey];
		}
	}
	record[key] = value;
};

/**
 * To delete the header key to the given request
 * @param options - The request options object
 * @param key - The header key string
 */
export const deleteRequestHeader = (options: FetchRequestInit | RequestInit | undefined, key: string): void => {
	if (!options?.headers || !key) {
		return;
	}
	if (isHeadersLike(options.headers)) {
		options.headers.delete(key);
		return;
	}
	const lowerKey = key.toLowerCase();
	if (Array.isArray(options.headers)) {
		const entries = options.headers;
		for (let i = entries.length - 1; i >= 0; i--) {
			if (Array.isArray(entries[i]) && typeof entries[i][0] === "string" && entries[i][0].toLowerCase() === lowerKey) {
				entries.splice(i, 1);
			}
		}
		return;
	}
	const record = options.headers as Record<string, string>;
	for (const existingKey of Object.keys(record)) {
		if (existingKey.toLowerCase() === lowerKey) {
			delete record[existingKey];
		}
	}
};

/**
 * To append the header value to the given request
 * @param options - The request options object
 * @param key - The header key string
 * @param value - The header value string
 * @param separator - The separator string
 */
export const appendRequestHeader = (options: FetchRequestInit | RequestInit | undefined, key: string, value: string, separator = ", "): void => {
	if (!options || !key) {
		return;
	}
	if (!options.headers) {
		options.headers = { [key]: value };
		return;
	}
	if (isHeadersLike(options.headers)) {
		const existing = options.headers.get(key);
		options.headers.set(key, existing === null || existing === "" ? value : `${existing}${separator}${value}`);
		return;
	}
	const lowerKey = key.toLowerCase();
	if (Array.isArray(options.headers)) {
		const entries = options.headers;
		let firstIndex = -1;
		const tupleValues: string[] = [];
		for (let i = 0; i < entries.length; i++) {
			if (Array.isArray(entries[i]) && typeof entries[i][0] === "string" && entries[i][0].toLowerCase() === lowerKey) {
				if (firstIndex === -1) {
					firstIndex = i;
				}
				if (entries[i][1]) {
					tupleValues.push(entries[i][1]);
				}
			}
		}
		if (firstIndex === -1) {
			entries.push([key, value]);
			return;
		}
		for (let i = entries.length - 1; i > firstIndex; i--) {
			if (Array.isArray(entries[i]) && typeof entries[i][0] === "string" && entries[i][0].toLowerCase() === lowerKey) {
				entries.splice(i, 1);
			}
		}
		entries[firstIndex] = [key, tupleValues.length > 0 ? `${tupleValues.join(separator)}${separator}${value}` : value];
		return;
	}
	const record = options.headers as Record<string, string>;
	const existingValues: string[] = [];
	for (const existingKey of Object.keys(record)) {
		if (existingKey.toLowerCase() === lowerKey) {
			if (record[existingKey]) {
				existingValues.push(record[existingKey]);
			}
			if (existingKey !== key) {
				delete record[existingKey];
			}
		}
	}
	record[key] = existingValues.length > 0 ? `${existingValues.join(separator)}${separator}${value}` : value;
};

/**
 * Clones a HeadersInit structure while preserving its representation
 * (Headers instance, tuple array, or plain record).
 * @param headers - The headers structure to clone
 * @returns A shallow-cloned HeadersInit preserving the original representation
 */
export const cloneRequestHeaders = <T extends HeadersInit | FetchHeadersInit | undefined>(headers: T): T => {
	if (!headers) {
		return undefined as T;
	}
	if (isHeadersLike(headers)) {
		if (typeof Headers !== "undefined" && headers instanceof Headers) {
			return new Headers(headers) as T;
		}
		if (typeof Headers !== "undefined") {
			const cloned = new Headers();
			if (typeof headers.forEach === "function") {
				headers.forEach((value, key) => {
					cloned.append(key, value);
				});
			} else if (typeof headers[Symbol.iterator] === "function") {
				for (const [key, value] of headers as Iterable<[string, string]>) {
					cloned.append(key, value);
				}
			} else if (typeof headers.entries === "function") {
				for (const [key, value] of headers.entries()) {
					cloned.append(key, value);
				}
			}
			return cloned as T;
		}
	}
	if (Array.isArray(headers)) {
		return headers.map((entry) => (Array.isArray(entry) ? ([...entry] as [string, string]) : entry)) as T;
	}
	return { ...(headers as Record<string, string>) } as T;
};
