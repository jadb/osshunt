import { useCallback, useEffect, useRef, useState } from 'react';
import { XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ANALYTICS,
  applyConsentState,
  buildStoredConsent,
  CONSENT_FOCUS_RETURN_KEY,
  gatedOnPage,
  offeredCategories,
  preferencesFrom,
  readConsentCookie,
  recordDecision,
  reloadAfterWithdrawal,
  writeConsentCookie,
  type DecisionMethod,
  type EmbeddedConsent,
} from '@/lib/aaarrr/consent-banner';

export interface ConsentManagerProps {
  consent: EmbeddedConsent;
}

function CheckMark() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="12"
      viewBox="0 0 16 16"
      className="size-3 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M3 8.5 6.5 12 13 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

function focusProgrammatically(target: HTMLElement | null): void {
  if (!target) return;
  target.dataset.programmaticFocus = 'true';
  const clear = () => {
    delete target.dataset.programmaticFocus;
    target.removeEventListener('blur', clear);
    target.removeEventListener('pointerdown', clear);
  };
  target.addEventListener('blur', clear, { once: true });
  target.addEventListener('pointerdown', clear, { once: true });
  target.focus();
}

function focusFooterPreferences(): void {
  const target = document.querySelector<HTMLElement>('footer [data-consent-preferences]');
  focusProgrammatically(target);
}

