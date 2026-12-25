import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import type { ContentBlock, FaqItem } from '@/types/content';

export type JwtDecoderLocaleContent = {
  name: string;
  shortDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntent: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  contentBlocks: ContentBlock[];
  faq: FaqItem[];
};

const contentByLocale: Localized< JwtDecoderLocaleContent> = {
  'pt-br': {
    name: 'JWT Decoder Online',
    shortDescription: 'Cole um JWT e veja header, payload e assinatura em JSON legível, com as datas de exp, iat e nbf convertidas. Não valida a assinatura.',
    primaryKeyword: 'jwt decoder online',
    secondaryKeywords: ['decodificar jwt', 'ler token jwt', 'jwt payload decoder', 'jwt header payload', 'jwt exp iat nbf'],
    searchIntent: 'Devs que precisam inspecionar rapidamente tokens JWT para debug de autenticação, APIs e sessões.',
    seoTitle: 'JWT Decoder Online | Header, Payload e Claims JWT',
    seoDescription: 'Cole um JWT e veja header, payload e assinatura em JSON formatado, com exp, iat e nbf legíveis. Só decodifica: não valida a assinatura.',
    h1: 'JWT Decoder Online com Header, Payload e Claims',
    intro: 'Decodifique um token JWT no navegador, leia as claims e confira a data de expiração. A ferramenta só decodifica e não valida a assinatura.',
    contentBlocks: [
      {
        title: 'O que o JWT Decoder mostra',
        paragraphs: [
          'Um JWT tem três partes separadas por ponto: header, payload e assinatura. Cole o token no campo e o resultado aparece sozinho, sem clicar em nada: o header e o payload são decodificados de Base64URL e exibidos em JSON formatado, e a assinatura aparece como texto, do jeito que veio. O botão "Carregar exemplo" preenche um token de demonstração com assinatura fictícia, e há botões para copiar o header, o payload (formatado ou compacto) e o token.',
          'No quadro "Claims comuns", a ferramenta destaca exp, iat, nbf, iss, aud, sub e role quando existem no payload. Os campos exp, iat e nbf são timestamps em segundos e aparecem também como data no fuso do seu navegador e em UTC. Por exemplo, o exp 1893456000 corresponde a 1º de janeiro de 2030, 00:00 UTC.',
        ],
      },
      {
        title: 'Como ler o aviso de prazo (exp)',
        paragraphs: [
          'Quando o payload tem exp, a ferramenta compara essa data com o relógio do seu aparelho e mostra se o prazo de validade já venceu ou ainda não. Isso é só uma leitura do campo: não significa que o token seja autêntico ou aceito pelo servidor. A data nbf ("não antes de") é exibida, mas não é comparada com a hora atual.',
          'A ferramenta aceita tokens JWT assinados no formato de três partes (JWS). Tokens criptografados (JWE), que têm cinco partes, e textos que não sejam Base64URL com JSON no header e no payload mostram uma mensagem de erro. Uma assinatura vazia gera um aviso de token possivelmente incompleto.',
        ],
      },
      {
        title: 'A assinatura não é verificada',
        paragraphs: [
          'Esta ferramenta não verifica a assinatura, o emissor nem a autenticidade do token. Qualquer pessoa consegue criar um token com o conteúdo que quiser e ele será decodificado normalmente. Quem deve validar a assinatura, a expiração e as claims é o seu servidor, com a chave correta. Use esta página só para inspecionar e depurar, nunca para decidir se um token é confiável.',
          'A decodificação acontece no navegador e o token não é enviado ao nosso servidor. Mesmo assim, um token válido funciona como uma credencial: evite colar tokens de produção em computadores compartilhados e não os publique em chats ou issues.',
        ],
      },
    ],
    faq: [
      { question: 'Essa ferramenta valida a assinatura do JWT?', answer: 'Não. Ela só decodifica e exibe as partes do token. A validação da assinatura, do emissor e do prazo deve ser feita no seu servidor ou em outro ambiente confiável.' },
      { question: 'Consigo ver se o token expirou?', answer: 'Sim, quando o payload tem a claim exp. Mostramos a data e se o prazo já venceu, comparando com o relógio do seu aparelho. Isso não prova que o token seja válido.' },
      { question: 'O meu token é enviado para algum servidor?', answer: 'Não. A decodificação é feita no navegador e o token não sai do seu aparelho.' },
      { question: 'Ela lê tokens criptografados (JWE)?', answer: 'Não. Só tokens de três partes, em que header e payload são JSON em Base64URL. Um JWE tem cinco partes e aparece como token malformado.' },
    ],
  },
  en: {
    name: 'JWT Decoder Online',
    shortDescription: 'Decode JWT and inspect header, payload, and signature with readable JSON, claim highlights, and timestamp conversion.',
    primaryKeyword: 'jwt decoder online',
    secondaryKeywords: ['decode jwt', 'jwt payload decoder', 'jwt token inspector', 'jwt exp claim reader', 'jwt debug tool'],
    searchIntent: 'Developers who need to inspect JWT tokens for authentication, API, and session debugging.',
    seoTitle: 'JWT Decoder Online | Header, Payload, Signature',
    seoDescription: 'Paste a JWT and inspect header, payload, signature, and common claims like exp, iat, nbf, iss, aud, and sub.',
    h1: 'JWT Decoder Online for Header and Payload Inspection',
    intro: 'Quickly decode JWT tokens in-browser and inspect claims with readable JSON and friendly validation messages.',
    contentBlocks: [
      {
        title: 'What this JWT decoder does',
        paragraphs: [
          'JWT contains three dot-separated parts: header, payload, and signature. This page separates those parts and formats the first two into readable JSON.',
          'It is useful for API troubleshooting, auth testing, and integration checks when you need to inspect token content fast.',
        ],
      },
      {
        title: 'Readable dates for exp, iat, and nbf',
        paragraphs: [
          'Many JWT claims store timestamps in Unix format. We convert those values to local and UTC date strings so you can validate timing quickly.',
          'We also highlight common claims such as iss, aud, sub, and role to improve manual verification during debugging.',
        ],
      },
      {
        title: 'Limitations and security note',
        paragraphs: [
          'Decoding is not signature verification. A decoded JWT is not automatically trustworthy. Always verify signatures in your backend or trusted environment.',
          'Processing runs locally in your browser by default, which helps privacy during quick token inspection.',
        ],
      },
    ],
    faq: [
      { question: 'Does this tool verify JWT signature?', answer: 'No. It only decodes and displays token parts. Signature verification must be done elsewhere.' },
      { question: 'Can I check token expiration?', answer: 'Yes. If exp is present, the tool shows readable date and expiration status.' },
      { question: 'Is token data sent to a server?', answer: 'No by default. Decoding runs in your browser.' },
      { question: 'Can I use it on mobile?', answer: 'Yes. The interface is responsive and mobile friendly.' },
    ],
  },
  es: {
    name: 'JWT Decoder Online',
    shortDescription: 'Decodifica JWT y visualiza header, payload y firma con JSON legible, claims destacadas y conversión de fechas.',
    primaryKeyword: 'jwt decoder online',
    secondaryKeywords: ['decodificar jwt', 'ver payload jwt', 'inspector jwt', 'claims jwt', 'jwt exp iat nbf'],
    searchIntent: 'Developers y equipos técnicos que necesitan inspeccionar tokens JWT para pruebas y debug de autenticación.',
    seoTitle: 'JWT Decoder Online | Header, Payload y Signature',
    seoDescription: 'Pega un JWT y revisa header, payload y firma con JSON formateado y lectura de claims comunes.',
    h1: 'JWT Decoder Online para Inspeccionar Claims',
    intro: 'Decodifica JWT en el navegador y analiza claims comunes con mensajes claros para debugging rápido.',
    contentBlocks: [
      {
        title: 'Que hace este decoder JWT',
        paragraphs: [
          'Un JWT tiene tres partes separadas por puntos. Esta herramienta separa header, payload y signature, y formatea header/payload para lectura inmediata.',
          'Es útil para validar integraciones, sesiones y respuestas de API cuando necesitas inspeccionar el token sin instalar software.',
        ],
      },
      {
        title: 'Claims comunes y fechas legibles',
        paragraphs: [
          'Campos como exp, iat y nbf suelen estar en timestamp Unix. La herramienta muestra fecha legible local y UTC para facilitar la revisión.',
          'También destacamos iss, aud, sub y role para apoyar la verificación manual de contexto.',
        ],
      },
      {
        title: 'Limites y privacidad',
        paragraphs: [
          'Decodificar no significa validar firma. Un token decodificado no es automáticamente seguro o autentico.',
          'El procesamiento se realiza localmente en tu navegador por defecto.',
        ],
      },
    ],
    faq: [
      { question: '¿Esta herramienta valida la firma del JWT?', answer: 'No. Solo decodifica y muestra las partes del token.' },
      { question: '¿Puedo ver si el token expiro?', answer: 'Sí. Cuando existe exp mostramos fecha y estado de expiración.' },
      { question: '¿Se envían mis datos al servidor?', answer: 'No por defecto. El procesamiento ocurre localmente en el navegador.' },
      { question: '¿Funciona en celular?', answer: 'Sí. La interfaz es responsiva.' },
    ],
  },
  zh: {
    name: 'JWT 在线解码器',
    shortDescription: '在线解码 JWT，查看 Header、Payload 和 Signature，以可读 JSON 检查常见声明与时间戳。',
    primaryKeyword: 'JWT 在线解码',
    secondaryKeywords: ['JWT 解码器', 'JWT Payload 查看器', 'JWT Token 检查工具', 'JWT 过期时间查看', 'JWT 调试工具'],
    searchIntent: '需要检查 JWT 内容、调试 API 身份验证或排查会话问题的开发者。',
    seoTitle: 'JWT 在线解码器 | 查看 Header、Payload 和 Signature',
    seoDescription: '粘贴 JWT 即可查看 Header、Payload、Signature 和 exp、iat、nbf、iss、aud、sub 等常见声明。内容仅在浏览器本地解码。',
    h1: 'JWT 在线解码：检查 Header、Payload 和声明',
    intro: '在浏览器中解码 JWT，查看格式化后的 JSON、常见声明和过期时间，并检查令牌格式是否有效。',
    contentBlocks: [
      {
        title: 'JWT 解码器的用途',
        paragraphs: [
          'JWT 通常由 Header、Payload 和 Signature 三部分组成，并以点号分隔。此工具会拆分令牌，将 Header 和 Payload 格式化为便于阅读的 JSON，并显示签名部分。',
          '在调试 API、身份验证和会话集成时，你可以快速检查令牌中包含哪些声明，而无需安装额外软件。',
        ],
      },
      {
        title: '将 exp、iat 和 nbf 转换为可读时间',
        paragraphs: [
          'JWT 中的 exp、iat 和 nbf 等声明通常以 Unix 时间戳保存。工具会将这些值转换为本地时间和 UTC 时间，帮助你快速核对令牌的有效期。',
          'iss、aud、sub 和 role 等常见声明也会单独显示，便于调试时检查签发者、受众、主题和权限信息。',
        ],
      },
      {
        title: '验证限制与安全说明',
        paragraphs: [
          '解码不等于验证签名。能够解码的 JWT 并不一定可信；请在后端或其他可信环境中验证签名，不要仅凭解码结果授权操作。',
          '默认情况下，令牌只在浏览器本地处理，不会发送到工具服务器。避免在公共或不可信的设备上粘贴敏感令牌。',
        ],
      },
    ],
    faq: [
      { question: '这个工具会验证 JWT 签名吗？', answer: '不会。它只解码并显示令牌各部分，不会验证签名。请在后端或可信环境中执行签名验证。' },
      { question: '可以检查 JWT 是否过期吗？', answer: '可以。如果令牌包含 exp 声明，工具会显示对应时间以及令牌是否已过期。' },
      { question: '令牌内容会发送到服务器吗？', answer: '默认不会。解码在浏览器本地完成，令牌内容不会发送到工具服务器。' },
      { question: '可以在手机上使用吗？', answer: '可以。页面布局适配手机屏幕，可直接在移动浏览器中解码 JWT。' },
    ],
  },
};

export const getJwtDecoderContent = (locale: AppLocale): JwtDecoderLocaleContent =>
  pickLocale(contentByLocale, locale) ?? contentByLocale['pt-br'];

export const jwtDecoderIntro = contentByLocale['pt-br'].intro;
export const jwtDecoderContentBlocks = contentByLocale['pt-br'].contentBlocks;
export const jwtDecoderFaq = contentByLocale['pt-br'].faq;
