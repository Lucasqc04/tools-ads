import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import type { ToolTranslation } from '@/data/i18n/tool-translations';

const content: Localized< ToolTranslation> = {
  'pt-br': {
    name: 'Testador de Webhook e Capturador de Requisições',
    shortDescription: 'Crie uma URL temporária para receber webhooks, inspecione headers, query e body e teste respostas HTTP em um painel ao vivo.',
    primaryKeyword: 'testador de webhook online',
    secondaryKeywords: ['capturar webhook para testes', 'inspecionar requisição HTTP', 'endpoint temporário para webhook', 'testar integração de webhook'],
    searchIntent: 'Desenvolvedores e equipes de QA que precisam inspecionar chamadas HTTP de uma integração antes de apontá-la para um endpoint definitivo.',
    seoTitle: 'Testador de Webhook Online | Capturar e Inspecionar Requisições',
    seoDescription: 'Crie um endpoint temporário para receber webhooks. Inspecione método, URL, query, headers e body, configure a resposta e veja as chamadas em tempo real.',
    h1: 'Testador de Webhook Online para Capturar Requisições',
    intro: 'Gere uma URL temporária, envie uma chamada de teste e veja método, caminho, query, headers e body em um painel com atualização manual. Ajuste a resposta HTTP para validar o fluxo da integração.',
    contentBlocks: [
      {
        title: 'Como receber e inspecionar um webhook',
        paragraphs: [
          'Crie um endpoint e copie a URL exibida para a configuração de webhook do serviço que você está integrando. Também é possível enviar uma chamada manual com curl, Postman, Insomnia ou com o próprio código da aplicação. Quando o servidor chamar a URL, a requisição aparecerá no painel sem precisar configurar um servidor local acessível pela internet.',
          'Selecione cada chamada para consultar método HTTP, caminho, parâmetros da URL, headers, tipo e tamanho do conteúdo e body original. Use Atualizar para buscar novas chamadas e aguarde 10 segundos entre atualizações. É útil para verificar o formato real dos eventos antes de escrever o parser ou conectar a integração ao ambiente de desenvolvimento.',
        ],
      },
      {
        title: 'Teste status e corpo da resposta',
        paragraphs: [
          'Alguns provedores só consideram o webhook entregue quando recebem uma resposta dentro de um prazo curto. Você pode configurar o status HTTP, o tipo de conteúdo e o texto retornado pelo endpoint para reproduzir o comportamento esperado pelo seu sistema. A resposta inicial é 200 com um JSON simples de confirmação.',
          'Use uma resposta JSON válida para testar integrações que leem o retorno, ou texto puro para conferir o tratamento de uma resposta simples. Alterações são aplicadas às próximas chamadas. Chamadas GET, POST, PUT, PATCH, DELETE e HEAD são aceitas, inclusive de páginas web com preflight CORS.',
        ],
      },
      {
        title: 'Retenção e limites do endpoint temporário',
        paragraphs: [
          'Escolha uma retenção de 1, 3 ou 6 horas. As requisições são guardadas temporariamente no Redis e removidas quando o endpoint expira; você também pode apagar os dados ou encerrar o endpoint antes. Cada endpoint aceita até 50 chamadas, com body de até 64 KB por chamada e até 1 MB de conteúdo armazenado no total.',
          'A URL de recebimento é pública enquanto estiver ativa: qualquer pessoa que a conheça pode enviar chamadas e consumir os limites. O identificador é aleatório e difícil de adivinhar, mas não substitui autenticação na sua aplicação. Não use o endpoint para dados de produção, credenciais ou informações pessoais sensíveis.',
        ],
      },
      {
        title: 'Privacidade e detalhes capturados',
        paragraphs: [
          'O conteúdo recebido é enviado ao servidor do site e armazenado no Redis até a expiração. Por padrão, valores de headers como Authorization, cookies, tokens, chaves e assinaturas aparecem mascarados; headers de IP encaminhado e cookies são omitidos. Você pode desativar a máscara para depuração controlada, sabendo que valores sensíveis passarão a ficar visíveis no painel.',
          'Bodies textuais e binários são guardados como bytes e podem ser consultados durante a retenção. Parâmetros de query com nomes típicos de credenciais são mascarados automaticamente. Corpos maiores que o limite não são armazenados. As chamadas não são encaminhadas para outro servidor nem executam o conteúdo recebido.',
        ],
      },
    ],
    faq: [
      { question: 'Como encontro a URL para cadastrar no serviço que envia o webhook?', answer: 'Crie um endpoint no painel e copie a URL de recebimento. Cole essa URL na configuração de webhook do provedor ou use-a no seu cliente HTTP de teste.' },
      { question: 'Quais partes da requisição consigo ver?', answer: 'O painel mostra método, URL e caminho, parâmetros de query, headers, horário, tipo e tamanho do body e o conteúdo recebido. Valores sensíveis em query e headers são mascarados por padrão.' },
      { question: 'Quanto tempo as chamadas ficam salvas?', answer: 'Você escolhe 1, 3 ou 6 horas ao criar o endpoint. Os dados expiram junto com ele e também podem ser apagados manualmente antes.' },
      { question: 'A URL é privada?', answer: 'A URL é pública para receber chamadas enquanto estiver ativa. Somente o navegador que criou o endpoint pode consultar ou apagar as requisições, por meio de um cookie protegido. Não use para receber dados de produção.' },
      { question: 'Posso testar webhooks enviados por uma página web?', answer: 'Sim. O endpoint permite CORS e responde ao preflight do navegador. Ele aceita chamadas GET, POST, PUT, PATCH, DELETE e HEAD.' },
    ],
  },
  en: {
    name: 'Webhook Tester and Request Inspector',
    shortDescription: 'Create a temporary URL for webhooks, inspect headers, query and body, and test HTTP responses in a live panel.',
    primaryKeyword: 'online webhook tester',
    secondaryKeywords: ['capture webhook requests', 'inspect HTTP request online', 'temporary webhook endpoint', 'test webhook integration'],
    searchIntent: 'Developers and QA teams inspecting integration requests before connecting a provider to a permanent endpoint.',
    seoTitle: 'Online Webhook Tester | Capture and Inspect Requests',
    seoDescription: 'Create a temporary endpoint for webhooks. Inspect method, URL, query, headers and body, configure the response, and watch requests arrive live.',
    h1: 'Online Webhook Tester for Capturing Requests',
    intro: 'Create a temporary URL, send a test call, and inspect its method, path, query, headers and body in a panel with manual refresh. Configure the HTTP response to validate an integration flow.',
    contentBlocks: [
      { title: 'Receive and inspect a webhook', paragraphs: ['Create an endpoint and copy its URL into the webhook settings of the service you are integrating. You can also send a request manually with curl, Postman, Insomnia, or your application code. The call appears in the panel without exposing a local development server to the internet.', 'Select a request to review its HTTP method, path, query parameters, headers, content type and size, and original body. Use Refresh to check for new requests, waiting 10 seconds between updates. This helps you check real event formats before writing a parser or connecting an integration to a development environment.'] },
      { title: 'Test the response status and body', paragraphs: ['Some providers mark a webhook as delivered only after receiving a response within a short timeout. Configure the HTTP status, content type, and response text to reproduce what your application should return. The initial response is status 200 with a small confirmation JSON.', 'Use valid JSON to test integrations that read the response, or plain text to check a simple response flow. Changes apply to future calls. GET, POST, PUT, PATCH, DELETE and HEAD are accepted, including browser requests that use a CORS preflight.'] },
      { title: 'Temporary endpoint retention and limits', paragraphs: ['Choose a retention period of 1, 3, or 6 hours. Requests are stored temporarily in Redis and removed when the endpoint expires; you can also clear the data or close the endpoint early. Each endpoint accepts up to 50 calls, with a 64 KB body limit per call and 1 MB of stored body data in total.', 'The receiver URL is public while active: anyone who knows it can send requests and use its limits. Its random identifier is difficult to guess, but it does not replace authentication in your application. Do not use this endpoint for production data, credentials, or sensitive personal information.'] },
      { title: 'Privacy and captured details', paragraphs: ['Incoming content is sent to the site server and stored in Redis until it expires. Authorization, cookie, token, key and signature header values are masked by default; forwarded-IP and cookie headers are omitted. You can turn off masking for controlled debugging, knowing that sensitive values will then be visible in the panel.', 'Text and binary bodies are kept as bytes and can be inspected during the retention period. Query parameters with credential-like names are masked automatically. Bodies over the size limit are not stored. Requests are not forwarded to another server, and received content is never executed.'] },
    ],
    faq: [
      { question: 'Where do I find the URL for my webhook provider?', answer: 'Create an endpoint in the panel and copy its receiver URL into your provider webhook settings or HTTP test client.' },
      { question: 'Which parts of a request can I inspect?', answer: 'The panel shows the method, URL and path, query parameters, headers, timestamp, body type and size, and received content. Sensitive query and header values are masked by default.' },
      { question: 'How long are requests stored?', answer: 'Choose 1, 3, or 6 hours when creating an endpoint. Data expires with the endpoint and can also be cleared manually.' },
      { question: 'Is the receiver URL private?', answer: 'The URL is public for receiving requests while active. Only the browser that created the endpoint can inspect or delete requests through a protected cookie. Do not use it for production data.' },
      { question: 'Can I test webhooks sent from a browser page?', answer: 'Yes. The endpoint supports CORS and browser preflight requests. It accepts GET, POST, PUT, PATCH, DELETE and HEAD.' },
    ],
  },
  es: {
    name: 'Probador de Webhooks e Inspector de Solicitudes',
    shortDescription: 'Crea una URL temporal para webhooks, inspecciona headers, query y body, y prueba respuestas HTTP en un panel en vivo.',
    primaryKeyword: 'probador de webhooks online',
    secondaryKeywords: ['capturar solicitudes webhook', 'inspector de solicitudes HTTP', 'endpoint temporal para webhook', 'probar integración webhook'],
    searchIntent: 'Desarrolladores y equipos de QA que inspeccionan llamadas de una integración antes de conectarla a un endpoint definitivo.',
    seoTitle: 'Probador de Webhooks Online | Capturar e Inspeccionar Solicitudes',
    seoDescription: 'Crea un endpoint temporal para recibir webhooks. Inspecciona método, URL, query, headers y body, configura la respuesta y observa las llamadas en vivo.',
    h1: 'Probador de Webhooks Online para Capturar Solicitudes',
    intro: 'Crea una URL temporal, envía una llamada de prueba e inspecciona método, ruta, query, headers y body en un panel con actualización manual. Configura la respuesta HTTP para validar la integración.',
    contentBlocks: [
      { title: 'Recibe e inspecciona un webhook', paragraphs: ['Crea un endpoint y copia su URL en la configuración de webhooks del servicio que estás integrando. También puedes enviar una llamada manual con curl, Postman, Insomnia o el código de tu aplicación. La solicitud aparece en el panel sin exponer un servidor local a Internet.', 'Selecciona una llamada para revisar método HTTP, ruta, parámetros query, headers, tipo y tamaño del contenido y body original. Usa Actualizar para buscar nuevas solicitudes y espera 10 segundos entre actualizaciones. Así puedes comprobar el formato real de los eventos antes de escribir un parser o conectar la integración al entorno de desarrollo.'] },
      { title: 'Prueba el estado y el cuerpo de respuesta', paragraphs: ['Algunos proveedores solo consideran entregado un webhook cuando reciben una respuesta dentro de un plazo corto. Configura el estado HTTP, el tipo de contenido y el texto de respuesta para reproducir lo que debería devolver tu aplicación. La respuesta inicial usa estado 200 y un JSON de confirmación.', 'Usa JSON válido para probar integraciones que leen la respuesta o texto plano para revisar un flujo sencillo. Los cambios se aplican a las siguientes llamadas. Se aceptan GET, POST, PUT, PATCH, DELETE y HEAD, incluidas solicitudes de navegador con preflight CORS.'] },
      { title: 'Retención y límites del endpoint temporal', paragraphs: ['Elige una retención de 1, 3 o 6 horas. Las solicitudes se guardan temporalmente en Redis y se eliminan al caducar el endpoint; también puedes borrar los datos o cerrarlo antes. Cada endpoint acepta hasta 50 llamadas, con un body máximo de 64 KB por llamada y 1 MB de datos guardados en total.', 'La URL receptora es pública mientras esté activa: cualquiera que la conozca puede enviar llamadas y consumir sus límites. Su identificador aleatorio es difícil de adivinar, pero no reemplaza la autenticación de tu aplicación. No la uses para datos de producción, credenciales ni información personal sensible.'] },
      { title: 'Privacidad y detalles capturados', paragraphs: ['El contenido recibido se envía al servidor del sitio y se guarda en Redis hasta su vencimiento. Los valores de headers Authorization, cookies, tokens, claves y firmas se ocultan por defecto; se omiten headers de IP reenviada y cookies. Puedes desactivar la máscara para depuración controlada, sabiendo que esos valores serán visibles en el panel.', 'Los bodies de texto y binarios se guardan como bytes y se pueden consultar durante la retención. Los parámetros query con nombres típicos de credenciales se ocultan automáticamente. Los bodies que superan el límite no se guardan. Las llamadas no se reenvían a otro servidor y el contenido recibido nunca se ejecuta.'] },
    ],
    faq: [
      { question: '¿Dónde encuentro la URL para mi proveedor de webhooks?', answer: 'Crea un endpoint en el panel y copia su URL receptora en la configuración de webhooks del proveedor o en tu cliente HTTP.' },
      { question: '¿Qué partes de la solicitud puedo ver?', answer: 'El panel muestra método, URL y ruta, parámetros query, headers, fecha, tipo y tamaño del body y el contenido recibido. Los valores sensibles de query y headers se ocultan por defecto.' },
      { question: '¿Cuánto tiempo se guardan las solicitudes?', answer: 'Elige 1, 3 o 6 horas al crear el endpoint. Los datos vencen con él y también se pueden borrar manualmente.' },
      { question: '¿La URL receptora es privada?', answer: 'La URL es pública para recibir llamadas mientras esté activa. Solo el navegador que creó el endpoint puede consultar o borrar las solicitudes mediante una cookie protegida. No la uses con datos de producción.' },
      { question: '¿Puedo probar webhooks enviados desde una página web?', answer: 'Sí. El endpoint permite CORS y responde al preflight del navegador. Acepta GET, POST, PUT, PATCH, DELETE y HEAD.' },
    ],
  },
  zh: {
    name: 'Webhook 测试器与请求检查器',
    shortDescription: '创建临时 Webhook URL，在实时面板中查看 headers、query、body 并测试 HTTP 响应。',
    primaryKeyword: '在线 webhook 测试器',
    secondaryKeywords: ['捕获 webhook 请求', 'HTTP 请求检查器', '临时 webhook 端点', '测试 webhook 集成'],
    searchIntent: '开发者和 QA 团队在接入正式端点前检查集成请求。',
    seoTitle: '在线 Webhook 测试器 | 捕获并检查请求',
    seoDescription: '创建临时端点接收 Webhook。检查方法、URL、query、headers 和 body，设置响应并实时查看请求。',
    h1: '在线 Webhook 测试器：捕获并检查请求',
    intro: '创建临时 URL 并发送测试请求，在手动刷新的面板中查看方法、路径、query、headers 和 body。配置 HTTP 响应以验证集成流程。',
    contentBlocks: [
      { title: '接收并检查 Webhook', paragraphs: ['创建端点后，将显示的 URL 复制到集成服务的 Webhook 设置中。也可以使用 curl、Postman、Insomnia 或应用代码手动发送请求。请求会出现在面板中，无需将本地开发服务器暴露到互联网。', '选择请求即可查看 HTTP 方法、路径、query 参数、headers、内容类型和大小以及原始 body。点击“刷新”查看新请求，每次刷新间隔至少 10 秒，帮助你在编写解析器或连接开发环境前检查真实事件格式。'] },
      { title: '测试响应状态和内容', paragraphs: ['一些服务要求在较短时间内收到响应才会认为 Webhook 已送达。你可以设置 HTTP 状态码、内容类型和响应文本，以模拟应用应返回的结果。默认响应为状态 200 和简单的确认 JSON。', '使用有效 JSON 测试会读取响应的集成，或使用纯文本检查简单流程。更改会应用于之后的请求。支持 GET、POST、PUT、PATCH、DELETE 和 HEAD，也支持浏览器 CORS 预检请求。'] },
      { title: '临时端点的保留时间和限制', paragraphs: ['可以选择保留 1、3 或 6 小时。请求会临时保存在 Redis 中，并在端点过期时删除；你也可以提前清空数据或关闭端点。每个端点最多接收 50 次调用，每个 body 最大 64 KB，存储内容总量最多 1 MB。', '端点运行期间接收 URL 是公开的：知道 URL 的人都可以发送请求并消耗限制。随机标识难以猜测，但不能替代应用自身的身份验证。请勿用它接收生产数据、凭据或敏感个人信息。'] },
      { title: '隐私和捕获的详情', paragraphs: ['收到的内容会发送到网站服务器，并保存在 Redis 中直至过期。Authorization、cookie、token、key 和签名等 headers 默认会隐藏；转发 IP 和 cookie headers 会被省略。你可以在受控调试时关闭隐藏，但敏感值会显示在面板中。', '文本和二进制 body 会以字节形式保存，并可在保留期内查看。名称像凭据的 query 参数会自动隐藏。超出大小限制的 body 不会保存。请求不会转发到其他服务器，收到的内容也不会执行。'] },
    ],
    faq: [
      { question: '在哪里找到要填入 Webhook 服务的 URL？', answer: '在面板中创建端点，然后将接收 URL 复制到服务提供商的 Webhook 设置或 HTTP 测试客户端中。' },
      { question: '可以查看请求的哪些内容？', answer: '面板显示方法、URL 和路径、query 参数、headers、时间、body 类型和大小以及收到的内容。敏感 query 和 header 值默认隐藏。' },
      { question: '请求会保存多久？', answer: '创建端点时可选择 1、3 或 6 小时。数据会随端点过期，也可以手动提前清除。' },
      { question: '接收 URL 是私有的吗？', answer: '端点运行期间 URL 是公开的。只有创建端点的浏览器能通过受保护的 cookie 查看或删除请求。请勿用于生产数据。' },
      { question: '可以测试网页发送的 Webhook 吗？', answer: '可以。端点允许 CORS 并响应浏览器预检请求，支持 GET、POST、PUT、PATCH、DELETE 和 HEAD。' },
    ],
  },
};

export const getWebhookInspectorContent = (locale: AppLocale): ToolTranslation => pickLocale(content, locale);