export function ConsentManager({ consent }: ConsentManagerProps) {
  const banner = consent.banner;
  const [decided, setDecided] = useState(false);
  const [storedCategories, setStoredCategories] = useState<string[]>(['necessary']);
  const [analyticsDraft, setAnalyticsDraft] = useState(false);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [doNotSellSaved, setDoNotSellSaved] = useState(false);
  const [gpc, setGpc] = useState(false);

  const bannerRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeReasonRef = useRef<'save' | 'dismiss'>('dismiss');
  const prevOpenRef = useRef(false);

  useEffect(() => {
    if (decided) {
      document.documentElement.style.removeProperty('--consent-banner-h');
      return;
    }
    const el = bannerRef.current;
    if (!el) return;

    const updateHeight = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--consent-banner-h', `${h}px`);
      }
    };

    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [decided]);

  const restoreFocusAfterClose = useCallback(() => {
    if (closeReasonRef.current === 'save') {
      focusFooterPreferences();
      return;
    }
    const opener = openerRef.current;
    if (opener && opener.isConnected && opener.getClientRects().length > 0) {
      opener.focus();
    } else {
      focusFooterPreferences();
    }
  }, []);

  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = open;
    if (wasOpen && !open) {
      restoreFocusAfterClose();
    }
  }, [open, restoreFocusAfterClose]);

  const openPreferences = useCallback(
    (opener: HTMLElement | null) => {
      const currentGpc = navigator.globalPrivacyControl === true;
      const latest = readConsentCookie(banner);
      const currentAnalytics = latest
        ? preferencesFrom(banner, latest.categories, currentGpc)[ANALYTICS] === true
        : false;
      openerRef.current = opener;
      setGpc(currentGpc);
      setStoredCategories(latest ? latest.categories : ['necessary']);
      setAnalyticsDraft(currentAnalytics);
      setDoNotSellSaved(false);
      closeReasonRef.current = 'dismiss';
      setOpen(true);
    },
    [banner],
  );

  useEffect(() => {
    window.__aaarrrConsentHydrated = true;
    const currentGpc = navigator.globalPrivacyControl === true;
    setGpc(currentGpc);

    const existing = readConsentCookie(banner);
    if (existing) {
      const prefs = preferencesFrom(banner, existing.categories, currentGpc);
      const analytics = prefs[ANALYTICS] === true;
      setDecided(true);
      setStoredCategories(existing.categories);
      setAnalyticsDraft(analytics);
      document.documentElement.dataset.consentDecided = 'true';
    } else {
      setDecided(false);
      setStoredCategories(['necessary']);
      setAnalyticsDraft(false);
      delete document.documentElement.dataset.consentDecided;
    }

    if (window.__aaarrrConsentPendingOpen !== undefined) {
      const pendingOpener = window.__aaarrrConsentPendingOpen ?? null;
      delete window.__aaarrrConsentPendingOpen;
      openPreferences(pendingOpener);
    }

    const onDocumentClick = (event: MouseEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-consent-preferences]')
          : null;
      if (!target) return;
      event.preventDefault();
      openPreferences(target);
    };

    document.addEventListener('click', onDocumentClick);
    return () => {
      document.removeEventListener('click', onDocumentClick);
    };
  }, [banner, openPreferences]);

  const persistChoice = async (input: {
    selectedCategories: string[];
    acceptType: 'all' | 'custom' | 'necessary';
    method: DecisionMethod;
    reloadOnWithdraw: boolean;
  }) => {
    const currentGpc = navigator.globalPrivacyControl === true;
    const existing = readConsentCookie(banner);
    const previousCategories = existing ? existing.categories : storedCategories;
    const stored = buildStoredConsent({
      banner,
      accepted: input.selectedCategories,
      gpc: currentGpc,
      existing,
    });

    writeConsentCookie(stored, banner, input.acceptType);
    const { analytics, wasUmamiRunning } = applyConsentState(
      consent,
      stored.categories,
      currentGpc,
    );

    const mustReload =
      input.reloadOnWithdraw &&
      !analytics &&
      (wasUmamiRunning || reloadAfterWithdrawal(previousCategories, stored.categories, gatedOnPage()));

    document.documentElement.dataset.consentDecided = 'true';
    setDecided(true);
    setStoredCategories(stored.categories);
    setAnalyticsDraft(analytics);

    if (mustReload) {
      setSaving(true);
      try {
        await Promise.race([
          recordDecision({
            config: consent,
            accepted: stored.categories,
            consentId: stored.consentId,
            gpc: currentGpc,
            method: input.method,
          }),
          new Promise<void>((resolve) => setTimeout(resolve, 1500)),
        ]);
      } finally {
        try {
          sessionStorage.setItem(CONSENT_FOCUS_RETURN_KEY, '1');
        } catch {
          // Storage unavailable
        }
        window.location.reload();
      }
      return;
    }

    void recordDecision({
      config: consent,
      accepted: stored.categories,
      consentId: stored.consentId,
      gpc: currentGpc,
      method: input.method,
    });
  };

  const handleStateAChoice = async (acceptAnalytics: boolean) => {
    const categories = acceptAnalytics ? ['necessary', ANALYTICS] : ['necessary'];
    await persistChoice({
      selectedCategories: categories,
      acceptType: acceptAnalytics ? 'all' : 'necessary',
      method: acceptAnalytics ? 'banner_accept_all' : 'banner_reject_all',
      reloadOnWithdraw: false,
    });
    focusFooterPreferences();
  };

  const handleSavePreferences = async () => {
    if (saving) return;
    const nextCategories = analyticsDraft ? ['necessary', ANALYTICS] : ['necessary'];
    const existing = readConsentCookie(banner);
    const previousCategories = existing ? existing.categories : storedCategories;
    const wasUmamiRunning = Boolean(document.getElementById('aaarrr-umami'));
    const willWithdrawReload =
      !analyticsDraft &&
      (wasUmamiRunning || reloadAfterWithdrawal(previousCategories, nextCategories, gatedOnPage()));

    if (!willWithdrawReload) {
      closeReasonRef.current = 'save';
      setOpen(false);
    }

    await persistChoice({
      selectedCategories: nextCategories,
      acceptType: analyticsDraft ? 'custom' : 'necessary',
      method: 'banner_customize',
      reloadOnWithdraw: true,
    });
  };

  const handleDoNotSell = async () => {
    const currentGpc = navigator.globalPrivacyControl === true;
    const existing = readConsentCookie(banner);
    const currentCategories = existing ? existing.categories : storedCategories;
    const keep = offeredCategories(banner, currentGpc)
      .filter((c) => !c.saleOrShare && (c.required || currentCategories.includes(c.key)))
      .map((c) => c.key);

    const unchanged =
      Boolean(existing) &&
      [...keep].sort().join(',') === [...currentCategories].sort().join(',');

    if (unchanged && existing) {
      setDoNotSellSaved(true);
      void recordDecision({
        config: consent,
        accepted: existing.categories,
        consentId: existing.consentId,
        gpc: currentGpc,
        method: 'do_not_sell_link',
      });
      return;
    }

    setDoNotSellSaved(true);
    const keepsAnalytics = keep.includes(ANALYTICS);
    await persistChoice({
      selectedCategories: keep,
      acceptType: keepsAnalytics ? 'custom' : 'necessary',
      method: 'do_not_sell_link',
      reloadOnWithdraw: true,
    });
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !saving) {
      closeReasonRef.current = 'dismiss';
      setOpen(false);
    }
  };

  return (
    <>
      {!decided && (
        <section
          ref={bannerRef}
          data-consent-state-a
          aria-labelledby="consent-banner-heading"
          lang={banner.notice.language}
          className="fixed inset-x-0 bottom-0 z-40 border-t-[8px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)]"
        >
          <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-3 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8 lg:px-10">
            <div className="flex min-w-0 flex-col gap-1">
              <h2
                id="consent-banner-heading"
                className="font-display text-[20px] leading-[24px] font-black text-[var(--ink)] sm:sr-only"
              >
                Privacy &amp; consent
              </h2>
              <p className="m-0 max-w-[66ch] text-[14px] leading-[20px] text-[var(--ink)]">
                OSSHunt counts page views, link clicks and a two-headline test to see which records
                help. No ads, no cross-site tracking. Analytics and the headline test do not run
                until you choose.
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:flex sm:items-center sm:gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleStateAChoice(false)}
                className="min-h-11 px-4 text-[14px] leading-[20px] font-black sm:text-[14px]"
              >
                Necessary only
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleStateAChoice(true)}
                className="min-h-11 px-4 text-[14px] leading-[20px] font-black sm:text-[14px]"
              >
                Accept analytics
              </Button>
              <Button
                type="button"
                variant="quiet"
                data-consent-preferences
                onClick={(event) => {
                  event.stopPropagation();
                  openPreferences(event.currentTarget);
                }}
                className="min-h-11 px-4 text-[14px] leading-[20px] font-bold min-[360px]:col-span-2 sm:col-span-1"
              >
                Preferences
              </Button>
            </div>
          </div>
        </section>
      )}

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          showCloseButton={false}
          lang={banner.notice.language}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            focusProgrammatically(titleRef.current);
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocusAfterClose();
          }}
          className="max-h-[calc(100svh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-[740px]"
        >
          <DialogHeader className="flex-row items-center justify-between gap-4 border-b-[3px] border-[var(--ink)] px-4 py-2 sm:px-5 sm:py-2.5">
            <DialogTitle
              ref={titleRef}
              tabIndex={-1}
              className="focus-halo -mx-1 px-1 font-display text-[24px] leading-[28px] font-black text-[var(--ink)]"
            >
              Privacy &amp; consent
            </DialogTitle>
            <DialogClose asChild>
              <button
                type="button"
                aria-label={banner.texts.close || 'Close'}
                disabled={saving}
                className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-none border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] shadow-none outline-none hover:bg-[var(--band)] focus-visible:relative focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)] disabled:pointer-events-none disabled:opacity-60"
              >
                <XIcon className="size-4" aria-hidden="true" />
              </button>
            </DialogClose>
          </DialogHeader>

          <DialogDescription className="sr-only">
            Choose whether OSSHunt runs analytics and the headline test. Necessary storage stays on
            to remember your choice.
          </DialogDescription>

          {gpc && banner.texts.gpcHonored && (
            <p className="m-0 border-b border-[var(--ink)] bg-[var(--paper-2)] px-4 py-2.5 text-[12px] leading-[16px] text-[var(--ink-2)] sm:px-5">
              {banner.texts.gpcHonored}
            </p>
          )}

          <div className="flex items-center justify-between gap-4 border-b border-[var(--ink)] p-4 sm:px-5 sm:py-3.5">
            <div className="flex min-w-0 flex-col gap-0.5">
              <div className="text-[15px] leading-[20px] font-bold text-[var(--ink)]">
                Necessary
              </div>
              <div className="text-[13px] leading-[18px] text-[var(--ink-2)]">
                Remembers this choice. No identifiers.
              </div>
            </div>
            <div className="shrink-0 text-[13px] leading-[18px] font-bold whitespace-nowrap text-[var(--ink)]">
              Always on
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--ink)] p-4 sm:flex-nowrap sm:px-5 sm:py-3.5">
            <div className="flex min-w-0 flex-col gap-0.5">
              <div
                id="consent-analytics-label"
                className="text-[15px] leading-[20px] font-bold text-[var(--ink)]"
              >
                Analytics
              </div>
              <div className="text-[13px] leading-[18px] text-[var(--ink-2)]">
                Counts page views, link clicks and headline test. No ads, no cross-site tracking.
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-4">
              {!decided && (
                <span className="hidden text-[12px] leading-[16px] whitespace-nowrap text-[var(--ink-2)] sm:inline">
                  First visit
                </span>
              )}
              <div
                role="group"
                aria-labelledby="consent-analytics-label"
                className="inline-flex h-[44px] w-[120px] shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={!analyticsDraft}
                  disabled={saving}
                  onClick={() => setAnalyticsDraft(false)}
                  className={
                    !analyticsDraft
                      ? 'inline-flex h-[44px] w-[66px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-none border-[3px] border-[var(--ink)] bg-[var(--ink)] text-[14px] leading-[20px] font-black text-[var(--paper)] outline-none focus-visible:relative focus-visible:z-20 focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]'
                      : 'inline-flex h-[44px] w-[54px] shrink-0 cursor-pointer items-center justify-center rounded-none border-y-[3px] border-r-0 border-l-[3px] border-[var(--ink)] bg-[var(--paper)] text-[14px] leading-[20px] font-semibold text-[var(--ink)] outline-none hover:bg-[var(--band)] focus-visible:relative focus-visible:z-20 focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]'
                  }
                >
                  {!analyticsDraft && <CheckMark />}
                  <span>Off</span>
                </button>
                <button
                  type="button"
                  aria-pressed={analyticsDraft}
                  disabled={saving}
                  onClick={() => setAnalyticsDraft(true)}
                  className={
                    analyticsDraft
                      ? 'inline-flex h-[44px] w-[66px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-none border-[3px] border-[var(--ink)] bg-[var(--ink)] text-[14px] leading-[20px] font-black text-[var(--paper)] outline-none focus-visible:relative focus-visible:z-20 focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]'
                      : 'inline-flex h-[44px] w-[54px] shrink-0 cursor-pointer items-center justify-center rounded-none border-y-[3px] border-r-[3px] border-l-0 border-[var(--ink)] bg-[var(--paper)] text-[14px] leading-[20px] font-semibold text-[var(--ink)] outline-none hover:bg-[var(--band)] focus-visible:relative focus-visible:z-20 focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]'
                  }
                >
                  {analyticsDraft && <CheckMark />}
                  <span>On</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5">
            <div className="flex min-w-0 flex-col gap-1">
              <p className="m-0 text-[12px] leading-[16px] text-[var(--ink-2)]">
                Reopen any time from Privacy &amp; consent in the footer.
              </p>
              {banner.policy.doNotSellLink && banner.texts.doNotSellLink && (
                <div className="flex flex-col items-start gap-1">
                  <button
                    type="button"
                    data-consent-do-not-sell
                    disabled={saving}
                    onClick={() => void handleDoNotSell()}
                    className="focus-halo inline-flex min-h-11 cursor-pointer items-center border-0 bg-transparent p-0 text-left text-[12px] leading-[16px] font-semibold text-[var(--ink)] underline decoration-2 underline-offset-[0.2em] hover:bg-[var(--band)]"
                  >
                    {banner.texts.doNotSellLink}
                  </button>
                  {doNotSellSaved && banner.texts.doNotSellDone && (
                    <p
                      role="status"
                      data-consent-do-not-sell-done
                      className="m-0 text-[12px] leading-[16px] font-bold text-[var(--ink)]"
                    >
                      {banner.texts.doNotSellDone}
                    </p>
                  )}
                </div>
              )}
            </div>

            <Button
              type="button"
              variant="ink"
              disabled={saving}
              aria-busy={saving || undefined}
              onClick={() => void handleSavePreferences()}
              className="min-h-11 w-full shrink-0 px-4 text-[14px] leading-[20px] font-black sm:w-auto"
            >
              Save preferences
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default ConsentManager;
