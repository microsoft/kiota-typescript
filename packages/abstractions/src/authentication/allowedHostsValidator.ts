/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { resolveRequestUrl } from "./resolveRequestUrl";

/**
 * Maintains a list of valid hosts and allows authentication providers to
 * check whether a host is valid before authenticating a request
 */
export class AllowedHostsValidator {
	private allowedHosts: Set<string>;
	/**
	 * Creates a new AllowedHostsValidator object with provided values.
	 * @param allowedHosts A list of valid hosts.  If the list is empty, all hosts are valid.
	 */
	public constructor(allowedHosts: Set<string> = new Set<string>()) {
		this.validateHosts(allowedHosts);
		this.allowedHosts = this.normalizeHosts(allowedHosts);
	}
	/**
	 * Gets the list of valid hosts.  If the list is empty, all hosts are valid.
	 * @returns A list of valid hosts.  If the list is empty, all hosts are valid.
	 */
	public getAllowedHosts(): string[] {
		return Array.from(this.allowedHosts);
	}
	/**
	 * Sets the list of valid hosts.  If the list is empty, all hosts are valid.
	 * @param allowedHosts A list of valid hosts.  If the list is empty, all hosts are valid.
	 */
	public setAllowedHosts(allowedHosts: Set<string>): void {
		this.validateHosts(allowedHosts);
		this.allowedHosts = this.normalizeHosts(allowedHosts);
	}
	/**
	 * Checks whether the provided host is valid.
	 * @param url The url to check.
	 * @returns True if the host is valid, false otherwise.
	 */
	public isUrlHostValid(url: string): boolean {
		if (!url) return false;
		if (this.allowedHosts.size === 0) return true;
		const parsed = resolveRequestUrl(url);
		if (!parsed || parsed.username || parsed.password) {
			return false;
		}
		// The legacy check can only narrow eligibility; it never replaces the resolved-host check.
		return this.isHostValid(parsed.hostname) && this.wasHostEligible(url);
	}

	private wasHostEligible(url: string): boolean {
		const location = typeof window !== "undefined" ? window.location : undefined;
		const candidate = url.includes("://") ? url : !url.startsWith("http") ? `${location?.protocol ?? "https:"}//${url.replace(/^\/\//, "")}` : undefined;
		if (!candidate) return !!location?.host && this.isHostValid(location.host);
		try {
			const parsed = new URL(candidate);
			return !parsed.username && !parsed.password && this.isHostValid(parsed.hostname);
		} catch {
			return false;
		}
	}

	private isHostValid(host: string): boolean {
		const normalizedHost = host.toLowerCase();
		if (this.allowedHosts.has(normalizedHost)) {
			return true;
		}
		return Array.from(this.allowedHosts).some((allowedHost) => allowedHost.startsWith(".") && normalizedHost.endsWith(allowedHost));
	}
	private normalizeHosts(hostsToNormalize: Set<string>): Set<string> {
		return new Set(Array.from(hostsToNormalize, (host) => host.toLowerCase()));
	}

	private validateHosts(hostsToValidate: Set<string>) {
		if (!hostsToValidate) {
			throw new Error("hostsToValidate cannot be null");
		}
		hostsToValidate.forEach((host) => {
			if (host.toLowerCase().startsWith("http://") || host.toLowerCase().startsWith("https://")) {
				throw new Error("host should not contain http or https prefix");
			}
		});
	}
}
