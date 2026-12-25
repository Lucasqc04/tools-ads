import type { ReactNode } from 'react';
import { ToolViewTracker } from '@/components/analytics/tool-view-tracker';
import { Container } from '@/components/layout/container';
import { Breadcrumbs } from '@/components/shared/breadcrumbs';
import { ContentBlocks } from '@/components/shared/content-blocks';
import { Faq } from '@/components/shared/faq';
import { RelatedTools } from '@/components/shared/related-tools';
import { TrustNote } from '@/components/shared/trust-note';
import { ZhTranslationNotice } from '@/components/shared/zh-translation-notice';
import { HubLinks } from '@/components/tools/hub-links';
import { ToolAliasLinks } from '@/components/tools/tool-alias-links';
import { ToolPageExperience } from '@/components/tools/tool-page-experience';
import { getHubLinkGroup } from '@/data/hub-links';
import {
  getRelatedToolAliasPages,
  toLocalizedToolAliasLink,
} from '@/data/tool-alias-pages';
import { localizePath, type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionary';
import { getLocalizedToolBySlug } from '@/data/tools-registry';
import type { ToolDefinition } from '@/types/tool';

type ToolPageShellProps = {
  tool: ToolDefinition;
  relatedTools: ToolDefinition[];
  toolUi: ReactNode;
  beforeToolSection?: ReactNode;
  afterToolSection?: ReactNode;
  afterContentSection?: ReactNode;
  locale?: AppLocale;
  enableFocusMode?: boolean;
};

export function ToolPageShell({
  tool,
  relatedTools,
  toolUi,
  beforeToolSection,
  afterToolSection,
  afterContentSection,
  locale = 'pt-br',
  enableFocusMode,
}: ToolPageShellProps) {
  const dictionary = getDictionary(locale);
  const toolsPrefix = `/${locale}/tools/`;
  const toolPathRemainder = tool.canonicalPath.startsWith(toolsPrefix)
    ? tool.canonicalPath.slice(toolsPrefix.length)
    : '';
  const isCanonicalToolRoute = Boolean(toolPathRemainder) && !toolPathRemainder.includes('/');
  const intentLinks = isCanonicalToolRoute && !afterToolSection
    ? getRelatedToolAliasPages(tool.slug, '', locale, 2).map((page) =>
        toLocalizedToolAliasLink(page, locale),
      )
    : [];

  const hubLinkGroup = isCanonicalToolRoute ? getHubLinkGroup(tool.slug, locale) : null;
  // Landing pages point back to the tool they belong to.
  const parentTool = isCanonicalToolRoute ? undefined : getLocalizedToolBySlug(locale, tool.slug);

  const intentSectionCopy: Localized< { title: string; description: string }> = {
    'pt-br': {
      title: 'Tarefas específicas com esta ferramenta',
      description: 'Atalhos para usos frequentes com o mesmo fluxo completo.',
    },
    en: {
      title: 'Specific tasks with this tool',
      description: 'Shortcuts to common tasks using the same complete workflow.',
    },
    es: {
      title: 'Tareas específicas con esta herramienta',
      description: 'Atajos para usos frecuentes con el mismo flujo completo.',
    },
    zh: {
      title: '使用该工具的具体任务',
      description: '常见用途的快捷入口，使用同一个工具。',
    },
    fr: {
      title: 'Tâches précises avec cet outil',
      description: 'Raccourcis vers les usages courants, avec le même outil complet.',
    },
  };
  const trustNoteByToolId: Partial<Record<string, Localized< { title: string; text: string }>>> = {
    'video-downloader': {
      'pt-br': {
        title: 'Privacidade da mídia',
        text: 'O link é enviado ao servidor para localizar ou identificar a mídia. Nos links do X, o número do post é consultado nos serviços públicos FxTwitter ou vxTwitter. O arquivo é obtido diretamente da plataforma ou do endereço de origem, não é armazenado pelo site e não é incluído nos eventos de análise.',
      },
      en: {
        title: 'Media privacy',
        text: 'The link is sent to the server to locate or identify media. For X links, the post number is looked up through the public services FxTwitter or vxTwitter. The file is retrieved directly from the platform or source address, is not stored by the site and is not included in analytics events.',
      },
      es: {
        title: 'Privacidad del contenido',
        text: 'El enlace se envía al servidor para localizar o identificar el contenido. En los enlaces de X, el número de la publicación se consulta en los servicios públicos FxTwitter o vxTwitter. El archivo se obtiene directamente de la plataforma o dirección de origen, el sitio no lo almacena ni lo incluye en los eventos de análisis.',
      },
      zh: {
        title: '媒体隐私',
        text: '链接会发送到服务器，用于查找或识别媒体。对于 X 链接，帖子编号会通过公共服务 FxTwitter 或 vxTwitter 查询。文件直接从平台或来源地址获取，网站不会保存，也不会写入统计事件。',
      },
      fr: {
        title: 'Confidentialité des médias',
        text: 'Le lien est envoyé au serveur pour localiser ou identifier le média. Pour les liens X, le numéro du post est recherché via les services publics FxTwitter ou vxTwitter. Le fichier est récupéré directement depuis la plateforme ou l’adresse d’origine ; il n’est ni conservé par le site ni inclus dans les mesures d’audience.',
      },
    },
    'celular-como-webcam': {
      'pt-br': {
        title: 'Privacidade da câmera',
        text: 'O servidor troca apenas mensagens temporárias para conectar o celular ao computador; vídeo e áudio seguem entre os navegadores e não são gravados. Os dados de pareamento expiram automaticamente. Em conexões diretas, os aparelhos podem conhecer o endereço IP um do outro.',
      },
      en: {
        title: 'Camera privacy',
        text: 'The server exchanges only temporary messages to connect your phone and computer; video and audio travel between browsers and are not recorded. Pairing data expires automatically. With a direct connection, devices may learn each other’s IP address.',
      },
      es: {
        title: 'Privacidad de la cámara',
        text: 'El servidor intercambia solo mensajes temporales para conectar el celular y la computadora; el video y el audio viajan entre los navegadores y no se graban. Los datos de emparejamiento vencen automáticamente. En una conexión directa, los dispositivos pueden conocer la dirección IP del otro.',
      },
      zh: {
        title: '摄像头隐私',
        text: '服务器只交换用于连接手机和电脑的临时消息；视频和音频在浏览器之间传输，不会被录制。配对数据会自动过期。直连时，设备可能会获知彼此的 IP 地址。',
      },
    },
    'instagram-post-simulator': {
      'pt-br': {
        title: 'Privacidade e simulação',
        text: 'Fotos e vídeos são lidos e processados apenas no seu navegador e não são enviados aos servidores do site. Esta ferramenta não publica nada no Instagram nem se conecta à API da plataforma. Não é oficial nem afiliada à Meta.',
      },
      en: {
        title: 'Privacy and simulation',
        text: 'Photos and videos are read and processed only in your browser and are not sent to the site servers. This tool publishes nothing to Instagram and does not connect to the platform API. It is not official and is not affiliated with Meta.',
      },
      es: {
        title: 'Privacidad y simulación',
        text: 'Las fotos y los videos se leen y procesan solo en tu navegador y no se envían a los servidores del sitio. Esta herramienta no publica nada en Instagram ni se conecta a la API de la plataforma. No es oficial ni está afiliada a Meta.',
      },
      zh: {
        title: '隐私与模拟说明',
        text: '照片和视频只在你的浏览器中读取和处理，不会发送到网站服务器。本工具不会在 Instagram 上发布任何内容，也不连接其 API。本工具并非官方产品，与 Meta 无关。',
      },
    },
    'zpl-label-editor': {
      'pt-br': {
        title: 'Privacidade e renderização de etiquetas',
        text: 'O lote e o rascunho ficam neste navegador. Para obter preview e PDF compatíveis com ZPL, a etiqueta em processamento é enviada ao renderizador; o conteúdo das etiquetas não é incluído nos eventos de análise.',
      },
      en: {
        title: 'Privacy and label rendering',
        text: 'The batch and draft stay in this browser. To produce ZPL-compatible previews and PDFs, the label being processed is sent to the renderer; label content is not included in analytics events.',
      },
      es: {
        title: 'Privacidad y renderización de etiquetas',
        text: 'El lote y borrador permanecen en este navegador. Para generar previews y PDF compatibles con ZPL, la etiqueta en proceso se envía al renderizador; el contenido no se incluye en eventos analíticos.',
      },
      zh: {
        title: '隐私与标签渲染',
        text: '批次和草稿保存在此浏览器中。为生成兼容 ZPL 的预览和 PDF，正在处理的标签会发送到渲染服务；标签内容不会写入统计事件。',
      },
    },
    'image-converter': {
      'pt-br': {
        title: 'Privacidade e conversão de imagem',
        text: 'As imagens são processadas no navegador e não são enviadas ao servidor. Arquivos HEIC ou HEIF só podem ser convertidos se o navegador conseguir abri-los.',
      },
      en: {
        title: 'Privacy and image conversion',
        text: 'Images are processed in your browser and are not sent to the server. HEIC or HEIF files can only be converted if your browser can open them.',
      },
      es: {
        title: 'Privacidad y conversión de imágenes',
        text: 'Las imágenes se procesan en el navegador y no se envían al servidor. Los archivos HEIC o HEIF solo se pueden convertir si el navegador puede abrirlos.',
      },
      zh: {
        title: '图片转换与隐私',
        text: '图像在浏览器中处理，不会发送到服务器。只有浏览器能够打开 HEIC 或 HEIF 文件时，才能转换这些格式。',
      },
    },
    'video-compression': {
      'pt-br': {
        title: 'Privacidade e compressão de vídeo',
        text: 'Os vídeos são processados no navegador e não são enviados ao servidor. O tempo de processamento depende do tamanho do arquivo e do aparelho.',
      },
      en: {
        title: 'Privacy and video compression',
        text: 'Videos are processed in your browser and are not sent to the server. Processing time depends on the file size and your device.',
      },
      es: {
        title: 'Privacidad y compresión de video',
        text: 'Los videos se procesan en el navegador y no se envían al servidor. El tiempo de procesamiento depende del tamaño del archivo y del dispositivo.',
      },
      zh: {
        title: '视频压缩与隐私',
        text: '视频在浏览器中处理，不会发送到服务器。处理时间取决于文件大小和设备性能。',
      },
    },
    'open-graph-preview': {
      'pt-br': {
        title: 'Privacidade e análise de links',
        text: 'A URL informada é enviada ao servidor do site, que busca a página e seus metadados. Ações de copiar ou baixar imagens também podem buscar o arquivo indicado pela página. Use apenas URLs que você tenha autorização para consultar.',
      },
      en: {
        title: 'Privacy and link inspection',
        text: 'The URL you enter is sent to the site server, which fetches the page and its metadata. Copying or downloading images may also fetch the asset referenced by the page. Only use URLs you are authorized to inspect.',
      },
      es: {
        title: 'Privacidad y análisis de enlaces',
        text: 'La URL que ingresas se envía al servidor del sitio, que obtiene la página y sus metadatos. Al copiar o descargar imágenes también se puede solicitar el archivo indicado por la página. Usa solo URLs que tengas autorización para consultar.',
      },
      zh: {
        title: '链接分析与隐私',
        text: '你输入的网址会发送到网站服务器,以获取网页和元数据。复制或下载图片时,服务器也可能获取网页引用的资源。请仅检查你有权访问的网址。',
      },
    },
    'email-temporario': {
      'pt-br': {
        title: 'Privacidade do e-mail temporário',
        text: 'O endereço e as mensagens da caixa temporária são processados no servidor e ficam armazenados até a expiração configurada ou a exclusão manual. O token de acesso fica salvo neste navegador. Não use a caixa para mensagens confidenciais, senhas ou recuperação de contas.',
      },
      en: {
        title: 'Temporary email privacy',
        text: 'The temporary inbox address and messages are processed on the server and stored until the configured expiry or manual deletion. The access token is saved in this browser. Do not use this inbox for confidential messages, passwords, or account recovery.',
      },
      es: {
        title: 'Privacidad del correo temporal',
        text: 'La dirección y los mensajes de la bandeja temporal se procesan en el servidor y se guardan hasta el vencimiento configurado o su eliminación manual. El token de acceso se guarda en este navegador. No uses esta bandeja para mensajes confidenciales, contraseñas ni recuperación de cuentas.',
      },
      zh: {
        title: '临时邮箱隐私',
        text: '临时邮箱地址和邮件在服务器上处理,并保存至设定的过期时间或手动删除。访问令牌保存在此浏览器中。请勿用此邮箱接收机密邮件、密码或账户恢复信息。',
      },
    },
    'webhook-inspector': {
      'pt-br': {
        title: 'Privacidade das chamadas capturadas',
        text: 'As requisições e seus bodies são enviados ao servidor e ficam no Redis até a expiração escolhida (1, 3 ou 6 horas) ou a exclusão manual. Headers sensíveis e parâmetros de query com nomes típicos de credenciais são mascarados por padrão; cookies e headers de IP são omitidos. O endpoint é público para receber chamadas. Não envie dados de produção ou credenciais.',
      },
      en: {
        title: 'Privacy of captured requests',
        text: 'Requests and their bodies are sent to the server and stored in Redis until the selected expiry (1, 3, or 6 hours) or manual deletion. Sensitive headers and query parameters with credential-like names are masked by default; cookies and IP headers are omitted. The receiver endpoint is public. Do not send production data or credentials.',
      },
      es: {
        title: 'Privacidad de las llamadas capturadas',
        text: 'Las solicitudes y sus bodies se envían al servidor y se guardan en Redis hasta el vencimiento elegido (1, 3 o 6 horas) o el borrado manual. Los headers sensibles y los parámetros query con nombres de credenciales se ocultan por defecto; se omiten cookies y headers de IP. El endpoint es público para recibir llamadas. No envíes datos de producción ni credenciales.',
      },
      zh: {
        title: '捕获请求的隐私',
        text: '请求及其 body 会发送到服务器，并保存在 Redis 中，直至所选保留期（1、3 或 6 小时）结束或手动删除。敏感 headers 和名称类似凭据的 query 参数默认隐藏；cookie 和 IP headers 会省略。接收端点是公开的，请勿发送生产数据或凭据。',
      },
    },
  };
  const toolTrustNote = trustNoteByToolId[tool.id];
  const trustNote = toolTrustNote ? pickLocale(toolTrustNote, locale) : {
    title: dictionary.toolShell.trustTitle,
    text: dictionary.toolShell.trustText,
  };
  const shouldEnableFocusMode = enableFocusMode ?? tool.id !== 'descobrir-ip-publico';

  return (
    <Container className="py-5 md:py-8">
      <ToolViewTracker toolId={tool.id} locale={locale} />
      <ToolPageExperience
        toolName={tool.name}
        useToolTitle={dictionary.toolShell.useToolTitle}
        expandLabel={dictionary.toolShell.expandTool}
        backLabel={dictionary.toolShell.backToPage}
        enableFocusMode={shouldEnableFocusMode}
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: dictionary.common.home, href: localizePath(locale, '/') },
              { name: dictionary.common.tools, href: localizePath(locale, '/tools') },
              ...(parentTool && parentTool.name !== tool.name
                ? [{ name: parentTool.name, href: parentTool.canonicalPath }]
                : []),
              { name: tool.name },
            ]}
          />
        }
        header={
          <header className="max-w-reading space-y-2">
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl md:text-4xl">{tool.h1}</h1>
            <p className="text-sm leading-6 text-slate-700 md:text-base md:leading-7">{tool.intro}</p>
          </header>
        }
        beforeToolSection={
          <>
            <ZhTranslationNotice locale={locale} toolId={tool.id} />
            {beforeToolSection ? <div className="mt-6 md:mt-8">{beforeToolSection}</div> : null}
          </>
        }
        toolUi={toolUi}
        afterToolSection={afterToolSection}
        supportingContent={
          <>
            {/* Ads temporariamente desativados
            <div className="flex justify-center">
              <MediumRectangleAd />
            </div>
            */}

            <ContentBlocks
              blocks={tool.contentBlocks}
              title={dictionary.toolShell.contentTitle}
            />

            <Faq items={tool.faq} title={dictionary.toolShell.faqTitle} />

            <RelatedTools
              tools={relatedTools.slice(0, intentLinks.length ? 2 : 4)}
              locale={locale}
            />

            <ToolAliasLinks
              title={pickLocale(intentSectionCopy, locale).title}
              description={pickLocale(intentSectionCopy, locale).description}
              links={intentLinks}
            />

            {afterContentSection ? afterContentSection : null}

            {hubLinkGroup ? <HubLinks group={hubLinkGroup} /> : null}

            <TrustNote
              title={trustNote.title}
              text={trustNote.text}
            />
          </>
        }
      />
    </Container>
  );
}
