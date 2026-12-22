/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { inNodeEnv } from "@microsoft/kiota-abstractions";

/**
 * Gets the base URL used by browser fetch.
 * @returns The document base URL, or undefined outside a browser document.
 */
export const getBrowserBaseUrl = (): string | undefined => (!inNodeEnv() && typeof document !== "undefined" ? document.baseURI : undefined);
