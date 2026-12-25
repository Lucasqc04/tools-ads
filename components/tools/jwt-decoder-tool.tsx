'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { decodeJwtToken } from '@/lib/jwt-decoder';

type JwtDecoderToolProps = Readonly<{
  locale?: AppLocale;
}>;

type JwtUi = {
  inputLabel: string;
  inputPlaceholder: string;
  decode: string;
  clear: string;
  loadExample: string;
  copyToken: string;
  copyHeader: string;
  copyPayload: string;
  copyPayloadClean: string;
  copied: string;
  resultHeader: string;
  resultPayload: string;
  resultSignature: string;
  warningsTitle: string;
  claimsTitle: string;
  expired: string;
  valid: string;
  wrapToken: string;
  singleLine: string;
  localOnlyTitle: string;
  localOnlyText: string;
  noClaims: string;
};

const uiByLocale: Localized< JwtUi> = {
  'pt-br': {
    inputLabel: 'Token JWT',
    inputPlaceholder: 'Cole o JWT aqui...',
    decode: 'Decodificar',
    clear: 'Limpar',
    loadExample: 'Carregar exemplo',
    copyToken: 'Copiar token',
    copyHeader: 'Copiar header',
    copyPayload: 'Copiar payload',
    copyPayloadClean: 'Copiar payload limpo',
    copied: 'Copiado',
    resultHeader: 'Header (JSON)',
    resultPayload: 'Payload (JSON)',
    resultSignature: 'Signature',
    warningsTitle: 'Avisos importantes',
    claimsTitle: 'Claims comuns',
    expired: 'Prazo de validade (exp) vencido',
    valid: 'Prazo de validade (exp) ainda não venceu',
    wrapToken: 'Mostrar com quebra de linha',
    singleLine: 'Mostrar em linha única',
    localOnlyTitle: 'Importante',
    localOnlyText: 'Esta ferramenta apenas decodifica o JWT. Ela NÃO valida a assinatura e NÃO garante a autenticidade do token.',
    noClaims: 'Nenhuma claim comum encontrada.',
  },
  en: {
    inputLabel: 'JWT token',
    inputPlaceholder: 'Paste your JWT here...',
    decode: 'Decode',
    clear: 'Clear',
    loadExample: 'Load example',
    copyToken: 'Copy token',
    copyHeader: 'Copy header',
    copyPayload: 'Copy payload',
    copyPayloadClean: 'Copy clean payload',
    copied: 'Copied',
    resultHeader: 'Header (JSON)',
    resultPayload: 'Payload (JSON)',
    resultSignature: 'Signature',
    warningsTitle: 'Important warnings',
    claimsTitle: 'Common claims',
    expired: 'Token expired',
    valid: 'Token still valid',
    wrapToken: 'Wrap token line',
    singleLine: 'Single line token',
    localOnlyTitle: 'Important',
    localOnlyText: 'This tool only decodes JWT. It does NOT verify signature and does NOT guarantee token authenticity.',
    noClaims: 'No common claims found.',
  },
  es: {
    inputLabel: 'Token JWT',
    inputPlaceholder: 'Pega tu JWT aquí...',
    decode: 'Decodificar',
    clear: 'Limpiar',
    loadExample: 'Cargar ejemplo',
    copyToken: 'Copiar token',
    copyHeader: 'Copiar header',
    copyPayload: 'Copiar payload',
    copyPayloadClean: 'Copiar payload limpio',
    copied: 'Copiado',
    resultHeader: 'Header (JSON)',
    resultPayload: 'Payload (JSON)',
    resultSignature: 'Signature',
    warningsTitle: 'Avisos importantes',
    claimsTitle: 'Claims comunes',
    expired: 'Token expirado',
    valid: 'Token aun válido',
    wrapToken: 'Mostrar con saltos de línea',
    singleLine: 'Mostrar en una sola línea',
    localOnlyTitle: 'Importante',
    localOnlyText: 'Esta herramienta solo decodifica JWT. NO valida firma y NO garantiza autenticidad del token.',
    noClaims: 'No se encontraron claims comunes.',
  },
  zh: {
    inputLabel: 'JWT 令牌',
    inputPlaceholder: '在此粘贴 JWT…',
    decode: '解码',
    clear: '清空',
    loadExample: '加载示例',
    copyToken: '复制令牌',
    copyHeader: '复制 Header',
    copyPayload: '复制 Payload',
    copyPayloadClean: '复制整理后的 Payload',
    copied: '已复制',
    resultHeader: 'Header（JSON）',
    resultPayload: 'Payload（JSON）',
    resultSignature: '签名（Signature）',
    warningsTitle: '重要提醒',
    claimsTitle: '常见声明',
    expired: '令牌已过期',
    valid: '令牌仍有效',
    wrapToken: '换行显示令牌',
    singleLine: '单行显示令牌',
    localOnlyTitle: '安全说明',
    localOnlyText: '此工具只解码 JWT，不会验证签名，也不能保证令牌真实可信。请勿仅凭解码结果授权操作。',
    noClaims: '未发现常见声明。',
  },
};

