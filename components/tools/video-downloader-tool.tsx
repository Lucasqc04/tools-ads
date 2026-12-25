'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardPaste, Share2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { VideoDownloaderMediaGallery } from '@/components/tools/video-downloader-media-gallery';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { downloadBlob } from '@/lib/download';
import { formatBytes } from '@/lib/file-size';
import {
  AnalyzeError,
  analyzeVideoUrl,
  buildDownloadFileName,
  downloadableFormats,
  DownloadError,
  downloadMedia,
  estimateSizeBytes,
  formatDuration,
  probeContentLength,
} from '@/lib/video-downloader/client';
import { findUnsupportedPlatform, getPlatformDisplayName, guessPlatformFromText } from '@/lib/video-downloader/platforms';
import type {
  DownloadableVideoContainer,
  ExtractedMediaItem,
  ExtractionNote,
  ExtractionSuccess,
  MediaType,
  VideoFormat,
  VideoPlatformId,
} from '@/lib/video-downloader/types';

type VideoDownloaderToolProps = Readonly<{
  locale?: AppLocale;
  /** Child pages pass their platform so the field shows a matching example. */
  platform?: VideoPlatformId;
  placeholder?: string;
  hint?: string;
}>;

type Status = 'idle' | 'analyzing' | 'ready' | 'downloading' | 'converting' | 'done' | 'error';

type Ui = {
  inputLabel: string;
  defaultPlaceholder: string;
  paste: string;
  analyze: string;
  analyzing: string;
  clear: string;
  shareLink: string;
  linkCopied: string;
  shareFailed: string;
  detected: (name: string) => string;
  unsupportedHint: string;
  unsupportedNamed: (name: string) => string;
  retry: string;
  nextTitle: string;
  nextGif: string;
  nextTrim: string;
  nextCompress: string;
  qualityLabel: string;
  fileFormatLabel: string;
  resolutionLabel: string;
  noAudio: string;
  estimate: (size: string) => string;
  exactSize: (size: string) => string;
  download: (container: string, quality?: string) => string;
  downloadSelected: (count: number) => string;
  selectAllVideos: string;
  clearSelection: string;
  videoNumber: (index: number) => string;
  imageNumber: (index: number) => string;
  selectVideo: (index: number) => string;
  preview: string;
  downloadingItem: (current: number, total: number) => string;
  downloadedSize: (size: string) => string;
  downloadAudio: string;
  openMedia: (type: MediaType) => string;
  openHint: (type: MediaType) => string;
  imageReady: (format: string) => string;
  downloading: string;
  converting: string;
  cancel: string;
  cancelled: string;
  cancelledPartial: (count: number) => string;
  partialDownloadError: (count: number) => string;
  saved: string;
  by: string;
  duration: string;
  corsBlocked: string;
  openFallback: string;
  tooLarge: string;
  downloadFailed: string;
  downloadTimeout: string;
  mediaLinkExpired: string;
  noAudioTrack: string;
  notes: Record<ExtractionNote, string>;
  errors: Record<string, string>;
};

const en: Ui = {
  inputLabel: 'Video or image link',
  defaultPlaceholder: 'Paste a link from X, Pinterest, or a direct video file',
  paste: 'Paste',
  analyze: 'Analyze link',
  analyzing: 'Analyzing...',
  clear: 'Clear',
  shareLink: 'Share link',
  linkCopied: 'Link copied so you can share it.',
  shareFailed: 'Could not share the link. You can copy it from the field above.',
  detected: (name) => `Detected: ${name}`,
  unsupportedNamed: (name) => `${name} links are not supported. This tool works with public X (Twitter) and Pinterest posts, and with direct links to video files.`,
  retry: 'Try again',
  nextTitle: 'Do more with this video',
  nextGif: 'Turn it into a GIF',
  nextTrim: 'Trim it',
  nextCompress: 'Make it smaller',
  unsupportedHint: 'Use a public X or Pinterest post link, or a direct link to a video file.',
  qualityLabel: 'Quality',
  fileFormatLabel: 'File format',
  resolutionLabel: 'Resolution',
  noAudio: 'no audio',
  estimate: (size) => `≈ ${size}`,
  exactSize: (size) => `Size: ${size}`,
  download: (container, quality) => `Download ${container}${quality ? ` (${quality})` : ''}`,
  downloadSelected: (count) => `Download selected (${count})`,
  selectAllVideos: 'Select all videos',
  clearSelection: 'Clear selection',
  videoNumber: (index) => `Video ${index}`,
  imageNumber: (index) => `Image ${index}`,
  selectVideo: (index) => `Select video ${index}`,
  preview: 'Video preview',
  downloadingItem: (current, total) => `Downloading video ${current} of ${total}`,
  downloadedSize: (size) => `Downloaded file size: ${size}`,
  downloadAudio: 'Extract audio (MP3)',
  openMedia: (type) => (type === 'image' ? 'Open image' : 'Open video'),
  openHint: (type) =>
    type === 'image'
      ? 'The image opens in a new tab. Use the browser menu or right click to save it. On a phone, press and hold the image.'
      : 'This platform does not allow in-page downloads. The video opens in a new tab: save it from the player menu or with a right click.',
  imageReady: (format) => `Image ready to open · ${format}`,
  downloading: 'Downloading',
  converting: 'Converting audio on your device',
  cancel: 'Cancel',
  cancelled: 'Cancelled. Nothing was saved.',
  cancelledPartial: (count) => `Cancelled. ${count} completed video${count === 1 ? ' was' : 's were'} already saved.`,
  partialDownloadError: (count) => `${count} video${count === 1 ? ' was' : 's were'} already saved before this error.`,
  saved: 'Done. The file was saved to your device.',
  by: 'by',
  duration: 'Duration',
  corsBlocked: 'The browser could not download this file directly. The source may block it or your connection may have dropped. Try opening it in a new tab.',
  openFallback: 'Open the file in a new tab',
  tooLarge: 'This file is too large to download inside the browser.',
  downloadFailed: 'The download could not be completed. Check your connection and try again.',
  downloadTimeout: 'The download took too long. Check your connection and try again.',
  mediaLinkExpired: 'This media link may have expired. Analyze the post again and retry.',
  noAudioTrack: 'No audio track was found in this video.',
  notes: {
    no_cors_open_only: 'Opens the original file in a new tab.',
    gif_without_audio: 'Animated GIFs have no sound.',
  },
  errors: {
    invalid_url: 'Paste a valid link to a public post.',
    unsupported_platform: 'Use a public X or Pinterest link, or a direct link to a supported video file.',
    media_unavailable: 'The post is unavailable. It may be private, deleted or require login.',
    no_video_found: 'No downloadable video was found in this link.',
    no_media_found: 'No supported public video or image was found in this link.',
    rate_limited: 'Too many requests. Wait a few seconds and try again.',
    timeout: 'The platform took too long to respond. Try again.',
    access_blocked: 'The platform blocked access to this content.',
    upstream_error: 'The platform returned an unexpected response. Try again later.',
    bad_request: 'Invalid request. Reload the page and try again.',
    network: 'Connection problem. Check your internet and try again.',
  },
};

