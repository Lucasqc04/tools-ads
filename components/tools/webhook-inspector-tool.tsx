'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock3,
  Code2,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Search,
  Settings2,
  Trash2,
  Webhook,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { getWebhookInspectorUi } from '@/data/i18n/webhook-inspector-ui';
import { TOOL_ID, trackEvent } from '@/lib/analytics';
import type { AppLocale } from '@/lib/i18n/config';
import type { WebhookRequestRecord, WebhookRequestSummary, WebhookResponseConfig } from '@/lib/webhook-inspector/protocol';

type SessionView = {
  id: string;
  receiverUrl: string;
  expiresAt: string;
  retentionHours: number;
  maskSensitiveHeaders: boolean;
  response: WebhookResponseConfig;
  requestCount: number;
  totalBodyBytes: number;
};

type Tab = 'overview' | 'headers' | 'query' | 'body';

const SESSION_STORAGE_KEY = 'adtools-webhook-inspector-session';

const decodeBase64 = (value: string): Uint8Array => {
  const binary = window.atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
};

const formatSize = (bytes: number, locale: AppLocale): string => {
  if (bytes < 1024) return `${bytes} B`;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / 1024) + ' KB';
};

const formatDate = (value: string, locale: AppLocale): string => {
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'medium' }).format(new Date(value));
  } catch {
    return value;
  }
};

const errorTypeForStatus = (status: number): string => {
  if (status === 503) return 'service_unavailable';
  if (status === 429) return 'rate_limited';
  if (status >= 400 && status < 500) return 'validation_failed';
  return 'network_error';
};

