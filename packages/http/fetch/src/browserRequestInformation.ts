/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { RequestInformation } from "@microsoft/kiota-abstractions";

/** A send-local request that resolves its URL against the same browser base on every access. */
export class BrowserRequestInformation extends RequestInformation {
	/**
	 * Creates a copy of the request for authentication and dispatch.
	 * @param requestInfo The original request.
	 * @param browserBaseUrl The browser base URL captured for this send.
	 * @param initialUrl The initially resolved destination.
	 */
	public constructor(
		requestInfo: RequestInformation,
		private readonly browserBaseUrl: string,
		private readonly initialUrl: URL,
	) {
		super();
		this.copyRequestStateFrom(requestInfo);
	}

	/** @inheritdoc */
	public override get URL(): string {
		const url = new URL(super.URL, this.browserBaseUrl);
		if (url.protocol !== this.initialUrl.protocol || url.origin !== this.initialUrl.origin) {
			throw new Error("The browser request origin changed during authentication");
		}
		return url.href;
	}

	/** @inheritdoc */
	public override set URL(url: string) {
		super.URL = url;
	}
}
