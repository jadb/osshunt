/**
 * Consent banner logic and browser helpers (no third-party UI dependency).
 * Reads the embedded configuration, manages `aaarrr_consent` cookie storage,
 * updates Google Consent Mode v2 signals, posts proof logs to the stack API,
 * and gates Umami + `aaarrr:consent` events on analytics acceptance.
 */
import {
    ANALYTICS,
    anonymousIdOf,
    CONSENT_CONFIG_ID,
    CONSENT_COOKIE,
    consentModeSignals,
    cookieDays,
    decisionBody,
    decisionRequest,
    methodOf,
    offeredCategories,
    preferencesFrom,
    reloadAfterWithdrawal,
    revisionOf,
    type BannerConfig,
    type DecisionMethod,
    type EmbeddedConsent,
} from './consent-core';

export type Gtag = (...args: unknown[]) => void;

export interface StoredConsent {
    categories: string[];
    revision: number;
    consentId: string;
    consentTimestamp: string;
    lastConsentTimestamp: string;
    languageCode: string;
}

declare global {
    interface Window {
        aaarrrConsent?: {
            /** Analytics accepted (undefined until the visitor decided). Read by the SDK. */
            analytics?: boolean;
            decisions: number;
            lastError?: string;
        };
        dataLayer?: unknown[];
        gtag?: Gtag;
        umami?: unknown;
        __aaarrrConsentPendingOpen?: HTMLElement | null;
        __aaarrrConsentHydrated?: boolean;
    }
    interface Navigator {
        globalPrivacyControl?: boolean;
    }
}

export const UMAMI_SCRIPT_ID = 'aaarrr-umami';
export const CONSENT_FOCUS_RETURN_KEY = 'aaarrr_consent_focus_return';

export function gtag(..._args: unknown[]): void {
    window.dataLayer = window.dataLayer || [];
    // Consent Mode reads the arguments object itself, as gtag.js pushes it.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
}

let codeHash: Promise<string | undefined> | undefined;

/** SHA-256 of this module as served (its file name pins the chunks it imports). */
export function bannerCodeSha256(): Promise<string | undefined> {
    codeHash ??= (async () => {
        try {
            const body = await (await fetch(import.meta.url, { credentials: 'omit' })).arrayBuffer();
            const digest = await crypto.subtle.digest('SHA-256', body);
            return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
        } catch {
            return undefined;
        }
    })();
    return codeHash;
}

export function readConfig(): EmbeddedConsent | null {
    const el = document.getElementById(CONSENT_CONFIG_ID);
    if (!el?.textContent) return null;
    try {
        return JSON.parse(el.textContent) as EmbeddedConsent;
    } catch {
        return null;
    }
}

/**
 * Parses `aaarrr_consent` cookie from a `document.cookie` string.
 * Backward-compatible with legacy consent JSON cookies; returns null if
 * missing, malformed, wrong notice revision, or invalid `consentId` UUID.
 */
export function parseConsentCookie(cookieHeader: string, expectedRevision: number): StoredConsent | null {
    if (!cookieHeader) return null;
    let rawValue: string | null = null;
    for (const part of cookieHeader.split(';')) {
        const trimmed = part.trim();
        if (trimmed.startsWith(`${CONSENT_COOKIE}=`)) {
            rawValue = trimmed.slice(CONSENT_COOKIE.length + 1);
            break;
        }
    }
    if (!rawValue) return null;
    try {
        const parsed = JSON.parse(decodeURIComponent(rawValue)) as Partial<StoredConsent> | null;
        if (!parsed || typeof parsed !== 'object') return null;
        if (!Array.isArray(parsed.categories) || !parsed.categories.every((c) => typeof c === 'string')) return null;
        if (typeof parsed.revision !== 'number' || parsed.revision !== expectedRevision) return null;
        if (typeof parsed.consentId !== 'string' || anonymousIdOf(parsed.consentId) === null) return null;
        return {
            categories: [...parsed.categories],
            revision: parsed.revision,
            consentId: parsed.consentId,
            consentTimestamp: typeof parsed.consentTimestamp === 'string' ? parsed.consentTimestamp : '',
            lastConsentTimestamp: typeof parsed.lastConsentTimestamp === 'string' ? parsed.lastConsentTimestamp : '',
            languageCode: typeof parsed.languageCode === 'string' ? parsed.languageCode : 'en',
        };
    } catch {
        return null;
    }
}

export function readConsentCookie(banner: BannerConfig): StoredConsent | null {
    return parseConsentCookie(document.cookie, revisionOf(banner.notice.versionId));
}

export function normalizeAcceptedCategories(banner: BannerConfig, selected: readonly string[], gpc: boolean): string[] {
    return offeredCategories(banner, gpc)
        .filter((c) => c.required || selected.includes(c.key))
        .map((c) => c.key);
}