export function WebhookInspectorTool({ locale }: { locale: AppLocale }) {
  const ui = getWebhookInspectorUi(locale);
  const [session, setSession] = useState<SessionView | null>(null);
  const [requests, setRequests] = useState<WebhookRequestSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<WebhookRequestRecord | null>(null);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<Tab>('overview');
  const [bodyView, setBodyView] = useState<'raw' | 'pretty'>('pretty');
  const [retention, setRetention] = useState(3);
  const [maskSensitive, setMaskSensitive] = useState(true);
  const [responseStatus, setResponseStatus] = useState('200');
  const [responseType, setResponseType] = useState<WebhookResponseConfig['contentType']>('application/json');
  const [responseBody, setResponseBody] = useState('{"received":true}');
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState('');
  const [confirmStop, setConfirmStop] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [remainingMs, setRemainingMs] = useState(0);
  const [refreshCooldownMs, setRefreshCooldownMs] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const activeSessionId = session?.id;
  const activeExpiresAt = session?.expiresAt;
  const completedSessionIdRef = useRef<string | null>(null);
  const refreshInProgressRef = useRef(false);
  const nextRefreshAtRef = useRef(0);
  const readSession = useCallback(async (id: string): Promise<SessionView | null> => {
    const response = await fetch(`/api/webhook-inspector/sessions/${id}`, { cache: 'no-store' });
    if (response.status === 404 || response.status === 410) return null;
    if (!response.ok) throw new Error(response.status === 503 ? 'storage_unavailable' : 'session_read_failed');
    const data = await response.json();
    return {
      ...data,
      receiverUrl: `${window.location.origin}/api/webhook/${id}`,
    } as SessionView;
  }, []);

  const readRequests = useCallback(async (id: string): Promise<WebhookRequestSummary[]> => {
    const response = await fetch(`/api/webhook-inspector/sessions/${id}/requests`, { cache: 'no-store' });
    if (!response.ok) throw Object.assign(new Error('request_list_failed'), { status: response.status });
    const data = await response.json();
    return Array.isArray(data.requests) ? data.requests as WebhookRequestSummary[] : [];
  }, []);

  const applySession = useCallback((next: SessionView) => {
    setSession(next);
    setMaskSensitive(next.maskSensitiveHeaders);
    setResponseStatus(String(next.response.status));
    setResponseType(next.response.contentType);
    setResponseBody(next.response.body);
    setRetention(next.retentionHours);
    setError('');
  }, []);

  useEffect(() => {
    const savedId = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!savedId || !/^[a-f0-9]{48}$/.test(savedId)) return;
    let cancelled = false;
    void (async () => {
      try {
        const restored = await readSession(savedId);
        if (!restored) {
          window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
          return;
        }
        const list = await readRequests(savedId);
        if (cancelled) return;
        applySession(restored);
        setRequests(list);
        setSelectedId(list[0]?.id ?? null);
        completedSessionIdRef.current = list.length ? savedId : null;
      } catch (error) {
        if (!cancelled) {
          setError(error instanceof Error && error.message === 'storage_unavailable' ? ui.storageError : ui.connectionError);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [applySession, readRequests, readSession, ui.connectionError, ui.storageError]);

  useEffect(() => {
    if (!activeExpiresAt) return;
    const tick = () => {
      const now = Date.now();
      setRemainingMs(Math.max(0, new Date(activeExpiresAt).getTime() - now));
      setRefreshCooldownMs(Math.max(0, nextRefreshAtRef.current - now));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [activeExpiresAt]);

  const refreshSession = useCallback(async () => {
    if (!activeSessionId || refreshInProgressRef.current || Date.now() < nextRefreshAtRef.current) return;

    refreshInProgressRef.current = true;
    nextRefreshAtRef.current = Date.now() + 10_000;
    setRefreshCooldownMs(10_000);
    setRefreshing(true);
    setError('');

    try {
      const [list, currentSession] = await Promise.all([
        readRequests(activeSessionId),
        readSession(activeSessionId),
      ]);
      setRequests(list);
      setSelectedId((current) => current && list.some((item) => item.id === current) ? current : list[0]?.id ?? null);
      if (list.length && completedSessionIdRef.current !== activeSessionId) {
        completedSessionIdRef.current = activeSessionId;
        trackEvent('tool_completed', { tool: TOOL_ID.webhookInspector, locale });
      }
      if (currentSession) setSession(currentSession);
      else {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
        setSession(null);
        setRequests([]);
        setSelectedId(null);
        setError(ui.expired);
      }
    } catch {
      setError(ui.connectionError);
    } finally {
      refreshInProgressRef.current = false;
      setRefreshing(false);
    }
  }, [activeSessionId, locale, readRequests, readSession, ui.connectionError, ui.expired]);

  useEffect(() => {
    if (!activeSessionId || !selectedId) {
      setSelected(null);
      return;
    }
    let cancelled = false;
    setSelected(null);
    void fetch(`/api/webhook-inspector/sessions/${activeSessionId}/requests/${selectedId}`, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('request_not_found');
        return response.json();
      })
      .then((data) => { if (!cancelled) setSelected(data.request as WebhookRequestRecord); })
      .catch(() => { if (!cancelled) setSelected(null); });
    return () => { cancelled = true; };
  }, [activeSessionId, selectedId]);

  const createEndpoint = async () => {
    setCreating(true);
    setError('');
    setNotice('');
    trackEvent('tool_started', { tool: TOOL_ID.webhookInspector, locale });
    try {
      const response = await fetch('/api/webhook-inspector/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          retentionHours: retention,
          maskSensitiveHeaders: maskSensitive,
          response: { status: Number(responseStatus), contentType: responseType, body: responseBody },
        }),
      });
      if (!response.ok) {
        trackEvent('tool_error', { tool: TOOL_ID.webhookInspector, locale, error_type: errorTypeForStatus(response.status) });
        const data = await response.json().catch(() => ({}));
        setError(data.error === 'storage_unavailable' ? ui.storageError : response.status === 429 ? ui.endpointLimit : ui.createError);
        return;
      }
      const data = await response.json();
      const next = await readSession(data.id);
      if (!next) throw new Error('session_not_ready');
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, data.id);
      applySession(next);
      setRequests([]);
      setSelectedId(null);
      completedSessionIdRef.current = null;
    } catch {
      trackEvent('tool_error', { tool: TOOL_ID.webhookInspector, locale, error_type: 'network_error' });
      setError(ui.connectionError);
    } finally {
      setCreating(false);
    }
  };

  const copyText = async (value: string, key: string, action: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(''), 1500);
      trackEvent('result_copied', { tool: TOOL_ID.webhookInspector, locale, action });
    } catch {
      setError(ui.connectionError);
    }
  };

  const saveResponse = async () => {
    if (!session) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/webhook-inspector/sessions/${session.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          response: { status: Number(responseStatus), contentType: responseType, body: responseBody },
        }),
      });
      if (!response.ok) {
        setError(response.status === 503 ? ui.storageError : ui.unknownError);
        return;
      }
      const current = await readSession(session.id);
      if (current) setSession(current);
      setNotice(ui.saved);
    } catch {
      setError(ui.connectionError);
    } finally {
      setSaving(false);
    }
  };

  const savePrivacy = async () => {
    if (!session) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/webhook-inspector/sessions/${session.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maskSensitiveHeaders: maskSensitive }),
      });
      if (!response.ok) {
        setError(ui.unknownError);
        return;
      }
      const current = await readSession(session.id);
      if (current) setSession(current);
      setNotice(ui.saved);
    } catch {
      setError(ui.connectionError);
    } finally {
      setSaving(false);
    }
  };

  const clearRequests = async () => {
    if (!session) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/webhook-inspector/sessions/${session.id}/requests`, { method: 'DELETE' });
      if (!response.ok) throw new Error('clear_failed');
      setRequests([]);
      setSelectedId(null);
      setSelected(null);
      const current = await readSession(session.id);
      if (current) setSession(current);
      setConfirmClear(false);
      setNotice(ui.clearDone);
    } catch {
      setError(ui.connectionError);
    } finally {
      setSaving(false);
    }
  };

  const closeEndpoint = async () => {
    if (!session) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/webhook-inspector/sessions/${session.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('close_failed');
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      setSession(null);
      setRequests([]);
      setSelected(null);
      setSelectedId(null);
      setConfirmStop(false);
      setNotice('');
    } catch {
      setError(ui.connectionError);
    } finally {
      setSaving(false);
    }
  };

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return requests;
    return requests.filter((item) => `${item.method} ${item.url} ${item.path}`.toLowerCase().includes(query));
  }, [requests, search]);

  const bodyBytes = useMemo(() => selected ? decodeBase64(selected.bodyBase64) : null, [selected]);
  const bodyText = useMemo(() => bodyBytes ? new TextDecoder().decode(bodyBytes) : '', [bodyBytes]);
  const bodyIsText = Boolean(selected && /^(text\/|application\/(json|[^;]+\+json|xml|x-www-form-urlencoded)|application\/graphql)/i.test(selected.contentType));
  const jsonBody = useMemo(() => {
    if (!bodyIsText || !bodyText) return null;
    try { return JSON.stringify(JSON.parse(bodyText), null, 2); } catch { return null; }
  }, [bodyIsText, bodyText]);

  const copyCurl = session
    ? `curl -X POST '${session.receiverUrl}' -H 'Content-Type: application/json' -d '{"event":"test"}'`
    : '';

  const downloadBody = () => {
    if (!selected || !bodyBytes) return;
    const blob = new Blob([bodyBytes], { type: selected.contentType || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `webhook-${selected.id}.${selected.contentType.includes('json') ? 'json' : 'bin'}`;
    link.click();
    URL.revokeObjectURL(url);
    trackEvent('result_downloaded', { tool: TOOL_ID.webhookInspector, locale, action: 'request_body' });
  };

  const remaining = `${Math.floor(remainingMs / 3600000)}:${String(Math.floor((remainingMs % 3600000) / 60000)).padStart(2, '0')}:${String(Math.floor((remainingMs % 60000) / 1000)).padStart(2, '0')}`;

  return (
    <div className="mt-6 space-y-4" id="tool-interface">
      {error ? <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div> : null}
      {notice ? <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div> : null}

      {!session ? (
        <Card className="max-w-3xl">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700" aria-hidden="true"><Webhook size={21} /></div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold text-slate-900">{ui.createHeading}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">{ui.createIntro}</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              {ui.retention}
              <Select className="mt-2" value={retention} onChange={(event) => setRetention(Number(event.target.value))}>
                {[1, 3, 6].map((hours) => <option key={hours} value={hours}>{hours} {hours === 1 ? ui.hour : ui.hours}</option>)}
              </Select>
            </label>
            <div className="flex items-center sm:pt-6">
              <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-800">
                <input type="checkbox" checked={maskSensitive} onChange={(event) => setMaskSensitive(event.target.checked)} className="mt-1 h-4 w-4 rounded border-slate-300 accent-brand-600" />
                <span><span className="font-medium">{ui.maskSecrets}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{ui.maskHint}</span></span>
              </label>
            </div>
          </div>
          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900"><Settings2 size={16} aria-hidden="true" />{ui.responseSetup}</div>
            <div className="grid gap-3 sm:grid-cols-[120px_160px_minmax(0,1fr)]">
              <label className="text-xs font-medium text-slate-600">{ui.statusCode}<Input className="mt-1.5" type="number" min={200} max={599} value={responseStatus} onChange={(event) => setResponseStatus(event.target.value)} /></label>
              <label className="text-xs font-medium text-slate-600">{ui.responseType}<Select className="mt-1.5" value={responseType} onChange={(event) => setResponseType(event.target.value as WebhookResponseConfig['contentType'])}><option value="application/json">{ui.json}</option><option value="text/plain; charset=utf-8">{ui.text}</option></Select></label>
              <label className="text-xs font-medium text-slate-600">{ui.responseBody}<textarea className="mt-1.5 min-h-11 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200" value={responseBody} onChange={(event) => setResponseBody(event.target.value)} maxLength={2000} /></label>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-slate-500">{ui.limitHint}</p>
            <Button onClick={createEndpoint} disabled={creating} className="w-full sm:w-auto"><Webhook size={16} className="mr-2" aria-hidden="true" />{creating ? ui.creating : ui.create}</Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Webhook size={17} className="text-brand-700" aria-hidden="true" />{ui.endpoint}</div>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <code className="min-w-0 flex-1 break-all rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs leading-5 text-slate-800">{session.receiverUrl}</code>
                  <Button variant="secondary" onClick={() => void copyText(session.receiverUrl, 'url', 'endpoint_url')} className="w-full shrink-0 sm:w-auto"><Copy size={15} className="mr-2" aria-hidden="true" />{copied === 'url' ? ui.copied : ui.copyUrl}</Button>
                  <Button variant="secondary" onClick={() => void copyText(copyCurl, 'curl', 'test_command')} className="w-full shrink-0 sm:w-auto"><Code2 size={15} className="mr-2" aria-hidden="true" />{copied === 'curl' ? ui.copied : ui.copyCurl}</Button>
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-amber-800"><ExternalLink size={13} className="mt-0.5 shrink-0" aria-hidden="true" />{ui.publicWarning}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 lg:justify-end">
                <span className="inline-flex items-center gap-1.5"><Clock3 size={14} aria-hidden="true" />{ui.expires} {remaining}</span>
                <span className="inline-flex items-center gap-1.5"><RefreshCw size={13} aria-hidden="true" />{requests.length}/50 {ui.requests} · {formatSize(session.totalBodyBytes, locale)} / 1 MB {ui.stored}</span>
                {confirmStop ? <><Button variant="secondary" onClick={() => setConfirmStop(false)}>{ui.cancel}</Button><Button variant="secondary" onClick={() => void closeEndpoint()} disabled={saving} className="text-rose-700 hover:bg-rose-50">{ui.confirmStop}</Button></> : <Button variant="ghost" onClick={() => setConfirmStop(true)} className="text-rose-700"><Trash2 size={14} className="mr-1.5" aria-hidden="true" />{ui.stop}</Button>}
              </div>
            </div>
          </Card>

          <div className="grid min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card lg:grid-cols-[minmax(250px,0.38fr)_minmax(0,0.62fr)]">
            <section aria-labelledby="webhook-requests-title" className="min-w-0 border-b border-slate-200 lg:border-b-0 lg:border-r">
              <div className="border-b border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="webhook-requests-title" className="text-sm font-semibold text-slate-900">{ui.listTitle}</h2>
                  <div className="flex items-center gap-1">
                    <Button variant="secondary" onClick={() => void refreshSession()} disabled={refreshing || refreshCooldownMs > 0} className="h-8 px-2 text-xs">
                      <RefreshCw size={13} className={`mr-1 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                      {refreshing ? ui.refreshing : refreshCooldownMs > 0 ? `${ui.refreshIn} ${Math.ceil(refreshCooldownMs / 1000)}s` : ui.refreshButton}
                    </Button>
                    {confirmClear ? <><Button variant="ghost" onClick={() => setConfirmClear(false)} className="h-8 px-2 text-xs">{ui.cancel}</Button><Button variant="ghost" onClick={() => void clearRequests()} disabled={saving} className="h-8 px-2 text-xs text-rose-700">{ui.confirm}</Button></> : <Button variant="ghost" onClick={() => setConfirmClear(true)} disabled={!requests.length} className="h-8 px-2 text-xs"><Trash2 size={13} className="mr-1" aria-hidden="true" />{ui.clear}</Button>}
                  </div>
                </div>
                <label className="relative mt-3 block">
                  <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={ui.search} className="h-10 pl-9" aria-label={ui.search} />
                </label>
                <p className="mt-2 text-[11px] text-slate-500">{ui.refreshHint}</p>
              </div>
              <div className="max-h-[460px] overflow-y-auto p-2 lg:max-h-[600px]">
                {filteredRequests.length ? <ul className="space-y-1">{filteredRequests.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => setSelectedId(item.id)} aria-current={selectedId === item.id ? 'true' : undefined} className={`w-full min-w-0 rounded-lg border px-3 py-3 text-left transition ${selectedId === item.id ? 'border-brand-300 bg-brand-50' : 'border-transparent hover:border-slate-200 hover:bg-slate-50'}`}>
                      <span className="flex min-w-0 items-center gap-2"><span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">{item.method}</span><span className="truncate font-mono text-xs text-slate-800">{item.path}</span></span>
                      <span className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500"><span>{formatDate(item.receivedAt, locale)}</span><span className="shrink-0">{formatSize(item.bodyBytes, locale)}</span></span>
                    </button>
                  </li>
                ))}</ul> : requests.length ? <p className="px-3 py-8 text-center text-sm text-slate-500">{ui.empty}</p> : <div className="px-4 py-10 text-center"><div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Webhook size={18} aria-hidden="true" /></div><h3 className="mt-3 text-sm font-semibold text-slate-900">{ui.waiting}</h3><p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-600">{ui.waitingHint}</p><code className="mt-4 block break-all rounded-lg bg-slate-50 px-3 py-2 text-left text-[10px] leading-4 text-slate-600">{copyCurl}</code></div>}
              </div>
            </section>

            <section aria-label={ui.selected} className="min-w-0">
              {selected ? <>
                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0"><h2 className="text-sm font-semibold text-slate-900">{ui.selected}</h2><p className="mt-1 truncate font-mono text-xs text-slate-500">{selected.url}</p></div>
                  <div className="flex flex-wrap gap-1" role="tablist" aria-label={ui.selected}>{(['overview', 'headers', 'query', 'body'] as Tab[]).map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${tab === item ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-100'}`}>{ui[item]}</button>)}</div>
                </div>
                <div className="max-h-[520px] min-h-[260px] overflow-y-auto p-4 lg:max-h-[640px]">
                  {tab === 'overview' ? <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{
                    [[ui.method, selected.method], [ui.path, selected.path], [ui.receivedAt, formatDate(selected.receivedAt, locale)], [ui.size, formatSize(selected.bodyBytes, locale)], [ui.contentType, selected.contentType || '—']].map(([label, value]) => <div key={label}><dt className="text-xs font-medium text-slate-500">{label}</dt><dd className="mt-1 break-all font-mono text-xs leading-5 text-slate-900">{value}</dd></div>)
                  }</dl> : null}
                  {tab === 'headers' ? selected.headers.length ? <div className="overflow-x-auto"><table className="w-full min-w-[360px] text-left text-xs"><tbody>{selected.headers.map((header) => <tr key={header.name} className="border-b border-slate-100 align-top"><th scope="row" className="w-2/5 py-2 pr-3 font-mono font-medium text-slate-600">{header.name}</th><td className="break-all py-2 font-mono text-slate-900">{header.value}</td></tr>)}</tbody></table></div> : <p className="py-8 text-center text-sm text-slate-500">{ui.noHeaders}</p> : null}
                  {tab === 'query' ? selected.query.length ? <div className="overflow-x-auto"><table className="w-full min-w-[360px] text-left text-xs"><tbody>{selected.query.map((param, index) => <tr key={`${param.name}-${index}`} className="border-b border-slate-100 align-top"><th scope="row" className="w-2/5 py-2 pr-3 font-mono font-medium text-slate-600">{param.name}</th><td className="break-all py-2 font-mono text-slate-900">{param.value}</td></tr>)}</tbody></table></div> : <p className="py-8 text-center text-sm text-slate-500">{ui.noQuery}</p> : null}
                  {tab === 'body' ? selected.bodyBytes ? <div>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">{formatSize(selected.bodyBytes, locale)} · {selected.contentType || 'application/octet-stream'}</span>
                      <div className="flex flex-wrap gap-2">
                        {jsonBody ? <div className="inline-flex rounded-lg border border-slate-200 p-0.5" role="group" aria-label={ui.body}>{(['raw', 'pretty'] as const).map((view) => <button key={view} type="button" aria-pressed={bodyView === view} onClick={() => setBodyView(view)} className={`rounded-md px-2 py-1 text-xs font-medium ${bodyView === view ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-100'}`}>{ui[view]}</button>)}</div> : null}
                        {bodyIsText ? <Button variant="secondary" onClick={() => void copyText(jsonBody && bodyView === 'pretty' ? jsonBody : bodyText, 'body', 'request_body')} className="h-8 px-2.5 text-xs"><Copy size={13} className="mr-1.5" aria-hidden="true" />{copied === 'body' ? ui.copied : ui.copyBody}</Button> : null}
                        <Button variant="secondary" onClick={downloadBody} className="h-8 px-2.5 text-xs"><Download size={13} className="mr-1.5" aria-hidden="true" />{ui.downloadBody}</Button>
                      </div>
                    </div>
                    {bodyIsText ? <pre className="max-h-[430px] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-800"><code>{jsonBody && bodyView === 'pretty' ? jsonBody : bodyText}</code></pre> : <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-600">{ui.downloadBody}</div>}
                  </div> : <p className="py-8 text-center text-sm text-slate-500">{ui.noBody}</p> : null}
                </div>
              </> : <div className="flex min-h-[300px] items-center justify-center p-6 text-center"><p className="max-w-sm text-sm leading-6 text-slate-500">{ui.selectHint}</p></div>}
            </section>
          </div>

          <Card>
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700"><Settings2 size={17} aria-hidden="true" /></div>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-slate-900">{ui.responseSettings}</h2>
                <div className="mt-4 grid gap-4 md:grid-cols-[120px_180px_minmax(0,1fr)]">
                  <label className="text-xs font-medium text-slate-600">{ui.statusCode}<Input className="mt-1.5" type="number" min={200} max={599} value={responseStatus} onChange={(event) => setResponseStatus(event.target.value)} /></label>
                  <label className="text-xs font-medium text-slate-600">{ui.responseType}<Select className="mt-1.5" value={responseType} onChange={(event) => setResponseType(event.target.value as WebhookResponseConfig['contentType'])}><option value="application/json">{ui.json}</option><option value="text/plain; charset=utf-8">{ui.text}</option></Select></label>
                  <label className="text-xs font-medium text-slate-600">{ui.responseBody}<textarea value={responseBody} onChange={(event) => setResponseBody(event.target.value)} maxLength={2000} rows={3} className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200" /></label>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-700"><input type="checkbox" checked={maskSensitive} onChange={(event) => setMaskSensitive(event.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand-600" /><span><span className="font-medium">{ui.maskSecrets}</span><span className="mt-1 block text-slate-500">{maskSensitive ? ui.masked : ui.unmaskedWarning}</span></span></label>
                  <div className="flex gap-2"><Button variant="secondary" onClick={() => void savePrivacy()} disabled={saving} className="text-xs">{ui.maskSave}</Button><Button onClick={() => void saveResponse()} disabled={saving} className="text-xs">{saving ? ui.creating : ui.saveResponse}</Button></div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