const ptBr: Ui = {
  inputLabel: 'Link do vídeo ou da imagem',
  defaultPlaceholder: 'Cole um link do X, Pinterest ou de um arquivo de vídeo',
  paste: 'Colar',
  analyze: 'Analisar link',
  analyzing: 'Analisando...',
  clear: 'Limpar',
  shareLink: 'Compartilhar link',
  linkCopied: 'Link copiado para você compartilhar.',
  shareFailed: 'Não foi possível compartilhar o link. Você pode copiá-lo do campo acima.',
  detected: (name) => `Detectado: ${name}`,
  unsupportedNamed: (name) => `Links do ${name} não funcionam aqui. A ferramenta aceita posts públicos do X (Twitter) e do Pinterest, além de links diretos para arquivos de vídeo.`,
  retry: 'Tentar de novo',
  nextTitle: 'Faça mais com este vídeo',
  nextGif: 'Transformar em GIF',
  nextTrim: 'Cortar um trecho',
  nextCompress: 'Diminuir o tamanho',
  unsupportedHint: 'Use um link público do X ou Pinterest, ou um link direto para um arquivo de vídeo.',
  qualityLabel: 'Qualidade',
  fileFormatLabel: 'Formato do arquivo',
  resolutionLabel: 'Resolução',
  noAudio: 'sem áudio',
  estimate: (size) => `≈ ${size}`,
  exactSize: (size) => `Tamanho: ${size}`,
  download: (container, quality) => `Baixar ${container}${quality ? ` (${quality})` : ''}`,
  downloadSelected: (count) => `Baixar selecionados (${count})`,
  selectAllVideos: 'Selecionar todos os vídeos',
  clearSelection: 'Limpar seleção',
  videoNumber: (index) => `Vídeo ${index}`,
  imageNumber: (index) => `Imagem ${index}`,
  selectVideo: (index) => `Selecionar vídeo ${index}`,
  preview: 'Prévia do vídeo',
  downloadingItem: (current, total) => `Baixando vídeo ${current} de ${total}`,
  downloadedSize: (size) => `Tamanho dos arquivos baixados: ${size}`,
  downloadAudio: 'Extrair áudio (MP3)',
  openMedia: (type) => (type === 'image' ? 'Abrir imagem' : 'Abrir vídeo'),
  openHint: (type) =>
    type === 'image'
      ? 'A imagem abre em uma nova aba. Use o menu do navegador ou o botão direito para salvar. No celular, toque e segure a imagem.'
      : 'Esta plataforma não permite baixar o vídeo dentro da página. Ele abre em uma nova aba: salve pelo menu do player ou com o botão direito.',
  imageReady: (format) => `Imagem pronta para abrir · ${format}`,
  downloading: 'Baixando',
  converting: 'Convertendo o áudio no seu aparelho',
  cancel: 'Cancelar',
  cancelled: 'Cancelado. Nada foi salvo.',
  cancelledPartial: (count) => `Cancelado. ${count === 1 ? 'O vídeo concluído continua salvo.' : `Os ${count} vídeos concluídos continuam salvos.`}`,
  partialDownloadError: (count) => `${count === 1 ? 'Um vídeo já foi salvo' : `${count} vídeos já foram salvos`} antes deste erro.`,
  saved: 'Pronto. O arquivo foi salvo no seu aparelho.',
  by: 'por',
  duration: 'Duração',
  corsBlocked: 'O navegador não conseguiu baixar este arquivo diretamente. A origem pode bloquear o acesso ou a conexão pode ter caído. Tente abrir em uma nova aba.',
  openFallback: 'Abrir o arquivo em uma nova aba',
  tooLarge: 'Este arquivo é grande demais para baixar dentro do navegador.',
  downloadFailed: 'Não foi possível concluir o download. Verifique sua conexão e tente novamente.',
  downloadTimeout: 'O download demorou demais. Verifique sua conexão e tente novamente.',
  mediaLinkExpired: 'O link da mídia pode ter expirado. Analise o post novamente e tente de novo.',
  noAudioTrack: 'Não foi encontrada faixa de áudio neste vídeo.',
  notes: {
    no_cors_open_only: 'Abre o arquivo original em uma nova aba.',
    gif_without_audio: 'GIFs animados não têm som.',
  },
  errors: {
    invalid_url: 'Cole um link válido de um post público.',
    unsupported_platform: 'Use um link público do X ou Pinterest, ou um link direto para um arquivo de vídeo compatível.',
    media_unavailable: 'O post não está disponível. Pode ser privado, ter sido apagado ou exigir login.',
    no_video_found: 'Nenhum vídeo para baixar foi encontrado neste link.',
    no_media_found: 'Nenhum vídeo ou imagem pública compatível foi encontrado neste link.',
    rate_limited: 'Muitas requisições. Aguarde alguns segundos e tente de novo.',
    timeout: 'A plataforma demorou demais para responder. Tente novamente.',
    access_blocked: 'A plataforma bloqueou o acesso a este conteúdo.',
    upstream_error: 'A plataforma retornou uma resposta inesperada. Tente mais tarde.',
    bad_request: 'Requisição inválida. Recarregue a página e tente de novo.',
    network: 'Problema de conexão. Verifique a internet e tente novamente.',
  },
};

