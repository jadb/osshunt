import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type BadgeTabKey = 'markdown' | 'html' | 'rst' | 'shields';
export type ShieldsStyle = 'flat-square' | 'flat' | 'plastic' | 'for-the-badge';

const SHIELDS_STYLES: readonly ShieldsStyle[] = [
  'flat-square',
  'flat',
  'plastic',
  'for-the-badge',
];

export interface BadgeEmbedTabsProps {
  id: string;
  name: string;
  markdown: string;
  html: string;
  rst: string;
  endpointUrl: string;
  profileUrl: string;
}

type CopyState = 'idle' | 'copied' | 'failed';

const MOBILE_COPY_LABELS: Record<BadgeTabKey, string> = {
  markdown: 'Copy Markdown',
  html: 'Copy HTML',
  rst: 'Copy reST',
  shields: 'Copy Shields.io URL',
};

const TAB_NAMES: Record<BadgeTabKey, string> = {
  markdown: 'Markdown',
  html: 'HTML',
  rst: 'reStructuredText',
  shields: 'Shields.io',
};

export default function BadgeEmbedTabs({
  id,
  markdown,
  html,
  rst,
  endpointUrl,
  profileUrl,
}: BadgeEmbedTabsProps) {
  const [tab, setTab] = React.useState<BadgeTabKey>('markdown');
  const [shieldsStyle, setShieldsStyle] = React.useState<ShieldsStyle>('flat-square');
  const [copyState, setCopyState] = React.useState<CopyState>('idle');
  const codeRef = React.useRef<HTMLElement | null>(null);
  const timerRef = React.useRef<number | null>(null);

  const shieldsUrl = `https://img.shields.io/endpoint?url=${encodeURIComponent(endpointUrl)}&style=${shieldsStyle}`;

  const activePayload = React.useMemo(() => {
    switch (tab) {
      case 'markdown':
        return markdown;
      case 'html':
        return html;
      case 'rst':
        return rst;
      case 'shields':
        return shieldsUrl;
    }
  }, [tab, markdown, html, rst, shieldsUrl]);

  const clearTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimer, [clearTimer]);

  const selectPayload = React.useCallback(() => {
    const el = codeRef.current;
    if (!el) return;
    const sel = window.getSelection();
    if (!sel) return;
    try {
      sel.selectAllChildren(el);
    } catch {
      const range = document.createRange();
      range.selectNodeContents(el);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }, []);

  const handleTabChange = (next: string) => {
    clearTimer();
    setCopyState('idle');
    setTab(next as BadgeTabKey);
  };

  const handleShieldsStyleChange = (style: ShieldsStyle) => {
    clearTimer();
    setCopyState('idle');
    setShieldsStyle(style);
  };

  const handleCopy = async () => {
    clearTimer();
    try {
      if (
        typeof navigator === 'undefined' ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== 'function'
      ) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(activePayload);
      setCopyState('copied');
      timerRef.current = window.setTimeout(() => {
        setCopyState('idle');
        timerRef.current = null;
      }, 2000);
    } catch {
      setCopyState('failed');
      selectPayload();
    }
  };

  const failureLabel =
    tab === 'shields' ? 'Copy failed. Select URL' : 'Copy failed. Select snippet';

  const statusAnnouncement =
    copyState === 'copied'
      ? `Copied ${TAB_NAMES[tab]} to clipboard`
      : copyState === 'failed'
        ? failureLabel
        : '';

  const buttonVariant =
    copyState === 'copied'
      ? 'ink'
      : copyState === 'failed'
        ? 'destructive'
        : 'outline';

  const renderPanel = (key: BadgeTabKey, payload: string) => (
    <TabsContent
      key={key}
      value={key}
      className="min-w-0 flex-none border-x-[3px] border-b-[3px] border-[var(--ink)] bg-[var(--paper-2)] sm:col-start-1 sm:row-start-2 sm:border-0"
    >
      <div className="flex min-w-0 flex-col">
        <pre
          className={cn(
            'm-0 max-w-full overflow-x-auto px-3 py-4 font-[var(--mono)] text-[13px] leading-[22px] text-[var(--ink)] tabular-nums sm:px-5 sm:py-5',
            key === 'shields' ? 'whitespace-pre' : 'whitespace-pre-wrap break-all'
          )}
        >
          <code ref={tab === key ? codeRef : undefined}>{payload}</code>
        </pre>

        {key === 'shields' && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--ink)] bg-[var(--paper)] px-3 py-2 sm:px-5">
            <span className="text-[12px] leading-[16px] font-bold text-[var(--ink-2)]">
              Style:
            </span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Shields.io badge style">
              {SHIELDS_STYLES.map((opt) => (
                <Button
                  key={opt}
                  type="button"
                  size="sm"
                  variant={shieldsStyle === opt ? 'ink' : 'quiet'}
                  aria-pressed={shieldsStyle === opt}
                  onClick={() => handleShieldsStyleChange(opt)}
                  className="min-h-11 px-2.5 py-1 text-[12px] leading-[16px]"
                >
                  {opt}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </TabsContent>
  );

  return (
    <Tabs
      value={tab}
      onValueChange={handleTabChange}
      className="min-w-0 grid grid-cols-1 gap-0 sm:grid-cols-[minmax(0,1fr)_264px] sm:border-[3px] sm:border-[var(--ink)] sm:bg-[var(--paper)]"
    >
      <TabsList className="grid h-auto w-full grid-cols-2 divide-x-0 border-[3px] border-[var(--ink)] bg-[var(--paper)] min-[380px]:flex sm:col-span-2 sm:justify-start sm:border-0 sm:border-b-[3px]">
        <TabsTrigger
          value="markdown"
          className="border-r border-b border-[var(--ink)] px-2 text-[13px] leading-[16px] min-[380px]:flex-1 min-[380px]:border-b-0 sm:flex-none sm:px-5 sm:text-[14px] sm:leading-[20px]"
        >
          Markdown
        </TabsTrigger>
        <TabsTrigger
          value="html"
          className="border-b border-[var(--ink)] px-2 text-[13px] leading-[16px] min-[380px]:flex-1 min-[380px]:border-r min-[380px]:border-b-0 sm:flex-none sm:px-5 sm:text-[14px] sm:leading-[20px]"
        >
          HTML
        </TabsTrigger>
        <TabsTrigger
          value="rst"
          className="border-r border-[var(--ink)] px-2 text-[13px] leading-[16px] min-[380px]:flex-1 sm:flex-none sm:px-5 sm:text-[14px] sm:leading-[20px]"
        >
          <span className="sm:hidden">reST</span>
          <span className="hidden sm:inline">reStructuredText</span>
        </TabsTrigger>
        <TabsTrigger
          value="shields"
          className="px-2 text-[13px] leading-[16px] min-[380px]:flex-1 sm:flex-none sm:border-r sm:border-[var(--ink)] sm:px-5 sm:text-[14px] sm:leading-[20px]"
        >
          Shields.io
        </TabsTrigger>
      </TabsList>

      {renderPanel('markdown', markdown)}
      {renderPanel('html', html)}
      {renderPanel('rst', rst)}
      {renderPanel('shields', shieldsUrl)}

      <div className="mt-3 sm:mt-0 sm:col-start-2 sm:row-start-2 sm:flex sm:items-start sm:justify-center sm:border-l sm:border-[var(--ink)] sm:bg-[var(--paper)] sm:p-4">
        <Button
          type="button"
          variant={buttonVariant}
          onClick={handleCopy}
          aria-invalid={copyState === 'failed' ? 'true' : undefined}
          className={cn(
            'h-11 min-h-11 w-full px-3 text-[14px] leading-[20px] font-bold sm:w-[232px]',
            copyState === 'copied' && 'hover:bg-[var(--ink)] hover:text-[var(--paper)]',
            copyState === 'failed' && 'hover:bg-[var(--paper)] hover:text-[var(--error)]'
          )}
        >
          {copyState === 'copied' ? (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="size-4 shrink-0"
              >
                <path
                  d="M3 8.5 6.5 12 13 4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="square"
                />
              </svg>
              <span>Copied</span>
            </>
          ) : copyState === 'failed' ? (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="size-4 shrink-0"
              >
                <path
                  d="M1.5 1.5h13v13h-13z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M8 4.5v4.5M8 10.8v1.2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
              <span>{failureLabel}</span>
            </>
          ) : (
            <>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="size-4 shrink-0"
              >
                <path
                  d="M5.5 5.5h8v8h-8z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M2.5 10.5v-8h8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              <span className="hidden sm:inline">Copy</span>
              <span className="sm:hidden">{MOBILE_COPY_LABELS[tab]}</span>
            </>
          )}
        </Button>
        <span className="sr-only" role="status" aria-live="polite">
          {statusAnnouncement}
        </span>
      </div>

      <p className="mt-3 text-[12px] leading-[16px] text-[var(--ink-2)] sm:col-span-2 sm:mt-0 sm:border-t sm:border-[var(--ink)] sm:bg-[var(--paper)] sm:px-5 sm:py-2.5">
        Markdown, HTML and reST link to{' '}
        <span className="font-[var(--mono)]">/alternatives/{id}/</span>. Shields.io copies the
        image-only endpoint URL (<span className="font-[var(--mono)]">&amp;style={shieldsStyle}</span>
        ); wrap it in a link to{' '}
        <span className="font-[var(--mono)] break-all">{profileUrl}</span> · cached 24 h.
      </p>
    </Tabs>
  );
}
