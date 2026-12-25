import {
  AudioLines, Binary, Bitcoin, Braces, Calculator, Clapperboard, Clock, Code2, Crosshair, Dices, Download, EyeOff,
  FileText, Film, Gamepad2, Gauge, Globe, Image as ImageIcon, KeyRound, Keyboard, Link2, Mail, MonitorUp, MousePointerClick,
  Music, Palette, PartyPopper, QrCode, Scissors, Send, Smile, Sparkles, Tag, Timer, Type, UserRound, Wand2, Webhook, Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { ToolCategory } from '@/types/tool';

const iconByToolId: Record<string, LucideIcon> = {
  'video-downloader': Download,
  'nickname-symbol-generator': Sparkles,
  'invisible-character': EyeOff,
  'symbols-to-copy': Type,
  'gamer-username-generator': UserRound,
  'html-viewer': Code2,
  sorteador: Dices,
  'instagram-post-simulator': ImageIcon,
  'instagram-image-optimizer': ImageIcon,
  'image-converter': ImageIcon,
  'image-compression': ImageIcon,
  'remover-fundo-imagem': Wand2,
  'audio-blaster': AudioLines,
  'extrair-audio-de-video': Music,
  'video-compression': Film,
  'timelapse-creator': Clapperboard,
  'transcricao-de-audio-e-video': FileText,
  'qr-code-generator': QrCode,
  'qr-code-scanner': QrCode,
  'qr-code-wifi-vcard-evento': QrCode,
  'pix-decoder': QrCode,
  'password-generator': KeyRound,
  'authenticator-code-generator': KeyRound,
  'email-temporario': Mail,
  transfer: Send,
  'share-screen': MonitorUp,
  'gerador-link-whatsapp-telegram': Link2,
  'calculadora-juros-compostos': Calculator,
  'conversor-universal': Calculator,
  'conversor-unix-timestamp': Clock,
  'keyboard-shortcuts': Keyboard,
  'color-converter': Palette,
  'css-generator': Palette,
  'image-color-extractor': Palette,
  'json-formatter': Braces,
  'webhook-inspector': Webhook,
  'open-graph-preview': Tag,
  'dns-lookup': Globe,
  'descobrir-ip-publico': Globe,
  'cs2-crosshair-codes': Crosshair,
  'video-to-gif': PartyPopper,
  'video-trimmer': Scissors,
  'fancy-text-generator': Type,
  'glitch-text-generator': Wand2,
  'kaomoji-copy-paste': Smile,
  'sensitivity-converter': Gauge,
  'cps-test': MousePointerClick,
  'reaction-time-test': Timer,
  'slowed-reverb-generator': Music,
  'discord-timestamp-generator': Clock,
};

const iconByCategory: Record<ToolCategory, LucideIcon> = {
  crypto: Bitcoin,
  dev: Binary,
  documents: FileText,
  gaming: Gamepad2,
  utility: Wrench,
};

export function ToolIcon({ toolId, category }: Readonly<{ toolId: string; category: ToolCategory }>) {
  const Icon = iconByToolId[toolId] ?? iconByCategory[category];
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-600 group-hover:text-white"
    >
      <Icon className="h-[18px] w-[18px]" />
    </span>
  );
}