const es: Ui = {
  inputLabel: 'Enlace del video o la imagen',
  defaultPlaceholder: 'Pega un enlace de X, Pinterest o un archivo de video',
  paste: 'Pegar',
  analyze: 'Analizar enlace',
  analyzing: 'Analizando...',
  clear: 'Limpiar',
  shareLink: 'Compartir enlace',
  linkCopied: 'Enlace copiado para compartirlo.',
  shareFailed: 'No se pudo compartir el enlace. Puedes copiarlo del campo anterior.',
  detected: (name) => `Detectado: ${name}`,
  unsupportedNamed: (name) => `Los enlaces de ${name} no funcionan aquí. La herramienta admite publicaciones públicas de X (Twitter) y Pinterest, y enlaces directos a archivos de video.`,
  retry: 'Intentar de nuevo',
  nextTitle: 'Haz más con este video',
  nextGif: 'Convertirlo en GIF',
  nextTrim: 'Recortar un fragmento',
  nextCompress: 'Reducir el tamaño',
  unsupportedHint: 'Usa un enlace público de X o Pinterest, o un enlace directo a un archivo de video.',
  qualityLabel: 'Calidad',
  fileFormatLabel: 'Formato del archivo',
  resolutionLabel: 'Resolución',
  noAudio: 'sin audio',
  estimate: (size) => `≈ ${size}`,
  exactSize: (size) => `Tamaño: ${size}`,
  download: (container, quality) => `Descargar ${container}${quality ? ` (${quality})` : ''}`,
  downloadSelected: (count) => `Descargar seleccionados (${count})`,
  selectAllVideos: 'Seleccionar todos los videos',
  clearSelection: 'Borrar selección',
  videoNumber: (index) => `Video ${index}`,
  imageNumber: (index) => `Imagen ${index}`,
  selectVideo: (index) => `Seleccionar video ${index}`,
  preview: 'Vista previa del video',
  downloadingItem: (current, total) => `Descargando video ${current} de ${total}`,
  downloadedSize: (size) => `Tamaño de los archivos descargados: ${size}`,
  downloadAudio: 'Extraer audio (MP3)',
  openMedia: (type) => (type === 'image' ? 'Abrir imagen' : 'Abrir video'),
  openHint: (type) =>
    type === 'image'
      ? 'La imagen se abre en una pestaña nueva. Usa el menú del navegador o el clic derecho para guardarla. En el móvil, mantén pulsada la imagen.'
      : 'Esta plataforma no permite descargar el video dentro de la página. Se abre en una pestaña nueva: guárdalo desde el menú del reproductor o con clic derecho.',
  imageReady: (format) => `Imagen lista para abrir · ${format}`,
  downloading: 'Descargando',
  converting: 'Convirtiendo el audio en tu dispositivo',
  cancel: 'Cancelar',
  cancelled: 'Cancelado. No se guardó nada.',
  cancelledPartial: (count) => `Cancelado. ${count === 1 ? 'El video completado ya se guardó.' : `Los ${count} videos completados ya se guardaron.`}`,
  partialDownloadError: (count) => `${count === 1 ? 'Ya se guardó un video' : `Ya se guardaron ${count} videos`} antes de este error.`,
  saved: 'Listo. El archivo se guardó en tu dispositivo.',
  by: 'por',
  duration: 'Duración',
  corsBlocked: 'El navegador no pudo descargar este archivo directamente. El origen puede bloquearlo o la conexión pudo fallar. Intenta abrirlo en una pestaña nueva.',
  openFallback: 'Abrir el archivo en una pestaña nueva',
  tooLarge: 'Este archivo es demasiado grande para descargarlo dentro del navegador.',
  downloadFailed: 'No se pudo completar la descarga. Revisa tu conexión e inténtalo de nuevo.',
  downloadTimeout: 'La descarga tardó demasiado. Revisa tu conexión e inténtalo de nuevo.',
  mediaLinkExpired: 'Puede que el enlace del contenido haya caducado. Analiza la publicación de nuevo e inténtalo otra vez.',
  noAudioTrack: 'No se encontró pista de audio en este video.',
  notes: {
    no_cors_open_only: 'Abre el archivo original en una pestaña nueva.',
    gif_without_audio: 'Los GIF animados no tienen sonido.',
  },
  errors: {
    invalid_url: 'Pega un enlace válido de una publicación pública.',
    unsupported_platform: 'Usa un enlace público de X o Pinterest, o un enlace directo a un archivo de video compatible.',
    media_unavailable: 'La publicación no está disponible. Puede ser privada, borrada o exigir inicio de sesión.',
    no_video_found: 'No se encontró ningún video descargable en este enlace.',
    no_media_found: 'No se encontró ningún video o imagen pública compatible en este enlace.',
    rate_limited: 'Demasiadas solicitudes. Espera unos segundos e inténtalo de nuevo.',
    timeout: 'La plataforma tardó demasiado en responder. Inténtalo de nuevo.',
    access_blocked: 'La plataforma bloqueó el acceso a este contenido.',
    upstream_error: 'La plataforma devolvió una respuesta inesperada. Inténtalo más tarde.',
    bad_request: 'Solicitud no válida. Recarga la página e inténtalo de nuevo.',
    network: 'Problema de conexión. Revisa tu internet e inténtalo de nuevo.',
  },
};

const zh: Ui = {
  inputLabel: '视频或图片链接',
  defaultPlaceholder: '粘贴 X、Pinterest 或视频文件的链接',
  paste: '粘贴',
  analyze: '解析链接',
  analyzing: '正在解析…',
  clear: '清除',
  shareLink: '分享链接',
  linkCopied: '链接已复制，可以分享了。',
  shareFailed: '无法分享链接，你可以从上方输入框中复制。',
  detected: (name) => `已识别：${name}`,
  unsupportedHint: '请使用公开的 X 或 Pinterest 帖子链接，或视频文件的直链。',
  unsupportedNamed: (name) => `暂不支持 ${name} 链接。本工具支持公开的 X (Twitter) 和 Pinterest 帖子，以及视频文件直链。`,
  retry: '重试',
  nextTitle: '继续处理这个视频',
  nextGif: '转成 GIF',
  nextTrim: '剪辑片段',
  nextCompress: '压缩体积',
  qualityLabel: '清晰度',
  fileFormatLabel: '文件格式',
  resolutionLabel: '分辨率',
  noAudio: '无声音',
  estimate: (size) => `≈ ${size}`,
  exactSize: (size) => `大小：${size}`,
  download: (container, quality) => `下载 ${container}${quality ? `（${quality}）` : ''}`,
  downloadSelected: (count) => `下载所选（${count}）`,
  selectAllVideos: '全选视频',
  clearSelection: '取消选择',
  videoNumber: (index) => `视频 ${index}`,
  imageNumber: (index) => `图片 ${index}`,
  selectVideo: (index) => `选择视频 ${index}`,
  preview: '视频预览',
  downloadingItem: (current, total) => `正在下载第 ${current} 个视频，共 ${total} 个`,
  downloadedSize: (size) => `已下载文件大小：${size}`,
  downloadAudio: '提取音频 (MP3)',
  openMedia: (type) => (type === 'image' ? '打开图片' : '打开视频'),
  openHint: (type) =>
    type === 'image'
      ? '图片会在新标签页中打开。用浏览器菜单或右键保存；在手机上长按图片即可。'
      : '该平台不允许在页面内下载。视频会在新标签页中打开，可从播放器菜单或右键保存。',
  imageReady: (format) => `图片已就绪 · ${format}`,
  downloading: '正在下载',
  converting: '正在你的设备上转换音频',
  cancel: '取消',
  cancelled: '已取消，未保存任何文件。',
  cancelledPartial: (count) => `已取消。已完成的 ${count} 个视频仍会保留。`,
  partialDownloadError: (count) => `出错前已保存 ${count} 个视频。`,
  saved: '完成，文件已保存到你的设备。',
  by: '作者',
  duration: '时长',
  corsBlocked: '浏览器无法直接下载该文件，可能是来源限制或网络中断。请尝试在新标签页中打开。',
  openFallback: '在新标签页中打开文件',
  tooLarge: '文件过大，无法在浏览器中下载。',
  downloadFailed: '下载未完成，请检查网络后重试。',
  downloadTimeout: '下载时间过长，请检查网络后重试。',
  mediaLinkExpired: '媒体链接可能已过期，请重新解析帖子。',
  noAudioTrack: '该视频没有音轨。',
  notes: {
    no_cors_open_only: '在新标签页中打开原始文件。',
    gif_without_audio: 'GIF 动图没有声音。',
  },
  errors: {
    invalid_url: '请粘贴有效的公开帖子链接。',
    unsupported_platform: '请使用公开的 X 或 Pinterest 链接，或受支持的视频文件直链。',
    media_unavailable: '帖子不可用，可能是私密、已删除或需要登录。',
    no_video_found: '该链接中没有可下载的视频。',
    no_media_found: '该链接中没有找到受支持的公开视频或图片。',
    rate_limited: '请求过于频繁，请稍等几秒后重试。',
    timeout: '平台响应超时，请重试。',
    access_blocked: '平台限制了对该内容的访问。',
    upstream_error: '平台返回了异常响应，请稍后再试。',
    bad_request: '请求无效，请刷新页面后重试。',
    network: '网络连接有问题，请检查后重试。',
  },
};