const JWT_MESSAGE_TRANSLATIONS_ZH: Record<string, string> = {
  'Informe um token JWT para continuar.': '请输入 JWT 令牌。',
  'JWT malformado: o token precisa ter 3 partes separadas por ponto.': 'JWT 格式错误：令牌必须包含由点号分隔的三部分。',
  'Header decodificado, mas não é um objeto JSON válido.': 'Header 已解码，但不是有效的 JSON 对象。',
  'Não foi possível decodificar o header do JWT.': '无法解码 JWT Header。',
  'Payload decodificado, mas não é um objeto JSON válido.': 'Payload 已解码，但不是有效的 JSON 对象。',
  'Não foi possível decodificar o payload do JWT.': '无法解码 JWT Payload。',
  'A parte de assinatura está vazia. Isso pode indicar token incompleto.': '签名部分为空，令牌可能不完整。',
  'Este resultado apenas decodifica o JWT e NÃO valida assinatura, emissor ou confiabilidade.': '此结果仅用于解码 JWT，不会验证签名、签发者或令牌可信度。',
};

const localizeJwtMessage = (
  message: string,
  locale: AppLocale,
  kind: 'error' | 'warning',
): string => {
  if (locale !== 'zh') return message;
  return JWT_MESSAGE_TRANSLATIONS_ZH[message] ?? (kind === 'error'
    ? '无法解析此 JWT，请检查令牌格式是否正确。'
    : '解码提醒：请在可信环境中验证令牌的签名和来源。');
};

const toBase64Url = (value: string): string =>
  btoa(value)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

const exampleToken = (): string => {
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = toBase64Url(
    JSON.stringify({
      sub: 'user-123',
      iss: 'adtools-local',
      aud: 'web',
      role: 'admin',
      iat: 1710000000,
      exp: 1893456000,
    }),
  );

  return `${header}.${payload}.signature-placeholder`;
};

