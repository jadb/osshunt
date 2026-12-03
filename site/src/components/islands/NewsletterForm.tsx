import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { answerOf, capturedId, pageContext } from '@/lib/aaarrr/identity';
import {
  signupBody,
  signupKey,
  signupOutcome,
  signupRequest,
  siteConfigOf,
  utmFrom,
} from '@/lib/aaarrr/waitlist';

interface TurnstileWidget {
  render(
    el: HTMLElement,
    options: {
      sitekey: string;
      size?: 'normal' | 'compact';
      callback: (token: string) => void;
      'expired-callback'?: () => void;
      'error-callback'?: () => void;
    }
  ): string;
  reset(id?: string): void;
  remove?(id?: string): void;
}

export type NewsletterState =
  | 'default'
  | 'invalid-email'
  | 'invalid-permission'
  | 'submitting'
  | 'challenge'
  | 'turnstile-error'
  | 'error'
  | 'limited'
  | 'blocked'
  | 'joined'
  | 'existing'
  | 'pending';

export interface NewsletterFormProps {
  id: string;
  heading: string;
  lede: string;
  checked: string;
  mappings: number;
  lineup: string;
  topic: string;
  challengeSiteKey: string;
  policyVersion: string;
  source?: string;
  defaultOptIn?: boolean;
}

const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TURNSTILE_CUTOFF_PX = 318;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let turnstilePromise: Promise<TurnstileWidget> | undefined;

function loadTurnstile(): Promise<TurnstileWidget> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('turnstile unavailable'));
  }
  const w = window as unknown as { turnstile?: TurnstileWidget };
  if (w.turnstile) return Promise.resolve(w.turnstile);
  if (turnstilePromise) return turnstilePromise;

  turnstilePromise = new Promise<TurnstileWidget>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
    if (existing) existing.remove();

    const script = Object.assign(document.createElement('script'), {
      src: TURNSTILE_SRC,
      async: true,
      defer: true,
    });
    script.addEventListener('load', () => {
      if (w.turnstile) {
        resolve(w.turnstile);
      } else {
        turnstilePromise = undefined;
        reject(new Error('turnstile missing'));
      }
    });
    script.addEventListener('error', () => {
      turnstilePromise = undefined;
      script.remove();
      reject(new Error('turnstile failed to load'));
    });
    document.head.appendChild(script);
  });

  return turnstilePromise;
}

function validateEmail(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Enter an email address like name@company.com.';
  }
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) {
    return 'Add @ and a domain, like name@company.com.';
  }
  const domain = trimmed.slice(atIndex + 1);
  if (!domain.includes('.') || domain.endsWith('.')) {
    return 'That address is missing its ending. Try name@company.com.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Check the address format. Try name@company.com.';
  }
  return null;
}

function AlertIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn('size-4 shrink-0', className)}
    >
      <path d="M1.5 1.5h13v13h-13z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 4.5v4.5M8 10.8v1.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

function CheckSquareIcon() {
  return (
    <span
      className="flex size-6 shrink-0 items-center justify-center bg-[var(--ink)] text-[var(--paper)]"
      aria-hidden="true"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 16 16" className="size-3.5">
        <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
      </svg>
    </span>
  );
}

function NavArrowIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="12"
      height="12"
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="size-3 shrink-0"
    >
      <path d="M1.5 6h8M6 2.5 9.5 6 6 9.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function NewsletterForm({
  id,
  heading,
  lede,
  checked,
  mappings,
  lineup,
  topic,
  challengeSiteKey,
  policyVersion,
  source,
  defaultOptIn = false,
}: NewsletterFormProps) {
  const [email, setEmail] = React.useState('');
  const [optedIn, setOptedIn] = React.useState(defaultOptIn);
  const [website, setWebsite] = React.useState('');
  const [state, setState] = React.useState<NewsletterState>('default');
  const [fieldMessage, setFieldMessage] = React.useState('');
  const [confirmedEmail, setConfirmedEmail] = React.useState('');
  const [challengeActive, setChallengeActive] = React.useState(false);
  const [turnstileSize, setTurnstileSize] = React.useState<'normal' | 'compact'>('normal');
  const [focusRequest, setFocusRequest] = React.useState<{
    target: 'email' | 'checkbox' | 'alert' | 'challenge' | 'status';
    nonce: number;
  } | null>(null);

  const formRef = React.useRef<HTMLFormElement>(null);
  const formBodyRef = React.useRef<HTMLDivElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const checkboxRef = React.useRef<HTMLButtonElement>(null);
  const alertRef = React.useRef<HTMLDivElement>(null);
  const statusRef = React.useRef<HTMLDivElement>(null);
  const challengeWrapRef = React.useRef<HTMLDivElement>(null);

  const renderedAtRef = React.useRef<number>(Date.now());
  const tokenRef = React.useRef<string | undefined>(undefined);
  const widgetRef = React.useRef<string | undefined>(undefined);
  const keyRef = React.useRef<string | null>(null);
  const challengeStartedRef = React.useRef(false);
  const activeTurnstileSizeRef = React.useRef<'normal' | 'compact' | null>(null);

  const requestFocus = React.useCallback(
    (target: 'email' | 'checkbox' | 'alert' | 'challenge' | 'status') => {
      setFocusRequest((prev) => ({ target, nonce: (prev?.nonce ?? 0) + 1 }));
    },
    []
  );

  React.useEffect(() => {
    if (!focusRequest) return;
    const focusWithMarker = (el: HTMLElement | null) => {
      if (!el) return;
      el.dataset.programmaticFocus = 'true';
      const clear = () => {
        delete el.dataset.programmaticFocus;
        el.removeEventListener('blur', clear);
        el.removeEventListener('pointerdown', clear);
      };
      el.addEventListener('blur', clear, { once: true });
      el.addEventListener('pointerdown', clear, { once: true });
      el.focus();
    };
    const { target } = focusRequest;
    if (target === 'email') {
      emailRef.current?.focus();
    } else if (target === 'checkbox') {
      focusWithMarker(checkboxRef.current);
    } else if (target === 'alert') {
      focusWithMarker(alertRef.current);
    } else if (target === 'status') {
      focusWithMarker(statusRef.current);
    } else if (target === 'challenge') {
      const wrap = challengeWrapRef.current;
      if (wrap) {
        const inner = wrap.querySelector<HTMLElement>('iframe, input, button, [tabindex]');
        (inner ?? wrap).focus();
      }
    }
  }, [focusRequest]);

  const measureTurnstileSize = React.useCallback((): 'normal' | 'compact' => {
    const el = formBodyRef.current;
    if (!el) return 'normal';
    const width = el.getBoundingClientRect().width || el.clientWidth;
    if (width <= 0) return 'normal';
    return width < TURNSTILE_CUTOFF_PX ? 'compact' : 'normal';
  }, []);

  const renderChallengeWidget = React.useCallback(
    (size: 'normal' | 'compact', focusAfterRender = false) => {
      if (!challengeSiteKey) return;
      const box = challengeWrapRef.current;
      if (!box) return;

      loadTurnstile()
        .then((turnstile) => {
          const targetBox = challengeWrapRef.current;
          if (!targetBox) return;

          if (widgetRef.current) {
            try {
              if (turnstile.remove) {
                turnstile.remove(widgetRef.current);
              } else {
                targetBox.innerHTML = '';
              }
            } catch {
              targetBox.innerHTML = '';
            }
            widgetRef.current = undefined;
          } else {
            targetBox.innerHTML = '';
          }

          activeTurnstileSizeRef.current = size;
          widgetRef.current = turnstile.render(targetBox, {
            sitekey: challengeSiteKey,
            size,
            callback: (value: string) => {
              tokenRef.current = value;
              setState((prev) => (prev === 'challenge' || prev === 'turnstile-error' ? 'default' : prev));
            },
            'expired-callback': () => {
              tokenRef.current = undefined;
              setState('turnstile-error');
              requestFocus('alert');
            },
            'error-callback': () => {
              tokenRef.current = undefined;
              setState('turnstile-error');
              requestFocus('alert');
            },
          });

          if (focusAfterRender) {
            requestFocus('challenge');
          }
        })
        .catch((err) => {
          console.error('newsletter: challenge unavailable', err);
          tokenRef.current = undefined;
          setState('turnstile-error');
          requestFocus('alert');
        });
    },
    [challengeSiteKey, requestFocus]
  );

  React.useEffect(() => {
    const el = formBodyRef.current;
    if (!el) return;

    const updateSize = () => {
      const nextSize = measureTurnstileSize();
      setTurnstileSize((prev) => (prev === nextSize ? prev : nextSize));
    };

    updateSize();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measureTurnstileSize]);

  const startChallenge = React.useCallback(
    (forceReload = false) => {
      if (!challengeSiteKey) return;
      if (!forceReload && challengeStartedRef.current) return;
      challengeStartedRef.current = true;
      const measured = measureTurnstileSize();
      setTurnstileSize(measured);
      setChallengeActive(true);
      if (forceReload) {
        tokenRef.current = undefined;
      }
    },
    [challengeSiteKey, measureTurnstileSize]
  );

  React.useEffect(() => {
    const input = emailRef.current;
    if (input && input.value) {
      setEmail(input.value);
    }
    if (formRef.current && formRef.current.contains(document.activeElement)) {
      startChallenge(false);
    }
  }, [startChallenge]);

  React.useEffect(() => {
    if (!challengeActive || !challengeSiteKey) return;
    if (state === 'joined' || state === 'existing' || state === 'pending') return;
    if (activeTurnstileSizeRef.current === turnstileSize && widgetRef.current) return;
    if (activeTurnstileSizeRef.current !== null && activeTurnstileSizeRef.current !== turnstileSize) {
      tokenRef.current = undefined;
    }
    renderChallengeWidget(turnstileSize, false);
  }, [challengeActive, challengeSiteKey, renderChallengeWidget, state, turnstileSize]);

  const handleReloadCheck = () => {
    tokenRef.current = undefined;
    setState('default');
    setFieldMessage('');
    challengeStartedRef.current = true;
    const measured = measureTurnstileSize();
    setTurnstileSize(measured);
    setChallengeActive(true);

    const w = window as unknown as { turnstile?: TurnstileWidget };
    if (w.turnstile && widgetRef.current && activeTurnstileSizeRef.current === measured) {
      try {
        w.turnstile.reset(widgetRef.current);
        requestFocus('challenge');
        return;
      } catch {
        // Fall through to full re-render on reset failure.
      }
    }
    activeTurnstileSizeRef.current = null;
    renderChallengeWidget(measured, true);
  };

  const handleResetToDefault = () => {
    setState('default');
    setFieldMessage('');
    setConfirmedEmail('');
    setEmail('');
    if (emailRef.current) emailRef.current.value = '';
    setOptedIn(false);
    setWebsite('');
    tokenRef.current = undefined;
    widgetRef.current = undefined;
    activeTurnstileSizeRef.current = null;
    challengeStartedRef.current = false;
    setChallengeActive(false);
    renderedAtRef.current = Date.now();
    requestFocus('email');
  };

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === 'submitting') return;

    const currentEmail = emailRef.current?.value ?? email;
    const emailError = validateEmail(currentEmail);
    if (emailError) {
      setFieldMessage(emailError);
      setState('invalid-email');
      requestFocus('email');
      return;
    }

    if (!optedIn) {
      setFieldMessage('');
      setState('invalid-permission');
      requestFocus('checkbox');
      return;
    }

    const cfg = siteConfigOf(document.querySelector('script[src$="aaarrr.js"]'));
    if (!cfg) {
      setState('blocked');
      requestFocus('alert');
      return;
    }

    startChallenge(false);
    if (challengeSiteKey && !tokenRef.current) {
      setState((prev) => (prev === 'turnstile-error' ? 'turnstile-error' : 'challenge'));
      requestFocus('alert');
      return;
    }

    setState('submitting');
    setFieldMessage('');
    keyRef.current ??= signupKey();

    const submittedValue = currentEmail.trim();
    const body = signupBody({
      email: submittedValue,
      lineup,
      formId: id,
      topics: { [topic]: optedIn },
      locale: 'en',
      renderedAt: renderedAtRef.current,
      website,
      utm: utmFrom(window.location.search),
      challengeToken: tokenRef.current,
    });
    body.consent = { ...(body.consent as object), policyVersion };

    let outcome = signupOutcome(0, undefined);
    let answer: unknown;
    try {
      const { url, init } = signupRequest(cfg.apiUrl, cfg.projectKey, body, keyRef.current);
      const res = await fetch(url, init);
      answer = await answerOf(res);
      outcome = signupOutcome(res.status, answer);
    } catch (err) {
      console.error('newsletter: signup failed', err);
      outcome = { kind: 'error' };
    }

    if (outcome.kind === 'joined' || outcome.kind === 'existing' || outcome.kind === 'pending') {
      if (outcome.kind !== 'pending') keyRef.current = null;
      const props = {
        form_type: 'newsletter',
        form_id: id,
        lineup,
        outcome: outcome.kind,
        ...(source ? { source } : {}),
        ...pageContext(),
      };
      try {
        const sdk = (
          window as unknown as {
            aaarrr?: {
              track(name: string, props: object): void;
              identify(id: string, traits: object): Promise<void> | void;
            };
          }
        ).aaarrr;
        sdk?.track('newsletter_subscribed', props);
        const captured = capturedId(answer);
        if (captured && sdk) await sdk.identify(captured, { source: 'newsletter' });
      } catch (err) {
        console.error('newsletter: analytics error', err);
      }

      setConfirmedEmail(submittedValue);
      formRef.current?.reset();
      setEmail('');
      setOptedIn(false);
      setWebsite('');
      tokenRef.current = undefined;
      widgetRef.current = undefined;
      activeTurnstileSizeRef.current = null;
      challengeStartedRef.current = false;
      setChallengeActive(false);
      setState(outcome.kind);
      requestFocus('status');
      return;
    }

    if (outcome.kind === 'challenge' || outcome.kind === 'invalid') {
      (window as unknown as { turnstile?: TurnstileWidget }).turnstile?.reset(widgetRef.current);
      tokenRef.current = undefined;
    }

    const fields = (
      (answer as { error?: { details?: Array<{ field?: string }> } } | undefined)?.error?.details ?? []
    ).map((d) => d.field);
    const kind = outcome.kind === 'invalid' && fields.length > 0 && !fields.includes('email') ? 'error' : outcome.kind;

    if (kind === 'error' && outcome.kind === 'invalid') {
      console.error('newsletter: signup refused', fields);
    }

    if (kind === 'invalid') {
      setFieldMessage('Check the address and try again. Example: name@company.com.');
      setState('invalid-email');
      requestFocus('email');
      return;
    }

    if (kind === 'challenge') {
      setState('challenge');
      requestFocus('alert');
      return;
    }

    if (kind === 'limited') {
      setState('limited');
      requestFocus('alert');
      return;
    }

    if (kind === 'blocked') {
      setState('blocked');
      requestFocus('alert');
      return;
    }

    setState('error');
    requestFocus('alert');
  };

  const isSuccess = state === 'joined' || state === 'existing' || state === 'pending';
  const isSubmitting = state === 'submitting';
  const showTopAlert = state === 'error' || state === 'limited' || state === 'blocked';
  const showTurnstileAlert = state === 'challenge' || state === 'turnstile-error';
  const showReloadCheck = state === 'turnstile-error';
  const emailInvalid = state === 'invalid-email';
  const permissionInvalid = state === 'invalid-permission';

  const headingId = `${id}-h`;
  const emailInputId = `${id}-email`;
  const emailErrorId = `${id}-email-error`;
  const topicId = `${id}-topic`;
  const topicErrorId = `${id}-topic-error`;
  const alertId = `${id}-alert`;

  return (
    <div
      data-newsletter-state={state}
      data-turnstile-size={turnstileSize}
      className="border-[3px] border-t-[8px] border-[var(--ink)] bg-[var(--paper)] p-[13px] min-[360px]:p-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:items-start lg:gap-16 lg:p-8"
    >
      <div className="flex flex-col gap-2 lg:gap-3 lg:pt-4">
        <h2
          id={headingId}
          className="font-display text-[20px] leading-[24px] font-black text-[var(--ink)] [text-wrap:balance] lg:text-[32px] lg:leading-[34px]"
        >
          {heading}
        </h2>
        <p className="m-0 text-[13px] leading-[20px] text-[var(--ink-2)] lg:text-[15px] lg:leading-[22px]">
          {lede}
        </p>
        <div className="hidden lg:block">
          <div className="my-1 h-px w-full bg-[var(--ink)]" aria-hidden="true" />
          <div className="flex flex-wrap items-center gap-1.5 pt-2 text-[12px] leading-[16px]">
            <span className="font-bold text-[var(--ink)]">Directory checked {checked}</span>
            <span className="text-[var(--ink-2)]">· {mappings} verified mappings listed</span>
          </div>
        </div>
      </div>

      <div ref={formBodyRef} className="mt-3 min-w-0 lg:mt-0">
        {state === 'joined' ? (
          <div
            ref={statusRef}
            role="status"
            tabIndex={-1}
            className="focus-halo flex flex-col items-start gap-2"
          >
            <div className="flex items-center gap-2.5">
              <CheckSquareIcon />
              <p className="m-0 font-display text-[22px] leading-[26px] font-black text-[var(--ink)]">
                Check your inbox
              </p>
            </div>
            <p className="m-0 text-[14px] leading-[20px] text-[var(--ink)]">
              We sent a confirmation link to <span className="font-semibold">{confirmedEmail}</span>. Nothing else is sent until you open it.
            </p>
            <button
              type="button"
              onClick={handleResetToDefault}
              className="focus-halo inline-flex min-h-11 cursor-pointer items-center border-0 bg-transparent p-0 text-[13px] leading-[18px] font-bold text-[var(--ink)] underline decoration-1 underline-offset-[0.25em] hover:bg-[var(--band)]"
            >
              Use a different address
            </button>
          </div>
        ) : state === 'existing' ? (
          <div
            ref={statusRef}
            role="status"
            tabIndex={-1}
            className="focus-halo flex items-center gap-2.5 border-[3px] border-[var(--ink)] bg-[var(--paper)] px-3 py-2.5"
          >
            <CheckSquareIcon />
            <p className="m-0 text-[15px] leading-[20px] font-black text-[var(--ink)]">
              You are already subscribed.
            </p>
          </div>
        ) : state === 'pending' ? (
          <div
            ref={statusRef}
            role="status"
            tabIndex={-1}
            className="focus-halo flex items-start gap-2.5 border-[3px] border-[var(--ink)] bg-[var(--paper)] px-3 py-2.5"
          >
            <CheckSquareIcon />
            <p className="m-0 text-[14px] leading-[20px] font-bold text-[var(--ink)]">
              Your spot is saved. The confirmation email follows shortly.
            </p>
          </div>
        ) : (
          <form
            ref={formRef}
            noValidate
            data-newsletter-form
            onFocusCapture={() => startChallenge(false)}
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-x-2 lg:gap-x-3"
          >
            <Label htmlFor={emailInputId} className="col-span-full">
              Email address
            </Label>

            <div className="mt-1.5 sm:col-start-1 sm:row-start-2 sm:mt-2">
              <Input
                ref={emailRef}
                id={emailInputId}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="name@company.com"
                defaultValue=""
                aria-invalid={emailInvalid ? 'true' : undefined}
                aria-describedby={emailInvalid ? emailErrorId : undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailInvalid) {
                    setState('default');
                    setFieldMessage('');
                  }
                }}
                className="h-12 px-3 text-[15px] leading-[20px] sm:h-14 sm:px-4 sm:text-[16px] sm:leading-[24px]"
              />
            </div>

            {emailInvalid && (
              <div
                id={emailErrorId}
                role="status"
                className="col-span-full mt-2 flex items-start gap-2 text-[var(--error)]"
              >
                <span className="flex h-5 shrink-0 items-center">
                  <AlertIcon />
                </span>
                <p className="m-0 text-[13px] leading-[20px] font-bold">{fieldMessage}</p>
              </div>
            )}

            {showTopAlert && (
              <div
                ref={alertRef}
                id={alertId}
                role="alert"
                tabIndex={-1}
                className="col-span-full mt-2 flex items-start gap-2 border-[2px] border-[var(--error)] bg-[var(--paper)] px-2.5 py-2 text-[var(--error)] focus:outline-none focus-visible:relative focus-visible:z-20 focus-visible:border-[3px] focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)] data-[programmatic-focus=true]:relative data-[programmatic-focus=true]:z-20 data-[programmatic-focus=true]:border-[3px] data-[programmatic-focus=true]:outline-none data-[programmatic-focus=true]:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]"
              >
                <span className="flex h-5 shrink-0 items-center">
                  <AlertIcon />
                </span>
                <p className="m-0 text-[13px] leading-[20px] font-bold min-[360px]:text-[13px] max-[359px]:text-[14px]">
                  {state === 'limited' ? (
                    'Too many attempts. Please wait a minute and try again.'
                  ) : state === 'blocked' ? (
                    <>
                      Signups are not available right now. Email{' '}
                      <a
                        href="mailto:hello@osshunt.com"
                        className="text-[var(--error)] underline decoration-1 underline-offset-2 hover:bg-[var(--band)] hover:text-[var(--ink)]"
                      >
                        hello@osshunt.com
                      </a>{' '}
                      for help.
                    </>
                  ) : (
                    <>
                      Could not save right now. Your address is kept — try again or email{' '}
                      <a
                        href="mailto:hello@osshunt.com"
                        className="text-[var(--error)] underline decoration-1 underline-offset-2 hover:bg-[var(--band)] hover:text-[var(--ink)]"
                      >
                        hello@osshunt.com
                      </a>
                      .
                    </>
                  )}
                </p>
              </div>
            )}

            <div className="col-span-full mt-2.5 sm:mt-3.5">
              <div className="flex items-start gap-2.5 sm:items-center">
                <Checkbox
                  ref={checkboxRef}
                  id={topicId}
                  name="topic"
                  checked={optedIn}
                  aria-invalid={permissionInvalid ? 'true' : undefined}
                  aria-describedby={permissionInvalid ? topicErrorId : undefined}
                  onCheckedChange={(checkedState) => {
                    const next = checkedState === true;
                    setOptedIn(next);
                    if (next && permissionInvalid) {
                      setState('default');
                    }
                  }}
                  className="mt-0 focus-visible:relative focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)] data-[programmatic-focus=true]:relative data-[programmatic-focus=true]:z-20 data-[programmatic-focus=true]:outline-none data-[programmatic-focus=true]:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]"
                />
                <label
                  htmlFor={topicId}
                  className="min-w-0 flex-1 cursor-pointer text-[13px] leading-[20px] text-[var(--ink)] select-none sm:text-[14px]"
                >
                  Send me the weekly OSSHunt newsletter. Unsubscribe in one click.
                </label>
              </div>
              {permissionInvalid && (
                <div
                  id={topicErrorId}
                  role="status"
                  className="mt-1.5 flex items-start gap-2 pl-[30px] text-[var(--error)]"
                >
                  <span className="flex h-5 shrink-0 items-center">
                    <AlertIcon />
                  </span>
                  <p className="m-0 text-[13px] leading-[20px] font-bold">
                    Confirm email permission to receive the weekly newsletter.
                  </p>
                </div>
              )}
            </div>

            <div className="sr" aria-hidden="true">
              <label>
                Website{' '}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
            </div>

            {challengeActive && (
              <div className="col-span-full mt-2.5 flex flex-col items-start gap-2">
                <div
                  ref={challengeWrapRef}
                  data-challenge-box
                  data-turnstile-size={turnstileSize}
                  tabIndex={-1}
                  className={cn(
                    'max-w-full bg-[var(--wash-grey)] focus:relative focus:z-20 focus:outline-none focus:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]',
                    turnstileSize === 'compact'
                      ? 'min-h-[140px] w-[150px]'
                      : 'min-h-[65px] w-[300px]',
                    state === 'turnstile-error' && 'border border-dashed border-[var(--ink-2)]'
                  )}
                />

                {showTurnstileAlert &&
                  (state === 'turnstile-error' ? (
                    <div
                      ref={alertRef}
                      id={alertId}
                      role="alert"
                      tabIndex={-1}
                      className="flex w-full items-start gap-2 border-[3px] border-[var(--error)] bg-[var(--paper)] p-2 text-[var(--error)] focus:outline-none focus-visible:relative focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)] data-[programmatic-focus=true]:relative data-[programmatic-focus=true]:z-20 data-[programmatic-focus=true]:outline-none data-[programmatic-focus=true]:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]"
                    >
                      <span className="flex h-[18px] shrink-0 items-center">
                        <AlertIcon />
                      </span>
                      <p className="m-0 text-[13px] leading-[18px] font-bold">
                        Check expired or unavailable. Reload check or try again. Email{' '}
                        <a
                          href="mailto:hello@osshunt.com"
                          className="text-[var(--error)] underline decoration-1 underline-offset-2 hover:bg-[var(--band)] hover:text-[var(--ink)]"
                        >
                          hello@osshunt.com
                        </a>{' '}
                        for help.
                      </p>
                    </div>
                  ) : (
                    <div
                      ref={alertRef}
                      id={alertId}
                      role="alert"
                      tabIndex={-1}
                      className="focus-halo flex items-start gap-2 text-[var(--error)]"
                    >
                      <span className="flex h-5 shrink-0 items-center">
                        <AlertIcon />
                      </span>
                      <p className="m-0 text-[13px] leading-[20px] font-bold">
                        Please complete the check, then try again.
                      </p>
                    </div>
                  ))}
              </div>
            )}

            <div
              className={cn(
                'mt-2.5 sm:col-start-2 sm:row-start-2 sm:mt-2 sm:self-start',
                showReloadCheck ? 'grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2 lg:gap-3' : 'flex'
              )}
            >
              {showReloadCheck && (
                <Button
                  type="button"
                  variant="quiet"
                  disabled={isSubmitting}
                  onClick={handleReloadCheck}
                  className="h-11 w-full px-2 text-[13px] leading-[18px] font-bold sm:w-auto sm:px-3"
                >
                  Reload check
                </Button>
              )}
              <Button
                type="submit"
                variant="default"
                disabled={isSubmitting}
                aria-busy={isSubmitting ? 'true' : undefined}
                className="h-11 w-full text-[15px] leading-[20px] font-black sm:h-14 sm:w-[136px] sm:text-[16px] sm:leading-[24px] lg:w-[150px]"
              >
                Subscribe
              </Button>
            </div>

            <div className="col-span-full mt-2 flex flex-wrap items-center gap-x-[5px] gap-y-0.5 text-[12px] leading-[16px] sm:mt-1.5">
              <span className="text-[var(--ink-2)]">
                We email only to confirm and to send the newsletter.
              </span>
              <a
                href="/privacy/"
                className="focus-halo inline-flex min-h-6 items-center gap-1 font-semibold text-[var(--ink)] no-underline hover:bg-[var(--band)]"
              >
                <span className="border-b border-[var(--ink)] leading-[15px]">Privacy policy</span>
                <NavArrowIcon />
              </a>
            </div>
          </form>
        )}

        <div className={cn('lg:hidden', isSuccess ? 'mt-3' : 'mt-2.5')}>
          <div className="h-px w-full bg-[var(--ink)]" aria-hidden="true" />
          <div className="flex flex-col gap-0.5 pt-2.5 text-[12px] leading-[16px] sm:flex-row sm:items-center sm:gap-1.5">
            <span className="font-bold text-[var(--ink)]">Directory checked {checked}</span>
            <span className="text-[var(--ink-2)]">
              <span className="hidden sm:inline" aria-hidden="true">
                ·{' '}
              </span>
              {mappings} verified mappings listed
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