const fr: Ui = {
  inputLabel: 'Lien de la vidéo ou de l’image',
  defaultPlaceholder: 'Collez un lien X, Pinterest ou un fichier vidéo',
  paste: 'Coller',
  analyze: 'Analyser le lien',
  analyzing: 'Analyse en cours…',
  clear: 'Effacer',
  shareLink: 'Partager le lien',
  linkCopied: 'Lien copié, vous pouvez le partager.',
  shareFailed: 'Impossible de partager le lien. Copiez-le depuis le champ ci-dessus.',
  detected: (name) => `Détecté : ${name}`,
  unsupportedHint: 'Utilisez le lien d’une publication publique sur X ou Pinterest, ou un lien direct vers un fichier vidéo.',
  unsupportedNamed: (name) => `Les liens ${name} ne sont pas pris en charge. L’outil accepte les publications publiques de X (Twitter) et Pinterest, ainsi que les liens directs vers un fichier vidéo.`,
  retry: 'Réessayer',
  nextTitle: 'Aller plus loin avec cette vidéo',
  nextGif: 'La convertir en GIF',
  nextTrim: 'La couper',
  nextCompress: 'Réduire sa taille',
  qualityLabel: 'Qualité',
  fileFormatLabel: 'Format du fichier',
  resolutionLabel: 'Résolution',
  noAudio: 'sans son',
  estimate: (size) => `≈ ${size}`,
  exactSize: (size) => `Taille : ${size}`,
  download: (container, quality) => `Télécharger ${container}${quality ? ` (${quality})` : ''}`,
  downloadSelected: (count) => `Télécharger la sélection (${count})`,
  selectAllVideos: 'Tout sélectionner',
  clearSelection: 'Tout désélectionner',
  videoNumber: (index) => `Vidéo ${index}`,
  imageNumber: (index) => `Image ${index}`,
  selectVideo: (index) => `Sélectionner la vidéo ${index}`,
  preview: 'Aperçu de la vidéo',
  downloadingItem: (current, total) => `Téléchargement de la vidéo ${current} sur ${total}`,
  downloadedSize: (size) => `Taille des fichiers téléchargés : ${size}`,
  downloadAudio: 'Extraire l’audio (MP3)',
  openMedia: (type) => (type === 'image' ? 'Ouvrir l’image' : 'Ouvrir la vidéo'),
  openHint: (type) =>
    type === 'image'
      ? 'L’image s’ouvre dans un nouvel onglet. Enregistrez-la avec le menu du navigateur ou un clic droit. Sur téléphone, appuyez longuement dessus.'
      : 'Cette plateforme ne permet pas le téléchargement depuis la page. La vidéo s’ouvre dans un nouvel onglet : enregistrez-la depuis le menu du lecteur ou avec un clic droit.',
  imageReady: (format) => `Image prête à ouvrir · ${format}`,
  downloading: 'Téléchargement',
  converting: 'Conversion de l’audio sur votre appareil',
  cancel: 'Annuler',
  cancelled: 'Annulé. Rien n’a été enregistré.',
  cancelledPartial: (count) => `Annulé. ${count === 1 ? 'La vidéo terminée reste enregistrée.' : `Les ${count} vidéos terminées restent enregistrées.`}`,
  partialDownloadError: (count) => `${count === 1 ? 'Une vidéo a été enregistrée' : `${count} vidéos ont été enregistrées`} avant cette erreur.`,
  saved: 'Terminé. Le fichier est enregistré sur votre appareil.',
  by: 'par',
  duration: 'Durée',
  corsBlocked: 'Le navigateur n’a pas pu télécharger ce fichier directement. La source le bloque peut-être, ou la connexion a été coupée. Essayez de l’ouvrir dans un nouvel onglet.',
  openFallback: 'Ouvrir le fichier dans un nouvel onglet',
  tooLarge: 'Ce fichier est trop volumineux pour être téléchargé dans le navigateur.',
  downloadFailed: 'Le téléchargement n’a pas abouti. Vérifiez votre connexion et réessayez.',
  downloadTimeout: 'Le téléchargement a pris trop de temps. Vérifiez votre connexion et réessayez.',
  mediaLinkExpired: 'Le lien du média a peut-être expiré. Relancez l’analyse de la publication.',
  noAudioTrack: 'Aucune piste audio trouvée dans cette vidéo.',
  notes: {
    no_cors_open_only: 'Ouvre le fichier d’origine dans un nouvel onglet.',
    gif_without_audio: 'Les GIF animés n’ont pas de son.',
  },
  errors: {
    invalid_url: 'Collez le lien valide d’une publication publique.',
    unsupported_platform: 'Utilisez un lien public X ou Pinterest, ou un lien direct vers un fichier vidéo compatible.',
    media_unavailable: 'La publication est indisponible : privée, supprimée ou réservée aux comptes connectés.',
    no_video_found: 'Aucune vidéo à télécharger dans ce lien.',
    no_media_found: 'Aucune vidéo ni image publique compatible dans ce lien.',
    rate_limited: 'Trop de demandes. Patientez quelques secondes puis réessayez.',
    timeout: 'La plateforme met trop de temps à répondre. Réessayez.',
    access_blocked: 'La plateforme a bloqué l’accès à ce contenu.',
    upstream_error: 'La plateforme a renvoyé une réponse inattendue. Réessayez plus tard.',
    bad_request: 'Demande invalide. Rechargez la page et réessayez.',
    network: 'Problème de connexion. Vérifiez votre accès à Internet et réessayez.',
  },
};