export function JwtDecoderTool({ locale = 'pt-br' }: JwtDecoderToolProps) {
  const ui = pickLocale(uiByLocale, locale);
  const [token, setToken] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [wrapMode, setWrapMode] = useState(true);

  const decoded = useMemo(() => decodeJwtToken(token), [token]);

  // Tracks tool_started/tool_completed/tool_error for the auto-decode-as-you-type
  // flow. `decoded` is only a new reference when `token` changes (useMemo), so
  // this effect naturally skips unrelated re-renders. `lastAnalyzedTokenRef`
  // remembers the last token we reported an outcome for, and is reset when the
  // input is cleared, so `tool_started` fires once per distinct paste/attempt
  // rather than once per keystroke.
  const lastAnalyzedTokenRef = useRef('');

  useEffect(() => {
    const trimmed = token.trim();

    if (!trimmed) {
      lastAnalyzedTokenRef.current = '';
      return;
    }

    if (trimmed === lastAnalyzedTokenRef.current) {
      return;
    }

    const isNewAttempt = lastAnalyzedTokenRef.current === '';
    lastAnalyzedTokenRef.current = trimmed;

    if (isNewAttempt) {
      trackEvent('tool_started', { tool: TOOL_ID.jwtDecoder, locale });
    }

    if (decoded.errors.length > 0) {
      trackEvent('tool_error', { tool: TOOL_ID.jwtDecoder, locale, error_type: 'invalid_jwt' });
    } else {
      trackEvent('tool_completed', { tool: TOOL_ID.jwtDecoder, locale });
    }
  }, [token, decoded, locale]);

  const copyValue = async (key: string, value: string, field: string) => {
    if (!value.trim()) {
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      trackEvent('result_copied', { tool: TOOL_ID.jwtDecoder, locale, field });
      setTimeout(() => setCopiedKey(''), 1400);
    } catch {
      setCopiedKey('');
    }
  };

  const hasError = decoded.errors.length > 0;
  const wrapVariant = wrapMode ? 'secondary' : 'ghost';
  const singleLineVariant = wrapMode ? 'ghost' : 'secondary';
  const expirationToneClass = decoded.expiration?.expired
    ? 'border border-red-200 bg-red-50 text-red-700'
    : 'border border-emerald-200 bg-emerald-50 text-emerald-700';
  const expirationLabel = decoded.expiration?.expired ? ui.expired : ui.valid;

  return (
    <Card className="space-y-5">
      <section className="rounded-xl border border-red-200 bg-red-50 p-4">
        <h3 className="text-sm font-semibold text-red-900">{ui.localOnlyTitle}</h3>
        <p className="mt-1 text-sm text-red-800">{ui.localOnlyText}</p>
      </section>

      <label className="space-y-2">
        <span className="text-sm font-semibold text-slate-800">{ui.inputLabel}</span>
        <Textarea
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder={ui.inputPlaceholder}
          className="min-h-[150px] font-mono text-xs"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setToken((current) => current.trim())}>{ui.decode}</Button>
        <Button variant="secondary" onClick={() => setToken(exampleToken())}>{ui.loadExample}</Button>
        <Button variant="secondary" onClick={() => copyValue('token', token, 'token')}>
          {copiedKey === 'token' ? ui.copied : ui.copyToken}
        </Button>
        <Button variant="ghost" onClick={() => setToken('')}>{ui.clear}</Button>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <Button
          variant={wrapVariant}
          onClick={() => setWrapMode(true)}
        >
          {ui.wrapToken}
        </Button>
        <Button
          variant={singleLineVariant}
          onClick={() => setWrapMode(false)}
        >
          {ui.singleLine}
        </Button>
      </div>

      {decoded.errors.length > 0 ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <ul className="space-y-1">
            {decoded.errors.map((error) => (
              <li key={error}>- {localizeJwtMessage(error, locale, 'error')}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {decoded.warnings.length > 0 ? (
        <section className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h3 className="text-sm font-semibold text-amber-900">{ui.warningsTitle}</h3>
          <ul className="space-y-1 text-sm text-amber-800">
            {decoded.warnings.map((warning) => (
              <li key={warning}>- {localizeJwtMessage(warning, locale, 'warning')}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-800">{ui.resultHeader}</h3>
        <pre className="max-h-60 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900">
          {decoded.headerJsonText || '{}'}
        </pre>
        <Button variant="secondary" onClick={() => copyValue('header', decoded.headerJsonText, 'header')}>
          {copiedKey === 'header' ? ui.copied : ui.copyHeader}
        </Button>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-800">{ui.resultPayload}</h3>
        <pre className="max-h-60 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900">
          {decoded.payloadJsonText || '{}'}
        </pre>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => copyValue('payload', decoded.payloadJsonText, 'payload')}>
            {copiedKey === 'payload' ? ui.copied : ui.copyPayload}
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              copyValue(
                'payload-clean',
                JSON.stringify(decoded.payloadObject ?? {}),
                'payload_clean',
              )
            }
          >
            {copiedKey === 'payload-clean' ? ui.copied : ui.copyPayloadClean}
          </Button>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-800">{ui.resultSignature}</h3>
        <pre
          className={`overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 ${
            wrapMode ? 'whitespace-pre-wrap break-all' : 'whitespace-nowrap'
          }`}
        >
          {decoded.parts.signaturePart || '-'}
        </pre>
      </section>

      <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-slate-800">{ui.claimsTitle}</h3>
        {decoded.commonClaims.length > 0 ? (
          <ul className="space-y-2 text-sm text-slate-700">
            {decoded.commonClaims.map((claim) => (
              <li key={claim.key}>
                <strong>{claim.key}</strong>: {claim.formattedValue}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">{ui.noClaims}</p>
        )}

        {decoded.expiration ? (
          <p
            className={`rounded-lg px-3 py-2 text-sm ${expirationToneClass}`}
          >
            {expirationLabel}: {decoded.expiration.localText} ({decoded.expiration.isoUtc})
          </p>
        ) : null}
      </section>

      {hasError ? null : (
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
          {token}
        </section>
      )}
    </Card>
  );
}