export function buildStoredConsent(input: {
    banner: BannerConfig;
    accepted: readonly string[];
    gpc: boolean;
    existing?: StoredConsent | null;
    now?: Date;
}): StoredConsent {
    const nowIso = (input.now ?? new Date()).toISOString();
    const consentId =
        input.existing?.consentId && anonymousIdOf(input.existing.consentId)
            ? input.existing.consentId
            : crypto.randomUUID();
    const consentTimestamp = input.existing?.consentTimestamp || nowIso;
    return {
        categories: normalizeAcceptedCategories(input.banner, input.accepted, input.gpc),
        revision: revisionOf(input.banner.notice.versionId),
        consentId,
        consentTimestamp,
        lastConsentTimestamp: nowIso,
        languageCode: input.banner.notice.language,
    };
}

export function serializeConsentCookie(stored: StoredConsent, days: number, secure: boolean): string {
    const maxAge = Math.max(1, Math.floor(days * 86400));
    return `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(stored))}; path=/; max-age=${maxAge}; SameSite=Lax${secure ? '; Secure' : ''}`;
}

export function writeConsentCookie(stored: StoredConsent, banner: BannerConfig, acceptType: 'all' | 'custom' | 'necessary'): void {
    const days = cookieDays(banner.policy, acceptType);
    const secure = window.location.protocol === 'https:';
    document.cookie = serializeConsentCookie(stored, days, secure);
}

export function startUmami(config: EmbeddedConsent): void {
    const umami = config.umami;
    if (!umami || document.getElementById(UMAMI_SCRIPT_ID)) return;
    const script = document.createElement('script');
    script.id = UMAMI_SCRIPT_ID;
    script.defer = true;
    script.src = umami.scriptUrl;
    script.dataset.websiteId = umami.websiteId;
    if (umami.domains?.length) script.dataset.domains = umami.domains.join(',');
    document.head.appendChild(script);
}

/** Removes Umami; true when it had been loaded on this page (a reload then stops its history hooks). */
export function stopUmami(): boolean {
    const script = document.getElementById(UMAMI_SCRIPT_ID);
    if (!script) return false;
    script.remove();
    delete window.umami;
    return true;
}

export function gatedOnPage(): string[] {
    return [...document.querySelectorAll<HTMLScriptElement>('script[data-category]')]
        .map((s) => s.dataset.category ?? '')
        .filter(Boolean);
}

export function publishConsent(analytics: boolean): void {
    const state = (window.aaarrrConsent = window.aaarrrConsent ?? { decisions: 0 });
    state.analytics = analytics;
    window.dispatchEvent(new CustomEvent('aaarrr:consent', { detail: { analytics } }));
}

export function applyConsentState(
    config: EmbeddedConsent,
    accepted: readonly string[],
    gpc: boolean,
): { analytics: boolean; wasUmamiRunning: boolean } {
    window.gtag = window.gtag || gtag;
    const preferences = preferencesFrom(config.banner, accepted, gpc);
    window.gtag('consent', 'update', consentModeSignals(config.banner, preferences, gpc));
    const analytics = preferences[ANALYTICS] === true;
    publishConsent(analytics);
    if (analytics) {
        startUmami(config);
        return { analytics: true, wasUmamiRunning: false };
    }
    const wasUmamiRunning = stopUmami();
    return { analytics: false, wasUmamiRunning };
}

export async function recordDecision(input: {
    config: EmbeddedConsent;
    accepted: readonly string[];
    consentId: string;
    gpc: boolean;
    method: DecisionMethod;
}): Promise<void> {
    const state = (window.aaarrrConsent = window.aaarrrConsent ?? { decisions: 0 });
    const userId = anonymousIdOf(input.consentId);
    if (!userId) return;
    const body = decisionBody({
        banner: input.config.banner,
        bannerCodeSha256: await bannerCodeSha256(),
        gpc: input.gpc,
        method: input.method,
        now: new Date(),
        pageUrl: `${location.origin}${location.pathname}`,
        preferences: preferencesFrom(input.config.banner, input.accepted, input.gpc),
        userId,
    });
    try {
        const { init, url } = decisionRequest(input.config.apiUrl, input.config.projectKey, body, crypto.randomUUID());
        const res = await fetch(url, init);
        if (res.ok) state.decisions += 1;
        else state.lastError = `HTTP ${res.status}`;
    } catch (error) {
        state.lastError = error instanceof Error ? error.message : String(error);
    }
}

export {
    ANALYTICS,
    cookieDays,
    methodOf,
    offeredCategories,
    preferencesFrom,
    reloadAfterWithdrawal,
    revisionOf,
    type DecisionMethod,
    type EmbeddedConsent,
};