const uiByLocale: Localized<Ui> = { 'pt-br': ptBr, en, es, zh, fr };

const ANALYZE_TIMEOUT_MS = 20_000;
const DOWNLOAD_TIMEOUT_MS = 5 * 60_000;

const mediaFormatKey = (format: VideoFormat): string => `${format.id}|${format.url}`;
const progressiveFormats = (item: ExtractedMediaItem): VideoFormat[] =>
  item.formats.filter((format) => format.kind === 'progressive');

export function VideoDownloaderTool({ locale = 'pt-br', platform, placeholder, hint }: VideoDownloaderToolProps) {
  const ui = pickLocale(uiByLocale, locale);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<ExtractionSuccess | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>([]);
  const [selectedFormatIds, setSelectedFormatIds] = useState<Record<string, string>>({});
  const [knownSizes, setKnownSizes] = useState<Record<string, number>>({});
  const [progress, setProgress] = useState<{ received: number; total: number | null } | null>(null);
  const [batchPosition, setBatchPosition] = useState<{ current: number; total: number } | null>(null);
  const [batchCompletedCount, setBatchCompletedCount] = useState(0);
  const [downloadedSize, setDownloadedSize] = useState<number | null>(null);
  const [audioPercent, setAudioPercent] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [fallbackUrl, setFallbackUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [shareMessage, setShareMessage] = useState('');

  const abortRef = useRef<AbortController | null>(null);
  const runIdRef = useRef(0);
  const startedTrackedRef = useRef(false);

  const detected = useMemo(() => guessPlatformFromText(input), [input]);
  const formats = useMemo(() => (result ? downloadableFormats(result) : []), [result]);
  const selected: VideoFormat | undefined = formats.find((format) => format.id === selectedId) ?? formats[0];
  const mediaItems = useMemo<ExtractedMediaItem[]>(
    () => result?.mediaItems ?? (result ? [{
      id: 'media-1',
      mediaType: result.mediaType,
      thumbnail: result.thumbnail,
      durationSeconds: result.durationSeconds,
      formats: result.formats,
    }] : []),
    [result],
  );
  const videoItems = useMemo(() => mediaItems.filter((item) => item.mediaType === 'video'), [mediaItems]);
  const hasGallery = mediaItems.length > 1;
  const multipleVideos = videoItems.length > 1;
  const selectedVideoItems = useMemo(
    () => videoItems.filter((item) => selectedMediaIds.includes(item.id)),
    [selectedMediaIds, videoItems],
  );
  const sizeProbeTargets = useMemo(() => {
    if (!result || result.platform !== 'twitter') return [];
    if (hasGallery) {
      return selectedVideoItems.flatMap((item) => {
        const itemFormats = progressiveFormats(item);
        const format = itemFormats.find((candidate) => candidate.id === selectedFormatIds[item.id]) ?? itemFormats[0];
        return format ? [format] : [];
      });
    }
    return selected ? [selected] : [];
  }, [hasGallery, result, selected, selectedFormatIds, selectedVideoItems]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  useEffect(() => {
    if (status !== 'ready' || !sizeProbeTargets.length) return;
    const controller = new AbortController();
    let current = true;
    const timer = window.setTimeout(() => controller.abort(), 8_000);
    void Promise.all(sizeProbeTargets.map(async (format) => {
      const key = mediaFormatKey(format);
      if (knownSizes[key] !== undefined) return null;
      const size = await probeContentLength(format, controller.signal);
      return size ? [key, size] as const : null;
    })).then((entries) => {
      if (!current) return;
      const found = entries.filter((entry): entry is readonly [string, number] => entry !== null);
      if (found.length) setKnownSizes((previous) => ({ ...previous, ...Object.fromEntries(found) }));
    }).finally(() => window.clearTimeout(timer));

    return () => {
      current = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [knownSizes, sizeProbeTargets, status]);

  const sizeLabel = useCallback((format: VideoFormat, durationSeconds?: number): string | null => {
    const exact = knownSizes[mediaFormatKey(format)];
    if (exact) return ui.exactSize(formatBytes(exact));
    const estimate = estimateSizeBytes(format, durationSeconds);
    return estimate ? ui.estimate(formatBytes(estimate)) : null;
  }, [knownSizes, ui]);

  const fail = useCallback(
    (key: string, text: string) => {
      setStatus('error');
      setMessage(text);
      trackEvent('tool_error', { tool: TOOL_ID.videoDownloader, locale, error_type: key });
    },
    [locale],
  );

  const analyze = useCallback(async (link: string) => {
    const value = link.trim();
    if (!value) {
      fail('invalid_url', ui.errors.invalid_url);
      return;
    }

    const unsupported = findUnsupportedPlatform(value);
    if (unsupported) {
      abortRef.current?.abort();
      runIdRef.current += 1;
      setResult(null);
      setFallbackUrl('');
      fail(`unsupported_${unsupported.id}`, ui.unsupportedNamed(unsupported.name));
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const runId = ++runIdRef.current;
    const timer = window.setTimeout(() => controller.abort(), ANALYZE_TIMEOUT_MS);

    setStatus('analyzing');
    setMessage('');
    setShareMessage('');
    setFallbackUrl('');
    setSourceUrl(value);
    setResult(null);
    setProgress(null);
    setBatchPosition(null);
    setBatchCompletedCount(0);

    if (!startedTrackedRef.current) {
      startedTrackedRef.current = true;
      trackEvent('tool_started', { tool: TOOL_ID.videoDownloader, locale, platform: guessPlatformFromText(value) ?? 'unknown' });
    }

    try {
      const extraction = await analyzeVideoUrl(value, controller.signal);
      if (runId !== runIdRef.current) return;
      setResult(extraction);
      const items: ExtractedMediaItem[] = extraction.mediaItems ?? [{
        id: 'media-1',
        mediaType: extraction.mediaType,
        thumbnail: extraction.thumbnail,
        durationSeconds: extraction.durationSeconds,
        formats: extraction.formats,
      }];
      const videos = items.filter((item) => item.mediaType === 'video');
      setSelectedId(downloadableFormats(extraction)[0]?.id ?? '');
      setSelectedMediaIds(videos[0] ? [videos[0].id] : []);
      setSelectedFormatIds(Object.fromEntries(videos.map((item) => [item.id, progressiveFormats(item)[0]?.id ?? ''])));
      setKnownSizes({});
      setDownloadedSize(null);
      setStatus('ready');
    } catch (error) {
      if (runId !== runIdRef.current) return;
      const code = error instanceof AnalyzeError ? error.code : 'upstream_error';
      fail(code, ui.errors[code] ?? ui.errors.upstream_error);
    } finally {
      window.clearTimeout(timer);
    }
  }, [fail, locale, ui]);

  /** A recognised link needs no second click: pasting it is enough to start. */
  const acceptPastedText = useCallback((text: string) => {
    const value = text.trim();
    if (!value) return;
    setInput(value);
    if (guessPlatformFromText(value) || findUnsupportedPlatform(value)) void analyze(value);
  }, [analyze]);

  const pasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      acceptPastedText(text);
    } catch {
      // Clipboard access can be denied; the field is focused so the user can paste manually.
      document.getElementById('video-link')?.focus();
    }
  }, [acceptPastedText]);

  const shareSourceLink = useCallback(async () => {
    if (!result || !sourceUrl) return;
    setShareMessage('');
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: result.title, url: sourceUrl });
        trackEvent('result_shared', { tool: TOOL_ID.videoDownloader, locale, platform: result.platform, method: 'native' });
        return;
      }

      await navigator.clipboard.writeText(sourceUrl);
      setShareMessage(ui.linkCopied);
      trackEvent('result_shared', { tool: TOOL_ID.videoDownloader, locale, platform: result.platform, method: 'clipboard' });
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(sourceUrl);
        setShareMessage(ui.linkCopied);
        trackEvent('result_shared', { tool: TOOL_ID.videoDownloader, locale, platform: result.platform, method: 'clipboard' });
      } catch {
        setShareMessage(ui.shareFailed);
      }
    }
  }, [locale, result, sourceUrl, ui]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    runIdRef.current += 1;
    setInput('');
    setResult(null);
    setStatus('idle');
    setMessage('');
    setFallbackUrl('');
    setSourceUrl('');
    setShareMessage('');
    setProgress(null);
    setBatchPosition(null);
    setBatchCompletedCount(0);
    setAudioPercent(null);
    setSelectedMediaIds([]);
    setSelectedFormatIds({});
    setKnownSizes({});
    setDownloadedSize(null);
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setStatus('ready');
    setProgress(null);
    setBatchPosition(null);
    setAudioPercent(null);
    setMessage(batchCompletedCount ? ui.cancelledPartial(batchCompletedCount) : ui.cancelled);
  }, [batchCompletedCount, ui]);

  const handleDownloadError = useCallback((error: unknown, format: VideoFormat, timedOut: boolean, completedCount = 0) => {
    setProgress(null);
    setBatchPosition(null);
    setAudioPercent(null);

    const includeCompleted = (text: string) => completedCount ? `${text} ${ui.partialDownloadError(completedCount)}` : text;

    if (timedOut) {
      fail('download_timeout', includeCompleted(ui.downloadTimeout));
      return;
    }
    if (error instanceof DownloadError) {
      if (error.kind === 'cancelled') return;
      if (error.kind === 'blocked') {
        setFallbackUrl(format.url);
        fail('cors_blocked', includeCompleted(ui.corsBlocked));
      } else if (error.kind === 'too_large') {
        fail('file_too_large', includeCompleted(ui.tooLarge));
      } else if (error.kind === 'http' && [403, 404, 410].includes(error.status ?? 0)) {
        fail('media_unavailable', includeCompleted(ui.mediaLinkExpired));
      } else {
        fail('download_failed', includeCompleted(ui.downloadFailed));
      }
      return;
    }

    const noAudio = error instanceof Error && /audio/i.test(error.message);
    fail(noAudio ? 'no_audio_track' : 'processing_failed', includeCompleted(noAudio ? ui.noAudioTrack : ui.downloadFailed));
  }, [fail, ui]);

  const startDownload = useCallback(
    async (audioOnly: boolean) => {
      if (!result || !selected) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStatus('downloading');
      setMessage('');
      setFallbackUrl('');
      setProgress({ received: 0, total: null });
      setBatchPosition(null);
      setBatchCompletedCount(0);
      setAudioPercent(null);
      setDownloadedSize(null);
      const platformId = result.platform;
      const nameParts = { platform: platformId, title: result.title, quality: selected.quality };
      let timedOut = false;
      const timer = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, DOWNLOAD_TIMEOUT_MS);

      try {
        const blob = await downloadMedia(selected, {
          signal: controller.signal,
          onProgress: (value) => setProgress({ received: value.receivedBytes, total: value.totalBytes }),
        });
        window.clearTimeout(timer);
        if (controller.signal.aborted) return;

        if (audioOnly) {
          setStatus('converting');
          setAudioPercent(0);
          const { extractAudioTracksFromMedia } = await import('@/lib/audio-editor');
          const outputs = await extractAudioTracksFromMedia(new File([blob], `video.${selected.container}`, { type: blob.type }), {
            outputFormat: 'mp3',
            maxAudioStreams: 1,
            onProgress: (event) => setAudioPercent(Math.round(event.progress * 100)),
          });
          if (controller.signal.aborted) return;
          const output = outputs[0]?.file;
          if (!output) throw new Error('No áudio output');
          downloadBlob(output, buildDownloadFileName({ ...nameParts, quality: undefined }, 'mp3'));
          setDownloadedSize(output.size);
        } else {
          downloadBlob(blob, buildDownloadFileName(nameParts, selected.container as DownloadableVideoContainer));
          setKnownSizes((previous) => ({ ...previous, [mediaFormatKey(selected)]: blob.size }));
          setDownloadedSize(blob.size);
        }

        setStatus('done');
        setProgress(null);
        setAudioPercent(null);
        setMessage(ui.saved);
        trackEvent('result_downloaded', { tool: TOOL_ID.videoDownloader, locale, platform: platformId, format: audioOnly ? 'mp3' : selected.container });
        trackEvent('tool_completed', { tool: TOOL_ID.videoDownloader, locale, platform: platformId, mode: audioOnly ? 'audio' : 'video' });
      } catch (error) {
        if (controller.signal.aborted && !timedOut) return;
        handleDownloadError(error, selected, timedOut);
      } finally {
        window.clearTimeout(timer);
      }
    },
    [handleDownloadError, locale, result, selected, ui],
  );

  const startSelectedDownloads = useCallback(async () => {
    if (!result || result.browserDownload !== 'fetch' || !selectedVideoItems.length) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('downloading');
    setMessage('');
    setFallbackUrl('');
    setAudioPercent(null);
    setDownloadedSize(null);
    setBatchCompletedCount(0);
    let totalBytes = 0;
    let completedCount = 0;
    let currentFormat: VideoFormat | null = null;
    let batchTimedOut = false;

    try {
      for (let index = 0; index < selectedVideoItems.length; index += 1) {
        const item = selectedVideoItems[index];
        const availableFormats = progressiveFormats(item);
        const format = availableFormats.find((candidate) => candidate.id === selectedFormatIds[item.id]) ?? availableFormats[0];
        if (!format) continue;
        currentFormat = format;
        setBatchPosition({ current: index + 1, total: selectedVideoItems.length });
        setProgress({ received: 0, total: null });
        const timer = window.setTimeout(() => {
          batchTimedOut = true;
          controller.abort();
        }, DOWNLOAD_TIMEOUT_MS);

        try {
          const blob = await downloadMedia(format, {
            signal: controller.signal,
            onProgress: (value) => setProgress({ received: value.receivedBytes, total: value.totalBytes }),
          });
          totalBytes += blob.size;
          const videoIndex = videoItems.findIndex((video) => video.id === item.id) + 1;
          downloadBlob(
            blob,
            buildDownloadFileName(
              { platform: result.platform, title: `${result.title} video ${videoIndex}`, quality: format.quality },
              format.container as DownloadableVideoContainer,
            ),
          );
          setKnownSizes((previous) => ({ ...previous, [mediaFormatKey(format)]: blob.size }));
          setDownloadedSize(totalBytes);
          completedCount += 1;
          setBatchCompletedCount(completedCount);
          trackEvent('result_downloaded', { tool: TOOL_ID.videoDownloader, locale, platform: result.platform, format: format.container });
        } finally {
          window.clearTimeout(timer);
        }
      }

      if (controller.signal.aborted) return;
      setStatus('done');
      setProgress(null);
      setBatchPosition(null);
      setDownloadedSize(totalBytes || null);
      setMessage(ui.saved);
      trackEvent('tool_completed', { tool: TOOL_ID.videoDownloader, locale, platform: result.platform, mode: 'video' });
    } catch (error) {
      if (controller.signal.aborted && !batchTimedOut) return;
      const failedFormat = currentFormat ?? selected;
      if (!failedFormat) {
        fail('download_failed', ui.downloadFailed);
        return;
      }
      handleDownloadError(error, failedFormat, batchTimedOut, completedCount);
    }
  }, [fail, handleDownloadError, locale, result, selected, selectedFormatIds, selectedVideoItems, ui, videoItems]);

  const busy = status === 'analyzing' || status === 'downloading' || status === 'converting';
  const percent = progress?.total ? Math.min(100, Math.round((progress.received / progress.total) * 100)) : null;
  const shownPercent = status === 'converting' ? audioPercent : percent;
  const canFetch = result?.browserDownload === 'fetch';
  const openOnly = result?.browserDownload === 'open';
  const platformName = platform ? getPlatformDisplayName(platform, locale) : '';
  const allVideosSelected = multipleVideos && selectedVideoItems.length === videoItems.length;

  const progressPanel = busy && status !== 'analyzing' ? (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center justify-between gap-2 text-sm text-slate-700">
        <span>
          {status === 'converting'
            ? ui.converting
            : batchPosition
              ? ui.downloadingItem(batchPosition.current, batchPosition.total)
              : ui.downloading}
          {shownPercent !== null ? ` · ${shownPercent}%` : progress ? ` · ${formatBytes(progress.received)}` : ''}
        </span>
        <Button variant="secondary" onClick={cancel} className="h-9">
          {ui.cancel}
        </Button>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={shownPercent ?? undefined}
      >
        <div
          className={cn('h-full bg-brand-600 transition-[width]', shownPercent === null && 'w-1/3 animate-pulse')}
          style={shownPercent === null ? undefined : { width: `${shownPercent}%` }}
        />
      </div>
    </div>
  ) : null;

  const resultActions = result ? (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {multipleVideos && canFetch ? (
          <>
            <Button onClick={() => void startSelectedDownloads()} disabled={!selectedVideoItems.length || busy} className="sm:flex-none">
              {ui.downloadSelected(selectedVideoItems.length)}
            </Button>
            <Button
              variant="secondary"
              onClick={() => setSelectedMediaIds(allVideosSelected ? [] : videoItems.map((item) => item.id))}
              disabled={busy}
              className="sm:flex-none"
            >
              {allVideosSelected ? ui.clearSelection : ui.selectAllVideos}
            </Button>
          </>
        ) : null}
        {!multipleVideos && canFetch ? (
          <>
            <Button onClick={() => void startDownload(false)} disabled={!selected || busy} className="sm:flex-none">
              {ui.download(selected?.container.toUpperCase() ?? 'MP4', selected?.quality)}
            </Button>
            <Button variant="secondary" onClick={() => void startDownload(true)} disabled={!selected || busy} className="sm:flex-none">
              {ui.downloadAudio}
            </Button>
          </>
        ) : null}
        {openOnly && !hasGallery && selected ? (
          <a
            href={selected.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            {ui.openMedia(result.mediaType)}
          </a>
        ) : null}
        <Button variant="secondary" onClick={() => void shareSourceLink()} disabled={busy}>
          <Share2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
          {ui.shareLink}
        </Button>
        <Button variant="ghost" onClick={reset}>
          {ui.clear}
        </Button>
      </div>
      {openOnly ? <p className="text-xs text-slate-600">{ui.openHint(result.mediaType)}</p> : null}
      {shareMessage ? <p role="status" className="text-sm text-slate-700">{shareMessage}</p> : null}
      {status === 'done' || (status === 'ready' && message) ? (
        <div role="status" className="space-y-1 text-sm font-medium text-slate-800">
          <p>{message}</p>
          {downloadedSize ? <p>{ui.downloadedSize(formatBytes(downloadedSize))}</p> : null}
        </div>
      ) : null}
      {status === 'done' ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-3 text-sm">
          <span className="text-slate-600">{ui.nextTitle}</span>
          {([
            ['video-to-gif', ui.nextGif],
            ['video-trimmer', ui.nextTrim],
            ['video-compression', ui.nextCompress],
          ] as const).map(([slug, label]) => (
            <Link key={slug} href={`/${locale}/tools/${slug}`} prefetch={false} className="font-semibold text-brand-700 hover:text-brand-900">
              {label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  ) : null;

  return (
    <div className="space-y-4" data-testid="video-downloader">
      <Card className="space-y-3">
        <label htmlFor="video-link" className="block text-sm font-semibold text-slate-900">
          {ui.inputLabel}
          {platformName ? <span className="ml-2 font-normal text-slate-500">{platformName}</span> : null}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="video-link"
            type="url"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={input}
            disabled={busy && status !== 'analyzing'}
            placeholder={placeholder ?? ui.defaultPlaceholder}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !busy) void analyze(input);
            }}
            onPaste={(event) => {
              const text = event.clipboardData.getData('text');
              if (!guessPlatformFromText(text) && !findUnsupportedPlatform(text)) return;
              event.preventDefault();
              acceptPastedText(text);
            }}
            className="sm:flex-1"
          />
          <div className="flex gap-2">
            <Button
              variant={input.trim() ? 'secondary' : 'primary'}
              onClick={() => void pasteFromClipboard()}
              disabled={busy}
              className="flex-1 sm:flex-none"
            >
              <ClipboardPaste className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {ui.paste}
            </Button>
            <Button
              variant={input.trim() ? 'primary' : 'secondary'}
              onClick={() => void analyze(input)}
              disabled={busy || !input.trim()}
              className="flex-1 sm:flex-none"
            >
              {status === 'analyzing' ? ui.analyzing : ui.analyze}
            </Button>
          </div>
        </div>

        <div className="min-h-5 text-xs text-slate-600" aria-live="polite">
          {input.trim() && detected ? (
            <span className="inline-flex items-center rounded-full border border-brand-300 bg-brand-50 px-2 py-0.5 font-medium text-brand-800">
              {ui.detected(getPlatformDisplayName(detected, locale))}
            </span>
          ) : input.trim() ? (
            <span>{ui.unsupportedHint}</span>
          ) : hint ? (
            <span>{hint}</span>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {(['twitter', 'pinterest', 'direct'] as const).map((id) => (
                <li key={id} className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700">
                  {getPlatformDisplayName(id, locale)}
                </li>
              ))}
            </ul>
          )}
        </div>

        {status === 'error' && message ? (
          <div role="alert" className="space-y-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            <p>{message}</p>
            {fallbackUrl ? (
              <a href={fallbackUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                {ui.openFallback}
              </a>
            ) : !findUnsupportedPlatform(input) && input.trim() ? (
              <Button variant="secondary" onClick={() => void analyze(input)} className="h-9">
                {ui.retry}
              </Button>
            ) : null}
          </div>
        ) : null}
      </Card>

      {status === 'analyzing' ? (
        <Card className="flex items-center gap-3" aria-busy="true">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" aria-hidden="true" />
          <span className="text-sm text-slate-700">{ui.analyzing}</span>
        </Card>
      ) : null}

      {result && hasGallery ? (
        <section className="space-y-4" aria-label={result.title}>
          <Card className="space-y-1">
            <p className="break-words text-base font-semibold text-slate-900">{result.title}</p>
            <p className="text-sm text-slate-600">
              {getPlatformDisplayName(result.platform, locale)}
              {result.author ? ` · ${ui.by} ${result.author}` : ''}
            </p>
            {result.notes.length ? (
              <ul className="list-disc space-y-0.5 pl-5 text-xs text-slate-600">
                {result.notes.map((note) => <li key={note}>{ui.notes[note]}</li>)}
              </ul>
            ) : null}
          </Card>

          <VideoDownloaderMediaGallery
            items={mediaItems}
            selectedVideoIds={selectedMediaIds}
            selectedFormatIds={selectedFormatIds}
            selectable={multipleVideos}
            openOnly={Boolean(openOnly)}
            disabled={busy}
            sizeLabel={sizeLabel}
            copy={{
              video: ui.videoNumber,
              image: ui.imageNumber,
              selectVideo: ui.selectVideo,
              preview: ui.preview,
              duration: ui.duration,
              resolution: ui.resolutionLabel,
              format: ui.fileFormatLabel,
              quality: ui.qualityLabel,
              openVideo: ui.openMedia('video'),
              openImage: ui.openMedia('image'),
            }}
            onToggleVideo={(id, checked) => setSelectedMediaIds((previous) =>
              checked ? [...previous, id] : previous.filter((selectedId) => selectedId !== id),
            )}
            onFormatChange={(mediaId, formatId) => {
              setSelectedFormatIds((previous) => ({ ...previous, [mediaId]: formatId }));
              if (!multipleVideos) setSelectedId(formatId);
            }}
          />

          {progressPanel ?? resultActions}
        </section>
      ) : result ? (
        <Card className="space-y-4">
          <div className="grid gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
            <div
              className={cn(
                'w-full max-w-full overflow-hidden rounded-lg bg-slate-100',
                result.mediaType === 'image' ? 'aspect-[4/5]' : 'aspect-video',
              )}
            >
              {result.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.thumbnail}
                  alt={result.mediaType === 'image' ? result.title : ''}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className={cn('h-full w-full', result.mediaType === 'image' ? 'object-contain' : 'object-cover')}
                />
              ) : result.platform === 'direct' ? (
                <video
                  src={result.formats[0]?.url}
                  controls
                  preload="metadata"
                  aria-label={result.title}
                  className="h-full w-full object-contain"
                />
              ) : null}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="break-words text-base font-semibold text-slate-900">{result.title}</p>
              <p className="text-sm text-slate-600">
                {getPlatformDisplayName(result.platform, locale)}
                {result.author ? ` · ${ui.by} ${result.author}` : ''}
                {result.durationSeconds ? ` · ${ui.duration} ${formatDuration(result.durationSeconds)}` : ''}
              </p>
              {result.notes.length ? (
                <ul className="list-disc space-y-0.5 pl-5 text-xs text-slate-600">
                  {result.notes.map((note) => (
                    <li key={note}>{ui.notes[note]}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          {result.platform === 'direct' ? (
            <p className="text-sm text-slate-700">
              <span className="font-semibold">{ui.fileFormatLabel}:</span> {selected?.container.toUpperCase()}
            </p>
          ) : result.mediaType === 'video' ? (
            <fieldset className="space-y-2" disabled={busy}>
              <legend className="text-sm font-semibold text-slate-900">{ui.qualityLabel}</legend>
              <div role="radiogroup" aria-label={ui.qualityLabel} className="flex flex-wrap gap-2">
                {formats.map((format) => {
                  const size = sizeLabel(format, result.durationSeconds);
                  const active = format.id === selected?.id;
                  return (
                    <button
                      key={format.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedId(format.id)}
                      className={cn(
                        'rounded-lg border px-3 py-2 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed',
                        active ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
                      )}
                    >
                      <span className="font-semibold">{format.quality ?? format.container.toUpperCase()}</span>
                      <span className="ml-2 text-xs">
                        {format.quality ? format.container.toUpperCase() : ''}
                        {size ? ` · ${size}` : ''}
                        {format.hasAudio === false ? ` · ${ui.noAudio}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            <p className="text-sm font-medium text-slate-700">
              {ui.imageReady(selected?.container.toUpperCase() ?? 'IMAGE')}
            </p>
          )}

          {progressPanel ?? resultActions}
        </Card>
      ) : null}
    </div>
  );
}
