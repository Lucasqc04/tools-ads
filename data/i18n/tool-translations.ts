import type { ContentBlock, FaqItem } from '@/types/content';
import { frToolTranslations as frTranslations } from '@/data/i18n/fr/tool-translations';
import type { AppLocale } from '@/lib/i18n/config';
import { newMediaTranslations } from '@/data/i18n/media-tool-translations';

export type ToolTranslation = {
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

type NonPtLocale = Exclude<AppLocale, 'pt-br'>;

type ToolId =
  | 'bitcoin-wallet'
  | 'crypto-unit-converter'
  | 'html-pdf-json'
  | 'html-viewer'
  | 'markdown-editor'
  | 'json-formatter'
  | 'csv-viewer'
  | 'text-diff'
  | 'open-graph-preview'
  | 'cpf-generator'
  | 'gerador-pessoa-fake'
  | 'password-generator'
  | 'base64-image-viewer'
  | 'image-to-base64'
  | 'image-converter'
  | 'image-compression'
  | 'instagram-image-optimizer'
  | 'remover-fundo-imagem'
  | 'video-compression'
  | 'extrair-audio-de-video'
  | 'timelapse-creator'
  | 'audio-blaster'
  | 'transcricao-de-audio-e-video'
  | 'qr-code-generator'
  | 'authenticator-code-generator'
  | 'sorteador'
  | 'calculadora-juros-compostos'
  | 'invisible-character'
  | 'descobrir-ip-publico'
  | 'email-temporario';

const enTranslations: Record<ToolId, ToolTranslation> = {
  'bitcoin-wallet': {
    name: 'Bitcoin Wallet for Testnet and Mainnet',
    shortDescription:
      'Generate wallet, import seed or WIF, read balance and UTXOs, and send BTC on testnet or mainnet with local signing.',
    primaryKeyword: 'bitcoin wallet testnet and mainnet',
    secondaryKeywords: [
      'generate bitcoin wallet online',
      'import bitcoin seed phrase',
      'import bitcoin wif',
      'send bitcoin testnet',
      'send bitcoin mainnet',
      'bitcoin wallet in browser',
      'bip39 bitcoin wallet',
      'bip84 segwit wallet',
      'mempool api bitcoin tool',
      'bitcoin utxo wallet',
    ],
    searchIntent:
      'Users and developers needing a browser-based Bitcoin wallet tool to create/import keys and send transactions in testnet or mainnet.',
    seoTitle: 'Bitcoin Wallet (Testnet/Mainnet) | Generate, Import, and Send BTC',
    seoDescription:
      'Create Bitcoin wallet with BIP39 seed, import WIF, read balance/UTXOs, and send BTC with local signing and mempool API broadcast.',
    h1: 'Bitcoin Wallet Tool for Testnet and Mainnet with Local BTC Sending',
    intro:
      'Generate or import Bitcoin wallet, inspect UTXOs, and send BTC directly in-browser with BIP39/BIP84 flow and local transaction signing.',
    contentBlocks: [
      {
        title: 'Client-side Bitcoin wallet flow with BIP39 and BIP84',
        paragraphs: [
          'This tool generates BIP39 mnemonic and derives native SegWit addresses (BIP84) in your browser. You can also import existing wallet using mnemonic or WIF.',
          'Testnet and Mainnet are both supported. Testnet stays as default so you can validate the flow before handling real BTC.',
        ],
      },
      {
        title: 'Balance, UTXO lookup, and local transaction signing',
        paragraphs: [
          'The page reads address balance and UTXOs through public mempool API endpoints. Sending workflow performs coin selection locally and signs the transaction in-browser.',
          'After signing, only raw hex is sent to broadcast endpoint. Private material remains on your device by default.',
        ],
        list: [
          'Generate wallet from english BIP39 mnemonic.',
          'Import wallet from seed phrase or WIF.',
          'Read confirmed and unconfirmed balance.',
          'Inspect UTXOs before spending.',
          'Set fee rate and broadcast signed transaction.',
        ],
      },
      {
        title: 'Security notes and practical boundaries',
        paragraphs: [
          'No server-side custody is involved by default, but browser environment risks still exist, including malware, malicious extensions, and screen capture.',
          'Use testnet for development and small-value tests. For meaningful holdings, prefer dedicated wallet software or hardware wallet.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does this tool support both testnet and mainnet?',
        answer:
          'Yes. You can switch network in the interface. Testnet is the recommended default.',
      },
      {
        question: 'Can I import both mnemonic and WIF?',
        answer:
          'Yes. The wallet supports BIP39 english mnemonic import and WIF private key import.',
      },
      {
        question: 'How does sending work without backend wallet server?',
        answer:
          'Transaction is built and signed locally in your browser. Public mempool API is used for UTXO lookup and broadcast only.',
      },
      {
        question: 'Are my seed and WIF uploaded to server?',
        answer:
          'Not by default. Sensitive key material stays local unless your browser environment is compromised.',
      },
      {
        question: 'Is this suitable for storing large BTC amounts?',
        answer:
          'No. For significant funds, use dedicated wallet solutions and stronger operational security.',
      },
    ],
  },
  'crypto-unit-converter': {
    name: 'Crypto Unit Converter',
    shortDescription:
      'Convert satoshi, gwei, wei, lamport, sun, lovelace, and other on-chain units for free, with no sign-up and no login.',
    primaryKeyword: 'free crypto unit converter',
    secondaryKeywords: [
      'satoshi converter',
      'gwei to eth',
      'wei to eth converter',
      'lamport to sol',
      'trx to sun converter',
      'crypto converter no sign up',
      'crypto converter without login',
      'free satoshi converter',
      'bitcoin unit converter',
      'ethereum unit converter',
    ],
    searchIntent:
      'Users and developers needing fast and precise conversion between crypto subunits for free, with no sign-up.',
    seoTitle: 'Free Crypto Unit Converter | Satoshi, Gwei, Wei, Lamport',
    seoDescription:
      'Convert BTC, ETH, USDT, USDC, SOL, TRX, XRP, ADA and more crypto units locally with precision, no sign-up, and no login.',
    h1: 'Free Crypto Unit Converter Without Sign-Up and Login',
    intro:
      'Convert crypto units for BTC, ETH, USDT, USDC, SOL, BNB, TRX, XRP, ADA, LTC, DOT, AVAX, ATOM, XMR, and TON in real time, with local math and no external APIs.',
    contentBlocks: [
      {
        title: 'How crypto unit conversion works',
        paragraphs: [
          'This tool converts units within the same asset only. You can convert BTC to satoshi or gwei to ETH, but not BTC to ETH. This keeps the workflow accurate and avoids exchange-rate confusion.',
          'All calculations run in-browser with fixed unit factors, including rational cases such as millisatoshi on Lightning. No external API call is required for conversion logic.',
        ],
      },
      {
        title: 'When to use it in real workflows',
        paragraphs: [
          'Explorers and wallets often display tiny amounts in satoshis, gwei, wei, or lamports. Fast conversion helps validate network fees and transfer values before settlement.',
          'It is also useful for technical documentation, onboarding guides, and support operations where both raw and human-readable units need to be shown side by side.',
        ],
        list: [
          'Review BTC fractions in satoshis.',
          'Interpret gas costs in gwei and wei.',
          'Convert lamports and sun for integration debugging.',
          'Normalize values before exporting to spreadsheets.',
        ],
      },
      {
        title: 'Important limits to understand',
        paragraphs: [
          'This converter does not provide fiat pricing (USD, EUR, BRL) and does not swap between different assets. It focuses strictly on unit math inside each chain or token.',
          'Stablecoins and token decimals can vary by network and contract implementation. Always validate precision against the official token contract in your target environment.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does this tool use real-time market prices?',
        answer:
          'No. It converts fixed internal units of each asset and does not query exchange-rate APIs.',
      },
      {
        question: 'What is the difference between BTC and satoshi?',
        answer: 'Satoshi is the smallest Bitcoin unit. 1 BTC equals 100,000,000 satoshis.',
      },
      {
        question: 'What is gwei in Ethereum?',
        answer:
          'Gwei is an intermediate ETH unit commonly used to express network fees. 1 ETH equals 1,000,000,000 gwei.',
      },
      {
        question: 'Why is millisatoshi (msat) flagged as off-chain?',
        answer:
          'Millisatoshi is used in Lightning routing calculations. It is useful for technical operations but is not a direct on-chain settlement unit.',
      },
      {
        question: 'Is my input sent to a server?',
        answer:
          'No. The conversion is processed locally in your browser and input values are not sent to a backend by default.',
      },
    ],
  },
  'html-pdf-json': {
    name: 'HTML Viewer + PDF Viewer + JSON Formatter',
    shortDescription:
      'Preview HTML in sandbox, open local PDF files, and format or minify JSON directly in your browser.',
    primaryKeyword: 'json formatter online',
    secondaryKeywords: [
      'html viewer online',
      'open pdf in browser',
      'json minify online',
      'json pretty print',
    ],
    searchIntent:
      'Developers and technical teams that need local content inspection without cloud upload.',
    seoTitle: 'HTML Viewer, PDF Viewer, and JSON Formatter Online',
    seoDescription:
      'Use a 3-in-1 tool to preview HTML in sandbox, open local PDF files, and format or minify JSON with validation.',
    h1: 'Developer Utility: HTML Viewer, PDF Viewer, and JSON Formatter',
    intro:
      'Multi-purpose tool to preview HTML safely, read local PDFs, and format or minify JSON with syntax validation.',
    contentBlocks: [
      {
        title: 'HTML Viewer with sandbox preview',
        paragraphs: [
          'Paste markup and inspect rendering immediately inside a sandboxed iframe. This is useful for structure validation, UI snippet checks, and quick layout review.',
          'Even with sandbox isolation, avoid running untrusted production-grade code. The intended use is safe visual inspection, not full script execution testing.',
        ],
      },
      {
        title: 'Local PDF Viewer in the browser',
        paragraphs: [
          'When you select a PDF, the preview uses a temporary local blob URL. The file stays on your device and is not uploaded by default.',
          'This workflow is practical for checking contracts, manuals, and technical docs without sharing sensitive files through external services.',
        ],
      },
      {
        title: 'JSON formatter and minifier',
        paragraphs: [
          'The JSON panel supports both pretty-print and minify mode. Parsing errors are surfaced with readable feedback to speed up debugging.',
          'It is useful for API payload inspection, documentation cleanup, and preparing compact JSON for transport.',
        ],
        list: [
          'Pretty-print JSON for review.',
          'Minify JSON for transfer.',
          'Copy the processed output with one click.',
        ],
      },
    ],
    faq: [
      {
        question: 'Is the PDF uploaded to a server?',
        answer:
          'No. The file is read and displayed locally in your browser using a temporary URL.',
      },
      {
        question: 'Can I execute JavaScript in the HTML Viewer?',
        answer:
          'The preview uses a restricted sandbox without script execution permissions to reduce risk.',
      },
      {
        question: 'What happens if the JSON is invalid?',
        answer:
          'The formatter returns a clear error message so you can fix syntax issues before copying.',
      },
      {
        question: 'Does it work on mobile?',
        answer: 'Yes. The layout is responsive and key actions remain accessible on smaller screens.',
      },
      {
        question: 'Do I need an account to use it?',
        answer: 'No. All features are available for free without sign-up.',
      },
    ],
  },
  'html-viewer': {
    name: 'HTML Editor with Preview and Console',
    shortDescription:
      'Edit HTML, CSS, and JavaScript with CodeMirror, sandbox preview, captured console, templates, file upload, and .html export.',
    primaryKeyword: 'free html viewer online',
    secondaryKeywords: [
      'html css js preview',
      'html editor with console',
      'online html editor',
      'sandbox html viewer',
      'test html online',
      'html viewer no sign up',
      'html viewer without login',
      'fullscreen html preview',
    ],
    searchIntent:
      'Developers and creators who need a fast HTML editor with script/style preview, console debugging, no sign-up, and local rendering.',
    seoTitle: 'Free HTML Editor Online | CSS, JS, Console, Preview',
    seoDescription:
      'Edit HTML, CSS, and JavaScript online with CodeMirror, sandbox preview, captured console logs, templates, file upload, and .html export.',
    h1: 'Free HTML Editor with CSS, JS, Preview, and Console',
    intro:
      'Dedicated HTML editor to write, preview, debug, and export markup with styles and scripts using local browser processing.',
    contentBlocks: [
      {
        title: 'CodeMirror editor with real preview',
        paragraphs: [
          'This page is no longer a basic viewer only. It is an HTML playground with CodeMirror tabs for HTML, CSS, and JavaScript, syntax highlighting, line numbers, lint gutter, and a sandboxed iframe preview.',
          'The workflow is designed for developers, creators, and students who need to test snippets, components, landing sections, forms, tables, or HTML email layouts without opening a full IDE.',
        ],
      },
      {
        title: 'Captured console, simple checks, and templates',
        paragraphs: [
          'The console captures console.log, console.warn, console.error, runtime errors, and rejected promises from inside the preview. That makes it easier to see whether a snippet is actually running.',
          'The tool also includes simple checks for possibly unclosed HTML tags, CSS braces, and JavaScript syntax. Quick templates cover starter components, landing sections, HTML email, forms, and tables.',
        ],
        list: [
          'Edit HTML, CSS, and JS in dedicated tabs.',
          'Run preview manually or with auto-run.',
          'Capture iframe logs and errors in the tool console.',
          'Use templates and export the final HTML file.',
        ],
      },
      {
        title: 'Files, responsive preview, and export',
        paragraphs: [
          'If your code is split across files, upload .html, .css, and .js files to populate the editor. The selected HTML entry is rendered with the combined CSS and JavaScript bundle.',
          'Desktop, tablet, and mobile preview widths help you check responsive behavior. You can copy the final document, download a complete .html file, open the preview in a new tab, or switch to fullscreen.',
        ],
      },
      {
        title: 'Safety and practical limits',
        paragraphs: [
          'Scripts execute inside a sandboxed iframe preview. Run trusted code only when testing external snippets.',
          'For larger test setups, opening preview in a new tab can improve screen usage and debugging comfort.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can this HTML Viewer execute JavaScript?',
        answer:
          'Yes. JavaScript runs inside the sandbox preview, and logs, warnings, runtime errors, and rejected promises are captured in the tool console.',
      },
      {
        question: 'Does the editor have syntax highlighting and line numbers?',
        answer:
          'Yes. It uses CodeMirror for HTML, CSS, and JavaScript editing with line numbers, highlighting, and lint gutter support.',
      },
      {
        question: 'Can I upload separate HTML, CSS, and JS files?',
        answer:
          'Yes. You can import multiple .html, .css, and .js files, choose the main HTML file, and keep editing in the playground.',
      },
      {
        question: 'Can I export the final HTML?',
        answer:
          'Yes. You can copy the generated document or download a complete .html file with the CSS and JavaScript injected.',
      },
      {
        question: 'Is my code uploaded to a server?',
        answer:
          'No by default. Editing and rendering run locally in your browser for privacy and low latency.',
      },
    ],
  },
  'markdown-editor': {
    name: 'Markdown Viewer and Editor',
    shortDescription:
      'Edit, preview, and export Markdown online with .md upload, fullscreen focus mode, and output to MD, HTML, PNG, or PDF.',
    primaryKeyword: 'free markdown editor online',
    secondaryKeywords: [
      'markdown viewer online',
      'md editor with preview',
      'open markdown file online',
      'markdown to html online',
      'export markdown to pdf',
      'export markdown to image',
      'markdown editor no sign up',
      'markdown editor without login',
      'fullscreen markdown editor',
    ],
    searchIntent:
      'Developers, documentation teams, and writers who need to edit markdown with instant preview and flexible exports without installing desktop apps.',
    seoTitle: 'Free Markdown Editor Online | Preview, .md Upload, Export PDF/PNG',
    seoDescription:
      'Open and edit Markdown online with live preview, fullscreen split view, editing shortcuts, and export to MD, HTML, PNG, and PDF.',
    h1: 'Online Markdown Viewer and Editor with Real-Time Preview',
    intro:
      'Markdown workspace for writing and reviewing technical docs, README files, notes, and web content with local browser processing.',
    contentBlocks: [
      {
        title: 'Full markdown workflow in one screen',
        paragraphs: [
          'This tool combines raw markdown editing and styled preview in the same workspace so you can write and validate structure side by side.',
          'It supports headings, blockquotes, lists, checklists, links, images, tables, and fenced code blocks, which covers the most common documentation patterns.',
        ],
      },
      {
        title: 'Upload existing .md files and speed up writing with shortcuts',
        paragraphs: [
          'If you already have a markdown file, upload it and continue editing instantly in the browser. You can keep the existing structure and only refine sections before publishing.',
          'The shortcut toolbar helps insert common syntax quickly, including heading levels, list formats, links, image syntax, tables, and code blocks.',
        ],
        list: [
          'Upload .md or .markdown files.',
          'Use fullscreen focus mode with split editor/preview.',
          'Switch between split, editor-only, and preview-only layouts.',
          'Copy rendered HTML when you need embeddable output.',
        ],
      },
      {
        title: 'Export options and practical performance limits',
        paragraphs: [
          'After review, export in the format that matches your workflow: Markdown for version control, HTML for publishing, PNG for visual sharing, and PDF for distribution.',
          'Very large documents with many external images can require more RAM and CPU during PNG/PDF export. In these cases, exporting in sections is a safer approach.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I open an existing markdown file?',
        answer:
          'Yes. Upload .md or .markdown files and continue editing with real-time preview.',
      },
      {
        question: 'Does it have fullscreen editing mode?',
        answer:
          'Yes. Focus mode expands the workspace to full screen and keeps editor and preview side by side on larger displays.',
      },
      {
        question: 'Which export formats are supported?',
        answer:
          'You can export as Markdown (.md), HTML (.html), PNG image, and PDF.',
      },
      {
        question: 'Is my content uploaded to a server?',
        answer:
          'No by default. Editing, rendering, and export are processed locally in your browser.',
      },
      {
        question: 'Does it work on mobile devices?',
        answer:
          'Yes. The interface is responsive and adapts editing/preview layout for smaller screens.',
      },
    ],
  },
  'json-formatter': {
    name: 'JSON Formatter and Minifier',
    shortDescription:
      'Format, minify, and validate JSON for free, with no sign-up, no login, readable error feedback, and quick copy actions.',
    primaryKeyword: 'free json formatter online',
    secondaryKeywords: [
      'json minify online',
      'json pretty print',
      'json validator',
      'format json in browser',
      'json formatter no sign up',
      'json formatter without login',
    ],
    searchIntent:
      'Developers and analysts who need a fast JSON validation and formatting utility, free and with no sign-up.',
    seoTitle: 'Free JSON Formatter Online | Minify, Validate, No Sign-Up',
    seoDescription:
      'Paste JSON to format, minify, and validate syntax in your browser for free, with no sign-up and no login.',
    h1: 'Free JSON Formatter Without Sign-Up and Login',
    intro:
      'Dedicated JSON tool for payload cleanup, syntax checks, and quick output preparation in one place.',
    contentBlocks: [
      {
        title: 'Validate before shipping payloads',
        paragraphs: [
          'The formatter validates JSON syntax before applying transformations, helping you catch malformed payloads early.',
          'Error feedback is designed to be readable so you can fix issues quickly.',
        ],
      },
      {
        title: 'Pretty print and minify in one flow',
        paragraphs: [
          'Switch between formatted output for debugging and minified output for compact transport.',
          'This helps in API testing, incident debugging, and docs preparation workflows.',
        ],
        list: [
          'Pretty print for readability.',
          'Minify for compact payload transfer.',
          'Copy processed output with one click.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does this tool validate invalid JSON?',
        answer:
          'Yes. It checks syntax and returns a readable error message when parsing fails.',
      },
      {
        question: 'Can I both format and minify JSON here?',
        answer:
          'Yes. Both actions are available in the same interface.',
      },
      {
        question: 'Is my JSON uploaded to a server?',
        answer:
          'No by default. Processing runs locally in your browser.',
      },
    ],
  },
  'csv-viewer': {
    name: 'CSV Viewer and Converter',
    shortDescription:
      'Paste CSV or upload file to preview table, auto-detect delimiter, switch separators, and export to XLSX for free.',
    primaryKeyword: 'csv viewer online',
    secondaryKeywords: [
      'csv to xlsx converter',
      'open csv file online',
      'auto detect csv delimiter',
      'change csv separator',
      'csv table viewer',
      'semicolon csv viewer',
      'tab separated csv viewer',
      'csv tool no sign up',
    ],
    searchIntent:
      'Users and developers needing a fast browser tool to inspect CSV as table, handle delimiter differences, and export to XLSX.',
    seoTitle: 'CSV Viewer Online | Auto Delimiter Detection and XLSX Export',
    seoDescription:
      'Paste or upload CSV to preview table, detect separator automatically, switch delimiters, and export as XLSX. Free, no sign-up, no login.',
    h1: 'CSV Viewer Online with Smart Delimiter Detection and XLSX Export',
    intro:
      'Open CSV from paste or upload, review as table, adjust separators, and export spreadsheet output in seconds.',
    contentBlocks: [
      {
        title: 'Smart delimiter detection for mixed CSV sources',
        paragraphs: [
          'CSV exports from different systems may use commas, semicolons, tabs, or pipes. This page detects likely delimiters automatically and renders the table with minimal setup.',
          'If detection is not ideal for your file, you can manually switch the read separator and instantly reparse rows and columns.',
        ],
      },
      {
        title: 'Paste, upload, preview, and export in one flow',
        paragraphs: [
          'You can paste raw CSV text or upload .csv and .txt files. The preview table is optimized for desktop and mobile with internal horizontal scrolling inside the tool card.',
          'After validation, export to XLSX for Excel and spreadsheet workflows, or regenerate CSV using another delimiter when needed.',
        ],
        list: [
          'Read CSV from text paste or file upload.',
          'Auto or manual separator selection.',
          'Table preview with column and row count.',
          'Convert delimiter and copy/download normalized CSV.',
          'Export parsed table to XLSX.',
        ],
      },
      {
        title: 'Privacy and practical limits',
        paragraphs: [
          'Processing happens locally in your browser by default, so CSV content does not need to be sent to a backend for preview or conversion.',
          'Very large files can still consume memory on low-end devices. For better mobile performance, split huge datasets into smaller chunks before inspection.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I both paste CSV and upload a file?',
        answer:
          'Yes. The tool supports both input methods in the same interface.',
      },
      {
        question: 'Is delimiter detection automatic?',
        answer:
          'Yes. The tool detects common separators automatically, and you can override it manually anytime.',
      },
      {
        question: 'Can I export the table as XLSX?',
        answer:
          'Yes. Export to XLSX is available after parsing the CSV.',
      },
      {
        question: 'Is my CSV uploaded to a server?',
        answer:
          'No by default. Parsing and export run locally in your browser.',
      },
    ],
  },
  'text-diff': {
    name: 'Text Comparator and Online Diff',
    shortDescription:
      'Compare two text versions with visual diff, change summary, and list mode for quick audits.',
    primaryKeyword: 'online text comparator',
    secondaryKeywords: [
      'online diff tool',
      'compare two texts',
      'compare contracts online',
      'compare lists online',
      'line by line diff',
      'text changes checker',
      'before after text compare',
      'markdown diff online',
    ],
    searchIntent:
      'Users, developers, and content teams who need to review differences between text versions quickly.',
    seoTitle: 'Text Comparator and Online Diff | Compare Versions with Summary',
    seoDescription:
      'Compare two texts online with word/line/paragraph diff, additions and removals, executive summary, and report export.',
    h1: 'Text Comparator and Online Diff for Versions, Contracts, and Content',
    intro:
      'Use this tool to compare old and new text versions side by side or inline, with practical metrics and export options.',
    contentBlocks: [
      {
        title: 'Compare versions by word, line, paragraph, or list',
        paragraphs: [
          'This page lets you inspect differences between text versions using multiple comparison levels based on your workflow. It works for contracts, documentation, SEO copy, blog updates, and code snippets.',
          'You can switch mode to detect fine-grained changes or broader structural edits without leaving the same interface.',
        ],
      },
      {
        title: 'Practical metrics for review and approval',
        paragraphs: [
          'The result includes similarity score, additions, removals, size delta, and an executive summary to speed up approval cycles.',
          'Optional normalization helps ignore cosmetic differences such as case, accents, extra spaces, punctuation, and line breaks.',
        ],
        list: [
          'Side-by-side diff for visual review.',
          'Inline diff for continuous reading.',
          'Change list for quick auditing.',
          'List comparison mode with common and unique items.',
          'TXT and JSON report export.',
        ],
      },
      {
        title: 'Privacy and usage limits',
        paragraphs: [
          'Text processing runs locally in your browser by default, so content does not need to be sent to a backend for comparison.',
          'Large documents may still require more memory. For mobile stability, compare in smaller sections when needed.',
        ],
      },
    ],
    faq: [
      {
        question: 'How do I compare two texts online?',
        answer:
          'Paste the original and new versions, choose comparison mode, and run compare to generate the diff.',
      },
      {
        question: 'Does it show added and removed content?',
        answer:
          'Yes. The output highlights additions, removals, and a change summary.',
      },
      {
        question: 'Can I compare contracts and code?',
        answer:
          'Yes. It works for contracts, code, markdown, html, and generic text versions.',
      },
      {
        question: 'Is there a mode for comparing lists?',
        answer:
          'Yes. List mode shows common items, unique items, and duplicates by side.',
      },
      {
        question: 'Is my text sent to a server?',
        answer:
          'No by default. Diff processing runs locally in-browser.',
      },
    ],
  },
  'open-graph-preview': {
    name: 'Open Graph Preview and Meta Tag Generator',
    shortDescription:
      'Preview shared links, validate Open Graph and Twitter Card fields, and generate HTML/Next.js snippets.',
    primaryKeyword: 'open graph preview online',
    secondaryKeywords: [
      'link preview tool',
      'open graph validator',
      'twitter card preview',
      'meta tags generator',
      'whatsapp link preview',
      'linkedin preview tool',
      'nextjs metadata generator',
      'open graph tester',
    ],
    searchIntent:
      'Developers and marketers looking to test social link previews and generate consistent metadata.',
    seoTitle: 'Open Graph Preview Online | Validate Link Cards and Generate Meta Tags',
    seoDescription:
      'Preview links for social platforms, validate OG/Twitter fields, and generate HTML and Next.js metadata snippets.',
    h1: 'Open Graph Preview Online with Diagnostics and Meta Tag Generator',
    intro:
      'Test how your URL appears on social cards, fix missing tags, and copy production-ready metadata snippets.',
    contentBlocks: [
      {
        title: 'Preview your link across major platforms',
        paragraphs: [
          'This tool simulates social card appearance for platforms such as Facebook, LinkedIn, WhatsApp, X, and Discord.',
          'You can verify title, description, image, and domain presentation before publishing campaigns or product updates.',
        ],
      },
      {
        title: 'Backend URL audit with deep metadata extraction',
        paragraphs: [
          'The tool uses a backend route to fetch real HTML and parse metadata with fewer browser CORS limitations.',
          'After validation, you can copy raw HTML meta tags or a Next.js metadata object for implementation.',
        ],
        list: [
          'Open Graph and Twitter field diagnostics.',
          'Multi-platform visual preview cards.',
          'Icon, manifest, canonical, alternate, and hreflang extraction.',
          'App links and verification tag extraction.',
          'HTML meta tags and Next.js metadata snippet generation.',
        ],
      },
      {
        title: 'Cache and practical behavior',
        paragraphs: [
          'Even with valid metadata, social platforms may continue showing cached previews temporarily.',
          'If your URL changed recently, allow propagation time and re-check using platform debugging tools when needed.',
        ],
      },
    ],
    faq: [
      {
        question: 'What is Open Graph?',
        answer:
          'Open Graph is a metadata standard used to control how pages appear when shared on social platforms.',
      },
      {
        question: 'Why is my shared link missing image?',
        answer:
          'Common reasons are missing og:image, inaccessible image URL, no HTTPS, or stale social cache.',
      },
      {
        question: 'Can this tool fetch tags automatically from a URL?',
        answer:
          'Yes. It supports URL fetch through a backend route for more reliable cross-origin retrieval.',
      },
      {
        question: 'Can I generate Next.js metadata from this?',
        answer:
          'Yes. The tool outputs a ready-to-use metadata object including openGraph and twitter sections.',
      },
      {
        question: 'What image size works best for social previews?',
        answer:
          'A common baseline is 1200x630 with an absolute HTTPS URL for broad compatibility.',
      },
    ],
  },
  'image-converter': {
    name: 'Image and PDF Converter',
    shortDescription:
      'Convert 20+ image formats and PDF directly in your browser with a fast, free, no-sign-up workflow.',
    primaryKeyword: 'free image to pdf converter',
    secondaryKeywords: [
      'png to jpeg',
      'jpg to pdf',
      'pdf to png',
      'webp to jpg',
      'heic to jpg',
      'tiff to png',
      'avif to png',
      'pdf to image converter',
      'image format converter online',
      'image converter no sign up',
      'pdf converter without login',
    ],
    searchIntent:
      'Users who need fast conversion between many image and PDF formats for free, with no sign-up and no login.',
    seoTitle: 'Image and PDF Converter Online (20+ Formats) | Free, No Sign-Up',
    seoDescription:
      'Convert image and PDF files with local browser processing, no forced sign-up, no login, immediate download, and broad format coverage.',
    h1: 'Free Image and PDF Converter (20+ Formats) Without Sign-Up',
    intro:
      'Convert files between 20+ image formats and PDF with local processing and direct download in just a few steps.',
    contentBlocks: [
      {
        title: 'What this converter solves in real workflows',
        paragraphs: [
          'This tool handles common production tasks such as preparing website assets, adapting file formats for upload portals, turning image files into shareable PDFs, and extracting PDF pages as image files for editing.',
          'The conversion runs in-browser, which reduces upload friction and gives users more control over documents that may contain sensitive or client-specific material.',
        ],
      },
      {
        title: 'Popular conversions for everyday tasks',
        paragraphs: [
          'You can quickly run common conversions such as png to jpeg, jpg to pdf, pdf to png, heic to jpg, and tiff to png without installing desktop software.',
          'The interface keeps the flow simple: upload, pick output format, adjust options if needed, and download the result.',
        ],
        list: [
          'PNG to JPEG for lightweight image delivery without transparency.',
          'JPEG to WEBP for modern web optimization.',
          'Image to PDF for document submission and archival.',
          'PDF to image for editing individual pages in design tools.',
        ],
      },
      {
        title: 'Quality and performance best practices',
        paragraphs: [
          'For lossy outputs such as JPEG and WEBP, quality settings help balance readability and file size. Values around 80-92% are often a practical starting point.',
          'Large PDFs can be converted in smaller page batches to keep mobile performance stable and reduce memory pressure.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I convert both image to PDF and PDF to image?',
        answer:
          'Yes. The tool supports both directions and can export PDF pages as image files.',
      },
      {
        question: 'Is this converter free?',
        answer: 'Yes. Core conversion features are free and available without mandatory sign-up.',
      },
      {
        question: 'Are files uploaded to a server?',
        answer:
          'No. Processing is local in the browser and files are not sent to the site server. HEIC/HEIF input requires a browser that can open those formats; if it cannot, save a JPEG copy on your device first.',
      },
      {
        question: 'Which formats are supported?',
        answer:
          'The tool includes 20+ format options and dedicated conversion pages. Local conversion currently covers PNG, JPEG, WEBP, AVIF, GIF, TIFF, BMP, ICO, SVG, TGA, and PDF flows, while some professional formats depend on browser support.',
      },
      {
        question: 'Does it work on mobile devices?',
        answer:
          'Yes. The interface is responsive and keeps primary actions accessible on smaller screens.',
      },
    ],
  },
  'authenticator-code-generator': {
    name: 'Authenticator Code Generator for Testing',
    shortDescription:
      'Scan an authenticator QR code or paste a Base32 secret/otpauth link to generate local TOTP codes, track expiry, and copy quickly.',
    primaryKeyword: 'authenticator code generator for testing',
    secondaryKeywords: [
      'totp code generator online',
      'scan authenticator qr code',
      'paste base32 authenticator secret',
      '2fa code generator for qa',
      'google authenticator code for testing',
      'otpauth totp generator',
      'two factor code testing tool',
    ],
    searchIntent:
      'Developers and QA teams who need to validate a TOTP flow from a QR code, Base32 secret, or otpauth link without registering a test account in a mobile authenticator.',
    seoTitle: 'Authenticator Code Generator for Testing | TOTP, QR Code, Base32',
    seoDescription:
      'Scan an authenticator QR code or paste Base32/otpauth to generate browser-based TOTP codes, track expiry, copy, and save only for local testing.',
    h1: 'Authenticator Code Generator for Testing with QR Code and TOTP',
    intro:
      'Scan an authenticator QR code or paste a Base32 secret or otpauth link to generate TOTP codes in your browser, track rotation, and copy with one click.',
    contentBlocks: [
      {
        title: 'Generate authenticator codes for test workflows',
        paragraphs: [
          'This tool reads an authenticator setup QR code, a Base32 secret, or the otpauth:// link used by compatible TOTP apps. Once loaded, the temporary code is calculated directly in your browser and refreshes on the interval set by the service, usually every 30 seconds.',
          'You can upload a QR screenshot, use the camera, or paste the secret manually. That is useful when validating OAuth, login, staging, or local environments without repeatedly enrolling the same test secret in a phone app. A standalone six-digit token cannot generate future codes: the QR, Base32 secret, or otpauth link is required.',
        ],
      },
      {
        title: 'Use a QR Code, Base32 secret, or otpauth link',
        paragraphs: [
          'Most setup QR codes contain an otpauth://totp/ link with the account name, issuer, algorithm, number of digits, and expiry period. The tool respects those parameters and supports SHA-1, SHA-256, and SHA-512 when they are included.',
          'If you only have the secret, paste the Base32 value, normally letters A–Z and digits 2–7. Spaces and hyphens are accepted for easier copying. Passwords, recovery codes, and the currently visible one-time token are intentionally not interpreted as TOTP secrets.',
        ],
        list: [
          'Upload an image that contains the setup QR Code.',
          'Scan the QR Code with camera permission in your browser.',
          'Paste a Base32 secret or an otpauth://totp/ link.',
          'Click the displayed code to copy it to the clipboard.',
        ],
      },
      {
        title: 'What the expiry counter means',
        paragraphs: [
          'TOTP is a time-based one-time password. The same secret creates a different value on every period, and the counter shows how long remains before the next rotation. Copy a value before it expires; if a service rejects it, wait for the next rotation or check that your device clock is accurate.',
          'Most services use six digits and 30-second periods. Some QR codes use eight digits, another algorithm, or a different period. Showing those settings helps debug an unexpected test failure without guessing which part of the configuration differs.',
        ],
      },
      {
        title: 'Local saving is for QA, not critical accounts',
        paragraphs: [
          'When you choose to save an entry, its secret stays only in this browser’s localStorage and is used to build your local testing list. The QR code, secret, and temporary code are not sent to this tool’s server by default. LocalStorage can still be accessible to people with access to the browser profile, malicious extensions, or device backups.',
          'Use saving for disposable accounts, development, staging, and manual QA. For personal, financial, administrative, or production accounts, use a trusted mobile authenticator, a password manager with TOTP, or a security key. Remove saved entries after testing, especially on shared computers.',
        ],
      },
      {
        title: 'Security limits and good practices',
        paragraphs: [
          'This tool works with time-based TOTP codes. It does not replace push confirmation, SMS, FIDO2/WebAuthn security keys, or recovery codes. Other QR formats cannot be turned into a valid second factor unless they contain compatible TOTP setup data.',
          'Never share the secret key, enrollment QR, or screenshots of that setup. Anyone who has the secret can generate the same temporary codes while it remains active. After a test, revoke or rotate the secret in the issuing service if it was used outside an isolated environment.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I paste only the current six-digit code?',
        answer:
          'Not to generate future codes. The current token expires and does not contain the required secret. Paste the Base32 secret, otpauth:// link, or scan the setup QR Code instead.',
      },
      {
        question: 'Are QR scanning and TOTP calculation sent to a server?',
        answer:
          'No. The image, secret, and code calculation are handled locally in your browser. Setup data is not sent to a server by default.',
      },
      {
        question: 'Is it safe to save an account in the list?',
        answer:
          'Saving uses this browser’s localStorage, so it is intended only for testing and non-critical accounts on a trusted device. Use a dedicated authenticator for important accounts.',
      },
      {
        question: 'Why did a service reject the code shown here?',
        answer:
          'Check that the secret matches the service enrollment, your device clock is synced, and the value did not expire during submission. Also inspect the displayed digit, period, and algorithm settings.',
      },
      {
        question: 'Does it work with Google Authenticator, Microsoft Authenticator, and Authy?',
        answer:
          'It works when the QR code or secret follows the TOTP/otpauth standard. App-specific sync, push, or backup features are outside this tool.',
      },
    ],
  },
  'qr-code-generator': {
    name: 'QR Code Generator with Logo',
    shortDescription:
      'Create QR codes for text or URLs for free, with no sign-up, no login, logo branding, and export to multiple formats.',
    primaryKeyword: 'free qr code generator',
    secondaryKeywords: [
      'qr code generator no sign up',
      'create qr code online',
      'qr code with logo',
      'custom qr code generator',
      'qr code png download',
      'qr code pdf export',
      'qr code without login',
      'unlimited qr code generator',
    ],
    searchIntent:
      'Users who need fast QR generation for free, with no sign-up, no login, branding controls, and immediate download.',
    seoTitle: 'Free QR Code Generator Without Sign-Up or Login | PNG, SVG, PDF',
    seoDescription:
      'Generate QR codes online for free with no registration. Customize colors, add a center logo, and export PNG, JPEG, WEBP, SVG, or PDF.',
    h1: 'Free QR Code Generator Without Sign-Up or Login',
    intro:
      'Paste text, URL, payment payload, or any content and generate a free QR code in seconds. Customize style, add a center logo, and export in PNG, JPEG, WEBP, SVG, or PDF.',
    contentBlocks: [
      {
        title: 'How to use the QR Code Generator',
        paragraphs: [
          'Insert your content in the main field and the QR preview is rendered in real time directly in the browser. You can use plain text, links, payment payloads, and operational identifiers.',
          'The tool is free, does not require sign-up, and allows unlimited generation. You can create production and test variants quickly for campaigns, internal processes, and support operations.',
          'After generation, adjust visual settings such as module color, background color, shape style, margin, error correction level, and image size. You can also add a center logo for stronger branding.',
        ],
      },
      {
        title: 'Free, no sign-up, and unlimited usage',
        paragraphs: [
          'This generator is built to remove friction: no registration form, no subscription, and no artificial usage gate. Create and download QR codes immediately.',
          'That is useful for fast-moving workflows such as customer support, logistics labels, restaurant menus, onboarding materials, and paid media campaigns with frequent URL changes.',
        ],
      },
      {
        title: 'Scanning and readability best practices',
        paragraphs: [
          'For robust scanning, keep high contrast between the QR modules and the background. Avoid oversized center logos, because they reduce readable code area.',
          'If you plan to print the QR, test it on multiple devices before distribution. For screen usage, validate minimum size on both mobile and desktop under different lighting conditions.',
        ],
        list: [
          'Use dark modules on a light background for maximum contrast.',
          'Keep the logo compact with proper inner margin.',
          'Test with both iOS and Android scanners before publishing.',
        ],
      },
      {
        title: 'Privacy and local processing',
        paragraphs: [
          'QR generation runs locally in your browser. Text input, logo image, and exported files are not uploaded to a server by default in this tool.',
          'This model reduces latency, improves user control, and supports sensitive contexts such as temporary links, internal operations, and onboarding payloads.',
        ],
      },
    ],
    faq: [
      {
        question: 'Is this QR Code Generator really free?',
        answer:
          'Yes. You can generate and download QR codes for free with no account, no login, and no hidden payment flow.',
      },
      {
        question: 'Is there any daily or file usage limit?',
        answer:
          'There is no practical limit in the interface. You can generate as many QR codes as you need for personal or business use.',
      },
      {
        question: 'Can I create a QR code with a center logo?',
        answer:
          'Yes. Upload an image and the tool places it in the center area. After customization, test scanning before publishing.',
      },
      {
        question: 'Which download formats are available?',
        answer:
          'You can export PNG, JPEG, WEBP, SVG, and PDF. Compatible browsers can also copy the QR image to clipboard.',
      },
      {
        question: 'Is my content sent to a server?',
        answer:
          'No. Processing is local in your browser and entered content is not transmitted to a backend by default.',
      },
    ],
  },
  'invisible-character': {
    name: 'Invisible Character for Fortnite and Games',
    shortDescription:
      'Copy invisible characters for Fortnite, Free Fire, COD Mobile, Discord, and more with nickname variants, Unicode detection, and remover.',
    primaryKeyword: 'invisible character fortnite',
    secondaryKeywords: [
      'fortnite invisible name',
      'blank name fortnite',
      'free fire invisible name',
      'invisible name cod mobile',
      'invisible text discord',
      'blank character copy paste',
      'invisible username generator',
      'invisible character for games',
    ],
    searchIntent:
      'Players and social users who want to copy and test hidden Unicode patterns for Fortnite display names, game nicknames, and profiles.',
    seoTitle: 'Invisible Character for Fortnite and Games | Copy and Paste',
    seoDescription:
      'Copy an invisible character with one tap for Fortnite, Discord, Roblox, and more. 20 options to try, a nickname builder, and a detector. Free.',
    h1: 'Invisible Character for Fortnite, Free Fire, COD, and Discord',
    intro:
      'Copy an invisible character with one tap and paste it into Fortnite, Free Fire, Discord, and more. If a game rejects it, there are 20 options to try.',
    contentBlocks: [
      {
        title: 'How to use an invisible character in Fortnite and other games',
        paragraphs: [
          'Choose your game or social app and tap copy, then paste into the name field. To combine it with a nickname, type the name and choose where the invisible part goes: before, after, in the middle, on both sides, or on its own.',
          'Games change their name filters, so no single character works forever. The list includes combinations with Hangul Filler, Braille Blank, and zero-width characters, so you can move to another option quickly.',
        ],
      },
      {
        title: 'The 20 options to copy',
        paragraphs: [
          'There are 7 combinations and 13 single characters. The one recommended for your platform comes first. If it is rejected, tap another: it is copied right away and also applied to your nickname.',
          'Single characters include U+3164, U+2800, U+200B, U+200C, U+200D, U+2060, and U+FEFF. Each option shows its Unicode code.',
        ],
        list: [
          'Copy one invisible character for quick tests.',
          'Copy another of the 20 options when the first one fails.',
          'Place the invisible part before, after, or inside a nickname.',
          'Inspect and remove hidden characters from pasted text.',
        ],
      },
      {
        title: 'Detector, remover, and practical limits',
        paragraphs: [
          'Paste any nickname into the detector to count visible and invisible characters, inspect code points, and generate a clean version without hidden Unicode.',
          'Generation and detection run locally in your browser by default. No pattern guarantees 100% approval because platforms can change validation rules at any time.',
        ],
      },
    ],
    faq: [
      {
        question: 'Which invisible character works best for Fortnite?',
        answer:
          'There is no fixed guarantee, but zero-width combinations, Hangul Filler (U+3164), and Braille Blank (U+2800) are good first options. Test the 2 to 4-character combinations.',
      },
      {
        question: 'The first character was rejected. What now?',
        answer:
          'Tap another option in the list, which copies it right away, or change where the invisible part sits in your nickname. Combinations of 2 to 4 characters are a good next try.',
      },
      {
        question: 'Can I detect and remove hidden characters?',
        answer:
          'Yes. The detector lists hidden Unicode code points and creates a cleaned version of the pasted text.',
      },
      {
        question: 'Are my inputs sent to a server?',
        answer:
          'No by default. Character generation and detection are processed locally in your browser.',
      },
    ],
  },
  'cpf-generator': {
    name: 'Valid CPF Generator',
    shortDescription:
      'Generate valid CPF numbers for tests with punctuation or plain digits, free, no sign-up, no login, and quick copy actions.',
    primaryKeyword: 'free valid cpf generator',
    secondaryKeywords: [
      'cpf generator for testing',
      'create valid cpf',
      'cpf with punctuation',
      'cpf without punctuation',
      'cpf list generator',
      'cpf no sign up',
      'cpf without login',
      'cpf for qa tests',
    ],
    searchIntent:
      'Developers, QA teams, and analysts who need valid CPF samples for form validation and integration tests without sign-up.',
    seoTitle: 'Free Valid CPF Generator | With or Without Punctuation',
    seoDescription:
      'Create valid CPF numbers online for testing with punctuation toggle, batch generation, and one-click copy. Free, no sign-up, no login.',
    h1: 'Free Valid CPF Generator with Fast Copy and No Sign-Up',
    intro:
      'Generate mathematically valid CPF numbers in seconds for testing workflows, with output options for formatted or plain digits.',
    contentBlocks: [
      {
        title: 'Generate valid CPF numbers for realistic test data',
        paragraphs: [
          'This tool creates CPF values using the official check-digit algorithm, so generated numbers pass standard validation rules used in forms and APIs.',
          'You can switch between formatted output (000.000.000-00) and plain numeric output (00000000000) depending on your validation pipeline.',
        ],
      },
      {
        title: 'Practical use cases for product, QA, and development teams',
        paragraphs: [
          'Teams often need realistic but synthetic identifiers to test onboarding forms, anti-fraud validations, and internal registration flows.',
          'Batch generation plus copy actions reduce manual work when filling spreadsheets, seed fixtures, and repeated test scenarios.',
        ],
        list: [
          'Validate CPF mask behavior in front-end forms.',
          'Test payload rules in backend endpoints.',
          'Create synthetic records for staging environments.',
          'Switch output format to match third-party integrations.',
        ],
      },
      {
        title: 'Privacy and usage limits',
        paragraphs: [
          'Generation runs locally in the browser by default, with no mandatory upload to a server.',
          'Use generated CPF values only for testing and non-production simulations, never for real identity operations.',
        ],
      },
    ],
    faq: [
      {
        question: 'Do generated numbers pass CPF validation?',
        answer:
          'Yes. The generator follows official CPF check-digit rules, producing valid values for testing scenarios.',
      },
      {
        question: 'Can I choose with or without punctuation?',
        answer:
          'Yes. You can output CPF values with punctuation or as plain digits only.',
      },
      {
        question: 'Can I copy multiple CPFs at once?',
        answer:
          'Yes. You can copy the whole generated list at once or copy each CPF individually.',
      },
      {
        question: 'Do I need to create an account?',
        answer:
          'No. The tool is free and available without sign-up or login.',
      },
      {
        question: 'Is input data sent to a server?',
        answer:
          'No by default. Generation happens locally in your browser.',
      },
    ],
  },
  'gerador-pessoa-fake': {
    name: 'Fake Person Generator for Testing',
    shortDescription:
      'Generate coherent fictional profiles with valid CPF, realistic RG, address, phone, and email for QA, automation, and staging datasets.',
    primaryKeyword: 'fake person generator brazil',
    secondaryKeywords: [
      'fake data generator brazil',
      'generate fake cpf and rg',
      'test user generator',
      'mock profile generator',
      'fake identity for testing',
      'brazilian test data generator',
      'fake signup data',
      'qa fixture generator',
    ],
    searchIntent:
      'Developers, QA teams, and analysts needing coherent synthetic person profiles for forms, APIs, and database fixtures.',
    seoTitle: 'Fake Person Generator for Testing | CPF, RG, Address, Email',
    seoDescription:
      'Create fictional yet coherent Brazil-focused profiles with valid CPF, realistic RG, city/state/DDD/ZIP consistency, and export to JSON, CSV, and SQL.',
    h1: 'Fake Person Generator for Testing with Coherent Brazil Data',
    intro:
      'Generate complete fictional profiles for QA and development with coherent CPF, RG, age, birth date, zodiac, address, phone, and email.',
    contentBlocks: [
      {
        title: 'Coherent synthetic identity generation for technical workflows',
        paragraphs: [
          'This tool generates fictional people for testing pipelines, not real identities. It combines name, age, birth date, and contact fields into coherent records.',
          'The focus is Brazil-specific testing quality, including valid CPF generation, realistic RG format, and location consistency across state, city, DDD, and ZIP range.',
        ],
      },
      {
        title: 'Output modes for QA and engineering teams',
        paragraphs: [
          'You can generate complete profiles or use dev presets for only emails, only CPF/RG, or only phone numbers. This reduces noisy fields when building targeted test cases.',
          'Each run can be copied by field, by card, or exported as text, JSON, CSV, and SQL insert statements for direct integration with fixtures and staging databases.',
        ],
        list: [
          'Exact age or age-range generation with matching birth date.',
          'Optional parent names, extra biological fields, and generated passwords.',
          'Fixed seed support for reproducible runs.',
          'Popular email domain control (Gmail, Hotmail, Outlook, Yahoo).',
        ],
      },
      {
        title: 'Responsible usage and privacy',
        paragraphs: [
          'Generated records are fictional and should be used only in testing, QA, and non-production simulations.',
          'Processing runs locally in the browser by default and does not require mandatory sign-up or login.',
        ],
      },
    ],
    faq: [
      {
        question: 'Are generated people real?',
        answer:
          'No. Profiles are synthetic and intended only for testing and development workflows.',
      },
      {
        question: 'Does the generated CPF pass validation rules?',
        answer:
          'Yes. CPF values are generated with valid check digits for typical validation logic.',
      },
      {
        question: 'Can I export generated profiles?',
        answer:
          'Yes. You can copy or export results as text, JSON, CSV, and SQL insert format.',
      },
      {
        question: 'Can I force email domains like gmail.com or hotmail.com?',
        answer:
          'Yes. You can pick fixed popular domains or use random selection among common providers.',
      },
      {
        question: 'Is data uploaded to a server?',
        answer:
          'No by default. Generation runs locally in your browser.',
      },
    ],
  },
  sorteador: {
    name: 'Complete Random Picker',
    shortDescription:
      'Draw names and numbers with smart parsing, wheel mode, multiple winners, weighted logic, and shareable links.',
    primaryKeyword: 'random picker online',
    secondaryKeywords: [
      'name picker online',
      'number picker tool',
      'wheel picker',
      'raffle picker',
      'draw names without repetition',
      'draw multiple winners',
      'weighted random picker',
      'shuffle list online',
    ],
    searchIntent:
      'People who need to quickly draw names or numbers with configurable rules and transparent randomization.',
    seoTitle: 'Complete Random Picker Online | Names, Numbers, Wheel',
    seoDescription:
      'Paste any list and draw winners with smart separator detection, wheel animation, weighted probability, CSV export, and shareable URL.',
    h1: 'Complete Online Random Picker for Names and Numbers',
    intro:
      'Paste a list, auto-detect separators, run instant or suspense draws, and share reproducible random setups by URL.',
    contentBlocks: [
      {
        title: 'Smart list parsing for fast everyday draws',
        paragraphs: [
          'The picker supports comma, line break, space, tab, dot, pipe, slash, and semicolon separators. This makes pasted data from spreadsheets and chats work instantly.',
          'You can also switch to manual list editing, remove duplicates, trim extra spaces, ignore empty tokens, and parse weighted items such as Name (2x).',
        ],
      },
      {
        title: 'Draw modes for practical use cases',
        paragraphs: [
          'Use simple draw, no repetition, with repetition, or full shuffle order depending on your flow. Multi-winner draws and winner history blocking are supported.',
          'For engagement scenarios, the tool includes suspense timing, roulette-style visual mode, simulation of 1000 runs, and transparency fields for seed and algorithm.',
        ],
        list: [
          'Draw 1 or many winners in one run.',
          'Enable weighted probability for priority items.',
          'Generate and replace numeric ranges automatically.',
          'Copy result, export CSV, and share setup link.',
        ],
      },
      {
        title: 'Privacy and transparency',
        paragraphs: [
          'Randomization uses local browser entropy and processing remains local by default.',
          'No sign-up is required, and generated results can be audited through visible algorithm and seed references.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I draw multiple names without repetition?',
        answer:
          'Yes. Choose no-repetition mode and set the number of winners you need.',
      },
      {
        question: 'Does it support weighted random draw?',
        answer:
          'Yes. You can enable weights and parse formats like Name (2x) for higher probability.',
      },
      {
        question: 'Can I use it as a random number picker?',
        answer:
          'Yes. Numeric lists are detected automatically and range generation is available.',
      },
      {
        question: 'Can I share the same draw configuration?',
        answer:
          'Yes. The tool can generate shareable URLs with list and draw parameters.',
      },
      {
        question: 'Is processing local?',
        answer:
          'Yes. Parsing and draw execution run in-browser by default.',
      },
    ],
  },
  'calculadora-juros-compostos': {
    name: 'Compound Interest Calculator',
    shortDescription:
      'Simulate investment growth with monthly deposits, compare simple vs compound, and calculate required contribution or required rate.',
    primaryKeyword: 'compound interest calculator online',
    secondaryKeywords: [
      'investment calculator with monthly contribution',
      'future value calculator',
      'required contribution calculator',
      'required rate calculator',
      'simple vs compound interest',
      'monthly return simulator',
      'goal-based investment calculator',
      'inflation adjusted investment calculator',
    ],
    searchIntent:
      'People planning savings and investment scenarios who need clear projections, contribution planning, and target-rate estimation.',
    seoTitle: 'Compound Interest Calculator Online | Monthly Deposits and Goals',
    seoDescription:
      'Calculate compound interest with initial amount, monthly contribution, rate, and period. View chart, detailed table, simple-interest comparison, and target planning.',
    h1: 'Compound Interest Calculator with Monthly Contribution and Goal Modes',
    intro:
      'Run investment projections, estimate required monthly contribution for a target, and solve required rate with a practical multi-mode calculator.',
    contentBlocks: [
      {
        title: 'Three calculator modes in one page',
        paragraphs: [
          'Invest mode projects growth with initial capital, monthly deposits, rate frequency, and period frequency. Results include final amount, total invested, and total interest.',
          'Goal mode solves the monthly contribution needed to reach a final target. Required-rate mode estimates the monthly and yearly rate needed to hit a specific amount.',
        ],
      },
      {
        title: 'Practical financial planning outputs',
        paragraphs: [
          'The interface includes growth chart, detailed monthly/yearly table, text summary, CSV export, and shareable URL for scenario collaboration.',
          'You can also compare simple versus compound interest and optionally apply annual inflation to inspect nominal vs real purchasing power.',
        ],
        list: [
          'Automatic conversion between monthly and yearly rates.',
          'Contribution timing toggle (period start or end).',
          'Detailed rows with opening balance, contribution, interest, and closing balance.',
          'Quick-copy summary for reports and discussion.',
        ],
      },
      {
        title: 'Important interpretation limits',
        paragraphs: [
          'Projected values are mathematical estimates and do not account for taxes, platform fees, asset volatility, or credit risk unless modeled separately.',
          'Use multiple scenarios with conservative and optimistic rates to make planning decisions with better risk awareness.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does the calculator support monthly contributions?',
        answer:
          'Yes. You can set recurring monthly deposits and choose whether deposits happen at the start or end of each period.',
      },
      {
        question: 'Can I calculate how much I need to invest monthly to reach a goal?',
        answer:
          'Yes. Goal mode estimates the required monthly contribution based on target amount, period, and interest rate.',
      },
      {
        question: 'Can I discover the required rate for a target amount?',
        answer:
          'Yes. Required-rate mode solves the monthly and yearly equivalent rate needed for your target.',
      },
      {
        question: 'Does it compare simple and compound interest?',
        answer:
          'Yes. You can enable side-by-side comparison to visualize the compounding effect.',
      },
      {
        question: 'Is the calculation local?',
        answer:
          'Yes. Computation runs in your browser by default.',
      },
    ],
  },
  'password-generator': {
    name: 'Strong Password Generator',
    shortDescription:
      'Create strong passwords with custom length and character options, free, with no sign-up and no login.',
    primaryKeyword: 'free strong password generator',
    secondaryKeywords: [
      'secure password generator online',
      'random password creator',
      'password with symbols',
      'password with letters and numbers',
      'password generator no sign up',
      'password generator without login',
      'strong password for accounts',
      'custom length password',
    ],
    searchIntent:
      'Users who need to generate strong passwords quickly for personal accounts, work systems, and testing flows.',
    seoTitle: 'Free Strong Password Generator | Letters, Numbers, Symbols',
    seoDescription:
      'Generate strong passwords online with custom length, character selection, automatic refresh, and one-click copy. Free, no sign-up, no login.',
    h1: 'Free Strong Password Generator with Fast Copy',
    intro:
      'Generate secure passwords instantly with full control over size and character types, including uppercase, lowercase, numbers, and symbols.',
    contentBlocks: [
      {
        title: 'Build stronger passwords in a few clicks',
        paragraphs: [
          'This tool combines uppercase letters, lowercase letters, numbers, and symbols to generate stronger random passwords for practical use.',
          'The output updates automatically when you change length or character options, which speeds up password policy testing.',
        ],
      },
      {
        title: 'Where this password generator helps in real life',
        paragraphs: [
          'Many people still reuse short and predictable passwords. A configurable generator helps create unique credentials for each account.',
          'With regenerate and copy actions, the workflow is faster for onboarding, account resets, and QA credential preparation.',
        ],
        list: [
          'Create stronger passwords for email and SaaS logins.',
          'Generate temporary credentials for support operations.',
          'Prepare test passwords for staging and QA environments.',
          'Match specific password policies by toggling character sets.',
        ],
      },
      {
        title: 'Privacy and practical limits',
        paragraphs: [
          'Password generation runs locally in the browser by default, without mandatory server submission.',
          'The length field has no fixed UI cap, but very large values may require more processing time depending on device performance.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does the password update automatically?',
        answer:
          'Yes. The password updates automatically when you change length or character options, and you can also click regenerate.',
      },
      {
        question: 'Can I choose which character types are used?',
        answer:
          'Yes. You can enable or disable uppercase, lowercase, numbers, and symbols.',
      },
      {
        question: 'Is there a maximum length?',
        answer:
          'There is no fixed maximum in the interface. For very large lengths, generation time depends on your device.',
      },
      {
        question: 'Can I copy the generated password with one click?',
        answer:
          'Yes. Use the copy button to send the current password directly to your clipboard.',
      },
      {
        question: 'Is the password sent to a server?',
        answer:
          'No by default. Generation happens locally in your browser.',
      },
    ],
  },
  'base64-image-viewer': {
    name: 'Base64 Image Viewer',
    shortDescription:
      'Paste Base64, preview image instantly, and download in multiple formats for free, with no sign-up and no login.',
    primaryKeyword: 'base64 image viewer online',
    secondaryKeywords: [
      'base64 to image converter',
      'decode image base64',
      'view base64 image',
      'base64 to png',
      'base64 to jpeg',
      'open base64 as image',
      'download image from base64',
      'data url image viewer',
    ],
    searchIntent:
      'Developers and technical users who need to paste Base64 and preview image output immediately before downloading.',
    seoTitle: 'Base64 Image Viewer Online | Instant Preview and Download',
    seoDescription:
      'Paste Base64 and preview image in real time. Download in multiple formats with local conversion, free, no sign-up, no login.',
    h1: 'Free Base64 Image Viewer with Instant Preview',
    intro:
      'Decode Base64 image strings instantly, preview side by side, and export to multiple image formats in one workflow.',
    contentBlocks: [
      {
        title: 'Turn Base64 text into a visible image',
        paragraphs: [
          'This tool decodes Base64 input and renders the image immediately in your browser, helping you validate payload content quickly.',
          'After previewing, you can download the decoded image in original form or export to common formats such as PNG, JPEG, WEBP, and SVG.',
        ],
      },
      {
        title: 'Practical workflows for API and support teams',
        paragraphs: [
          'It is useful when backend services return image data as Base64 inside JSON responses or webhook payloads.',
          'The side-by-side preview and format export flow reduce manual debugging steps during integrations and QA checks.',
        ],
        list: [
          'Validate Base64 image payloads from APIs.',
          'Decode data URLs into downloadable files.',
          'Convert decoded output to another format.',
          'Review images without external desktop software.',
        ],
      },
      {
        title: 'Privacy and practical limits',
        paragraphs: [
          'Decoding and rendering happen locally in the browser by default, without mandatory server upload.',
          'Large Base64 strings may require more memory and processing time depending on device performance.',
        ],
      },
    ],
    faq: [
      {
        question: 'Do I need to upload Base64 content to a server?',
        answer:
          'No by default. Decoding and preview run locally in your browser.',
      },
      {
        question: 'Does it support both data URL and raw Base64?',
        answer:
          'Yes. You can paste either format and define a fallback MIME type for raw Base64 content.',
      },
      {
        question: 'Can I download in different image formats?',
        answer:
          'Yes. After decoding, you can export to multiple image formats available in the tool.',
      },
      {
        question: 'Is preview updated instantly?',
        answer:
          'Yes. The preview updates automatically as soon as the Base64 input is valid.',
      },
      {
        question: 'Is this tool free?',
        answer:
          'Yes. It is free to use with no sign-up and no mandatory login.',
      },
    ],
  },
  'image-to-base64': {
    name: 'Image to Base64 Generator',
    shortDescription:
      'Upload an image and generate Base64 automatically with preview, one-click copy, and output mode selection.',
    primaryKeyword: 'image to base64 generator online',
    secondaryKeywords: [
      'convert image to base64',
      'png to base64',
      'jpg to base64',
      'image data url generator',
      'base64 encoder image',
      'copy image base64',
      'base64 from image online',
      'image base64 converter free',
    ],
    searchIntent:
      'Users and developers who need to encode image files as Base64 quickly for APIs, front-end usage, and testing.',
    seoTitle: 'Image to Base64 Generator | Convert Image to Base64 Online',
    seoDescription:
      'Upload image and generate Base64 instantly with preview, copy button, and data URL mode. Free, no sign-up, no login.',
    h1: 'Free Image to Base64 Generator with Instant Preview and Copy',
    intro:
      'Convert image files to Base64 automatically, choose output mode, and copy the result in one click.',
    contentBlocks: [
      {
        title: 'Encode images as Base64 for real integrations',
        paragraphs: [
          'This tool converts uploaded images to Base64 for practical usage in API payloads, inline web assets, and technical configurations.',
          'You can choose image output format before encoding and switch between full data URL output or Base64-only text.',
        ],
      },
      {
        title: 'Common day-to-day use cases',
        paragraphs: [
          'Teams use Base64 output for quick prototypes, API examples, and environments where sending separate files is not ideal.',
          'With preview, copy, and TXT download, the workflow is optimized for development, QA, and technical support.',
        ],
        list: [
          'Generate Base64 for API requests.',
          'Create data URLs for direct HTML/CSS usage.',
          'Copy Base64 strings into test tools quickly.',
          'Download Base64 output as text for team sharing.',
        ],
      },
      {
        title: 'Privacy and performance notes',
        paragraphs: [
          'Image encoding runs locally in the browser by default, without mandatory server transfer.',
          'Large images create long Base64 strings, so final size depends on resolution and selected format.',
        ],
      },
    ],
    faq: [
      {
        question: 'Is my uploaded image sent to a server?',
        answer:
          'No by default. Conversion to Base64 is processed locally in your browser.',
      },
      {
        question: 'Can I copy Base64 with one click?',
        answer:
          'Yes. Use the copy action to place the generated Base64 directly in your clipboard.',
      },
      {
        question: 'Can I choose between data URL and raw Base64?',
        answer:
          'Yes. You can switch output mode depending on your target integration requirement.',
      },
      {
        question: 'Can I change image format before encoding?',
        answer:
          'Yes. The tool allows selecting supported output image formats before Base64 generation.',
      },
      {
        question: 'Does it work on mobile devices?',
        answer:
          'Yes. The interface is responsive and supports upload, preview, and copy on mobile.',
      },
    ],
  },
  'image-compression': {
    name: 'Batch Image Compressor',
    shortDescription:
      'Compress multiple images online with adjustable compression level, estimated output size, and preview before download.',
    primaryKeyword: 'compress image online free',
    secondaryKeywords: [
      'image compressor online',
      'reduce image size',
      'photo compressor online',
      'batch image compression',
      'jpeg compressor',
      'webp compressor',
      'shrink image file',
      'image size reducer',
      'image optimizer for website',
      'image compressor no sign up',
    ],
    searchIntent:
      'Users who need to reduce image size quickly with compression control and before/after preview.',
    seoTitle: 'Free Online Image Compressor in Batch | Reduce Image Size',
    seoDescription:
      'Compress many images at once with adjustable compression level, output-size estimate, preview before download, and local browser processing.',
    h1: 'Free Batch Image Compressor with Size Estimate and Preview',
    intro:
      'Upload multiple images, choose compression intensity, preview results, and download compressed files in batch.',
    contentBlocks: [
      {
        title: 'How batch image compression works',
        paragraphs: [
          'This tool lets you upload multiple images at once, define the compression level, and process all files locally in your browser.',
          'Before compression, each file shows an estimated output size so you can choose a lighter or stronger setting with fewer retries.',
        ],
      },
      {
        title: 'Control output size and quality in one workflow',
        paragraphs: [
          'You can keep the original format or convert to JPEG/WEBP for better size reduction, depending on your publishing needs.',
          'Each file displays original and compressed preview, final size, and reduction percentage to speed up approval before download.',
        ],
        list: [
          'Light compression for better visual fidelity.',
          'Medium compression for size and quality balance.',
          'Strong compression for smaller uploads.',
          'Batch processing for many images in one run.',
        ],
      },
      {
        title: 'Privacy and practical limits',
        paragraphs: [
          'Image processing runs locally by default, without automatic upload to a server.',
          'Very large images can take longer depending on available memory and CPU, especially on mobile devices.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I compress several images at once?',
        answer:
          'Yes. Multi-file upload is supported and each file keeps an individual status in the batch.',
      },
      {
        question: 'Can I choose how strong compression should be?',
        answer:
          'Yes. Use the compression slider to set lighter or more aggressive reduction.',
      },
      {
        question: 'Is output-size estimate exact?',
        answer:
          'It is an estimate based on selected settings. Actual size can vary by image content, dimensions, and format.',
      },
      {
        question: 'Are images uploaded to a server?',
        answer:
          'No by default. Compression runs locally in your browser.',
      },
      {
        question: 'Does this work on mobile?',
        answer:
          'Yes. The layout is responsive and works on mobile screens as well.',
      },
    ],
  },
  'instagram-image-optimizer': {
    name: 'Instagram Image Optimizer',
    shortDescription:
      'Prepare photos for Feed, Carousel, Stories, or Reel covers with adjustable crop, comparison, and batch download.',
    primaryKeyword: 'resize image for instagram',
    secondaryKeywords: [
      'instagram image resizer',
      'instagram photo dimensions',
      'crop photo for instagram story',
      'prepare carousel images for instagram',
      '3:4 instagram image',
    ],
    searchIntent:
      'People who need to adjust photo framing and dimensions for Instagram before downloading and publishing manually.',
    seoTitle: 'Instagram Image Optimizer | Crop, Feed, Stories, and Reels',
    seoDescription:
      'Prepare photos for Feed, Carousel, Stories, and Reel covers. Reposition the crop, compare before and after, and download images processed in your browser.',
    h1: 'Instagram Image Optimizer with Crop and Preview',
    intro:
      'Choose a destination, adjust the crop if needed, compare the prepared image, and download it. Processing runs in your browser.',
    contentBlocks: [
      {
        title: 'Prepare the framing before you publish',
        paragraphs: [
          'The Instagram image optimizer adjusts a photo for Feed, Carousel, Story, or Reel cover. Choose a destination and drag or zoom the crop frame to check what will remain in the exported image.',
          'The vertical 3:4 Feed preset uses 1080 × 1440 pixels as a reference. Instagram also accepts other photo shapes, such as 4:5, square, and landscape within its published limits. Stories and Reel covers use 9:16 as a visual reference; Instagram may still make its own adjustments when you publish.',
        ],
      },
      {
        title: 'What changes in the prepared file',
        paragraphs: [
          'Images larger than the selected destination are reduced without automatic upscaling. If the selected shape differs from the original, the exported file is cropped. JPEG is the default for photos, while PNG stays PNG to avoid removing transparency or degrading graphics without an explicit choice.',
          'When the image already fits the selected shape and dimensions, Automatic keeps the original bytes. This avoids needless re-encoding. Cropping, resizing, or changing format creates a new file and may remove metadata such as location; browser decoding and encoding can also change color profiles or HDR appearance.',
        ],
        list: [
          'Vertical 3:4 Feed, 4:5 portrait, square, or landscape.',
          'Stories and Reel covers in 9:16; profile in 1:1.',
          'Optional position and zoom adjustment for each photo.',
          'Before-and-after comparison, individual downloads, and batch ZIP.',
          'Optional local record of publishing conditions and your preference after comparing in Instagram.',
        ],
      },
      {
        title: 'Privacy and limits',
        paragraphs: [
          'Images are not sent to a server: reading, cropping, and export happen in your browser. The original remains available for comparison and can be downloaded unchanged. EXIF orientation and HEIC support depend on the browser and device codecs; if a photo cannot be opened, save a JPEG copy and try again.',
          'The exported file is a technical preparation, not a simulation of Instagram compression. Instagram may recompress images after publication, so a prepared version is not guaranteed to look better on every device. Compare alternatives by publishing them under the same conditions and checking the result in Instagram.',
          'After comparing, you can save a local note with the device, Instagram version, post type, and conditions used. This history stays in this device’s browser and does not contain images.',
        ],
      },
    ],
    faq: [
      {
        question: 'Are my images uploaded to a server?',
        answer:
          'No. Selection, cropping, resizing, and export happen in your browser. The tool does not upload photos to a server.',
      },
      {
        question: 'Does Instagram accept 3:4 photos?',
        answer:
          'Yes. Instagram announced support for 3:4 photos in Feed posts and carousels. The app may still process images when you publish.',
      },
      {
        question: 'Does this guarantee Instagram will not compress my photo?',
        answer:
          'No. Instagram may recompress images during publishing. This tool prepares a file but cannot predict the platform’s final result.',
      },
      {
        question: 'Can I keep the image unchanged?',
        answer:
          'Yes. Choose Keep original to use the same bytes. Automatic mode also keeps a photo without re-encoding when it already fits the destination.',
      },
      {
        question: 'Which image formats can I use?',
        answer:
          'JPEG, PNG, and WebP are the most compatible. HEIC/HEIF may open in some browsers; if your device has no compatible codec, save the photo as JPEG first.',
      },
    ],
  },
  'remover-fundo-imagem': {
    name: 'Chroma Key Image Background Remover',
    shortDescription:
      'Remove green, magenta, white, or custom-color image backgrounds and download a transparent PNG at original size.',
    primaryKeyword: 'chroma key image background remover',
    secondaryKeywords: [
      'remove green screen from image',
      'remove magenta background',
      'remove white background from image',
      'chroma key online',
      'transparent png maker',
      'remove image background without quality loss',
      'background remover no sign up',
      'transparent background image',
      'png background remover',
      'despill chroma key image',
    ],
    searchIntent:
      'Users who need to remove a chroma background from an image and export a transparent PNG without reducing resolution.',
    seoTitle: 'Chroma Key Image Background Remover | Transparent PNG',
    seoDescription:
      'Remove green, magenta, white, or custom-color backgrounds from images, compare 3 cut strengths, and download transparent PNG.',
    h1: 'Chroma Key Image Background Remover for Transparent PNG Export',
    intro:
      'Remove solid chroma backgrounds from images, tune threshold and softness, compare 3 results, and export a transparent PNG at original size.',
    contentBlocks: [
      {
        title: 'How chroma key image background removal works',
        paragraphs: [
          'This tool removes solid or near-solid color backgrounds directly in your browser. Upload an image, choose the chroma color, and compare light, balanced, and strong cuts.',
          'The algorithm measures how close each pixel is to the selected background color. Matching pixels become transparent, edge pixels receive a softer alpha transition, and distant pixels stay opaque.',
        ],
      },
      {
        title: 'Threshold, softness, and despill control',
        paragraphs: [
          'Threshold controls how aggressively the selected color is removed. Increase it when background leftovers remain; reduce it when details such as hair, fabric, or thin edges are being cut away.',
          'Softness controls the transition around the edge. Despill helps reduce green, magenta, or white color spill on semi-transparent borders.',
        ],
        list: [
          'Light cut for fine details and delicate edges.',
          'Balanced cut as the best first option.',
          'Strong cut for visible halos and leftover background.',
          'Auto corner color when the background is clean in the image corners.',
        ],
      },
      {
        title: 'Transparent PNG at original dimensions',
        paragraphs: [
          'Preview images are scaled down only to keep comparison fast. When you download, the removal runs again on the original image dimensions.',
          'Output is a transparent PNG, which preserves alpha and avoids JPEG recompression on export.',
        ],
      },
      {
        title: 'Practical limits',
        paragraphs: [
          'Chroma key works best with an evenly lit background and clear color separation from the subject.',
          'Complex scenes, strong shadows, reflections, or subject colors that match the background may still need manual editing.',
        ],
      },
    ],
    faq: [
      {
        question: 'Does this remove any image background automatically?',
        answer:
          'It is focused on chroma key backgrounds such as green, magenta, white, or a custom solid color. Complex real-world backgrounds may need manual editing.',
      },
      {
        question: 'Does download reduce image resolution?',
        answer:
          'No. Preview is scaled for speed, but download processes the original image and keeps original width and height.',
      },
      {
        question: 'Are images uploaded to a server?',
        answer:
          'No by default. Upload, preview, background removal, and PNG generation run locally in your browser.',
      },
      {
        question: 'What output format is generated?',
        answer:
          'The tool exports PNG with transparency because PNG preserves the alpha channel.',
      },
      {
        question: 'Does it work on mobile?',
        answer:
          'Yes. The layout is responsive, though very large images can be slower on low-memory phones.',
      },
    ],
  },
  'video-compression': {
    name: 'Online Video Compressor',
    shortDescription:
      'Compress videos up to 10 GB in your browser with adjustable quality and before/after preview. Files stay on your device.',
    primaryKeyword: 'compress video online free',
    secondaryKeywords: [
      'video compressor online',
      'reduce video size',
      'compress mp4 online',
      'batch video compression',
      'video size reducer',
      'shrink video file',
      'fast video compressor',
      'optimize video for upload',
      'compress video no sign up',
      'compress video without login',
    ],
    searchIntent:
      'Users who need to reduce video size with control over compression level and preview before downloading.',
    seoTitle: 'Free Online Video Compressor | Reduce Video Size',
    seoDescription:
      'Compress videos up to 10 GB in your browser with an adjustable level, size estimate, and before/after preview. Files stay on your device.',
    h1: 'Free Video Compressor for Large Files with Preview',
    intro:
      'Add videos up to 10 GB, adjust compression strength, preview the result, and download smaller MP4 files. Every file is processed on your device.',
    contentBlocks: [
      {
        title: 'In-browser video compression',
        paragraphs: [
          'This tool compresses videos directly in the browser, with no desktop installation required.',
          'You can process multiple files in one queue and keep track of progress file by file. All videos are processed in your browser and are not sent to the site server. Files larger than 512 MB use streamed local processing.',
        ],
      },
      {
        title: 'Compression control with expected final size',
        paragraphs: [
          'The compression slider lets you choose lighter or stronger reduction depending on your quality target.',
          'Before processing, the tool shows an estimated output size based on duration and target profile to help you decide quickly.',
        ],
        list: [
          'Lower compression for better quality retention.',
          'Medium compression for day-to-day uploads.',
          'Higher compression for stricter file-size limits.',
          'Batch queue for handling several videos at once.',
        ],
      },
      {
        title: 'Privacy and performance notes',
        paragraphs: [
          'Every video stays on your device and is compressed in the browser. Files over 512 MB use a browser worker with temporary output written to local storage. The compression components may download on first use.',
          'Large, high-resolution videos can take a long time. Mobile browsers may pause work when you switch apps or lock your phone, so keep this page open and connect the device to power when possible.',
          'The tool streams media data instead of splitting the video into separately compressed clips, which avoids introducing cut points or audio synchronization gaps when joining segments.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I compress multiple videos in one go?',
        answer:
          'Yes. Batch upload is supported and each video is processed with an individual status.',
      },
      {
        question: 'Can I control compression strength?',
        answer:
          'Yes. The compression level slider lets you choose the reduction intensity.',
      },
      {
        question: 'Is the final-size estimate exact?',
        answer:
          'It is an estimate based on duration and compression profile. Actual output can vary by codec and scene complexity.',
      },
      {
        question: 'Are videos uploaded to a server?',
        answer:
          'No. Videos are processed in your browser and are not sent to the site server. Compression components may download the first time you use the tool.',
      },
      {
        question: 'Can I compress a 5 GB video on a phone?',
        answer:
          'Files up to 10 GB are accepted, but a 5 GB video can take a long time and requires compatible browser codecs and free storage. Keep the page open; a mobile browser may pause processing when the app goes into the background.',
      },
    ],
  },
  'extrair-audio-de-video': {
    name: 'Audio Editor and Video Audio Extractor',
    shortDescription:
      'Extract audio from videos, import audio files or direct media URLs, cut by waveform, rename clips, and download separate MP3, WAV, M4A, OGG, or WEBM files.',
    primaryKeyword: 'extract audio from video online free',
    secondaryKeywords: [
      'online audio editor',
      'cut audio online',
      'extract mp3 from video',
      'separate audio from video',
      'waveform audio editor',
      'download audio from video as mp3',
      'trim mp3 online',
      'audio editor no sign up',
      'extract sound from video for game',
      'audio cutter online',
    ],
    searchIntent:
      'Users who need to extract specific sounds from video or audio files, cut them on a waveform, preview clips, and download separated assets.',
    seoTitle: 'Extract Audio from Video Online Free | Waveform Editor and MP3',
    seoDescription:
      'Extract audio from video, import MP3/WAV/M4A or direct media URLs, cut on a waveform, preview clips, rename files, and download separated audio. Free, no sign-up.',
    h1: 'Extract Audio from Video Online with Waveform Editor and MP3 Cuts',
    intro:
      'Extract audio from videos, import audio files or direct media URLs, cut by waveform, rename clips, and download each part separately as MP3 or other formats.',
    contentBlocks: [
      {
        title: 'Extract audio from video and edit in the same workflow',
        paragraphs: [
          'This tool is built for people who need to capture specific sounds from a video and turn them into usable audio files. Upload a video, import a direct media file URL, extract the audio track, and open the waveform editor to select the exact moment you need.',
          'You can also import audio directly. That is useful when you already have an MP3, WAV, M4A, OGG, or FLAC file and only need to trim, rename, and export smaller clips.',
        ],
      },
      {
        title: 'Waveform cuts, preview, and per-clip export',
        paragraphs: [
          'After a track is loaded, the page renders the sound wave so you can find peaks, pauses, speech, and effects faster. Click to place the cursor, drag on the waveform to create selections, and use clip handles to move or resize cuts precisely.',
          'Every cut can have its own filename before download. This keeps game effects, voice lines, ambient sounds, samples, short music beds, and reference clips organized.',
        ],
        list: [
          'Extract audio from video as MP3, WAV, M4A, OGG, or WEBM.',
          'Import direct audio or video URLs when the origin server allows browser access.',
          'Try to split internal audio streams when a file contains multiple tracks.',
          'Preview the selected range before exporting.',
          'Create several cuts and download them as separate files.',
          'Rename each clip before download.',
        ],
      },
      {
        title: 'Real use cases',
        paragraphs: [
          'A game developer can upload a phone video, find the clean part of a water, door, footstep, or impact sound, and download a separated MP3 for testing in a project.',
          'Content creators can remove dead space at the start and end of a recording, split an interview into smaller sections, or extract audio from a short video for future edits.',
        ],
      },
      {
        title: 'Privacy, formats, and limits',
        paragraphs: [
          'The editor is designed for local browser processing. Waveform generation, preview, and FFmpeg export run on the user device, with no automatic file upload by this tool.',
          'Direct URLs depend on CORS and origin-server permission. Links from platforms such as YouTube, X/Twitter, and Facebook are not downloaded directly by the tool; use a local file that you have permission to edit.',
          'Long or heavy files can require significant memory and CPU. On low-power phones, work with smaller videos or export fewer cuts at a time. Some old or niche formats depend on browser FFmpeg support.',
        ],
      },
    ],
    faq: [
      {
        question: 'Can I extract audio from a video and download MP3?',
        answer:
          'Yes. Upload the video or import a direct file URL, extract the audio, and choose MP3 as the output format before exporting clips.',
      },
      {
        question: 'Can I import an existing audio file and only trim it?',
        answer:
          'Yes. The tool accepts audio files such as MP3, WAV, M4A, OGG, and FLAC for cutting, previewing, and exporting separate clips.',
      },
      {
        question: 'Can it separate internal audio tracks from a video?',
        answer:
          'The tool tries to split audio streams when the file contains more than one internal audio track. If everything is mixed into a single track, it cannot perfectly isolate voice, music, or effects without AI separation.',
      },
      {
        question: 'Are my files uploaded to a server?',
        answer:
          'No by default. Tool processing runs in the browser with local APIs and client-side FFmpeg.',
      },
      {
        question: 'Can I paste a YouTube, X/Twitter, or Facebook link?',
        answer:
          'Not for direct downloads from those platforms. The tool accepts local uploads and direct media-file URLs when the server allows browser access.',
      },
    ],
  },
  'transcricao-de-audio-e-video': {
    name: 'Audio and Video Transcription to Text',
    shortDescription:
      'Transcribe audio and video, review timestamped captions, and create a video with custom subtitles directly in your browser.',
    primaryKeyword: 'transcribe audio and video to text',
    secondaryKeywords: [
      'audio to text online',
      'video to text online',
      'automatic audio transcription',
      'generate srt subtitles automatically',
      'whisper in the browser',
      'transcribe video to text free',
      'convert audio to text',
      'add subtitles to video',
      'burn captions into video',
      'edit subtitle timestamps',
      'custom video captions',
      'offline browser transcription',
      'audio to text no upload',
    ],
    searchIntent:
      'Users who need to transcribe meetings, lessons, interviews, or videos, correct recognized captions, and export a subtitled video without uploading media to a server.',
    seoTitle: 'Transcribe Audio and Video and Add Custom Subtitles Online',
    seoDescription:
      'Transcribe audio and video in your browser, edit timestamped captions, and create a video with custom subtitles. Export SRT or VTT without uploading media.',
    h1: 'Transcribe Audio and Video and Create Custom Subtitles',
    intro:
      'Transcribe audio and video in your browser, review timestamped segments, and create a video with custom subtitles. Adjust position, size, color, and font without sending your media to a server.',
    contentBlocks: [
      {
        title: 'Transcribe audio and video in your browser',
        paragraphs: [
          'Whisper turns speech into text and divides the result into timestamped segments. Upload audio such as MP3, WAV, M4A, AAC, OGG, OPUS, or FLAC, or video such as MP4, MOV, WEBM, and MKV. For video, the browser extracts the audio track for speech recognition.',
          'The model runs on your device. When available, transcription uses WebGPU; otherwise it runs on the CPU with a lighter model suggested for phones and lower-powered devices. The model files are downloaded the first time and may be kept in the browser cache.',
        ],
      },
      {
        title: 'Review text and reduce unexpected repetitions',
        paragraphs: [
          'Speech recognition can mishear names, accents, overlapping speech, singing, or noisy audio. The tool reduces long repeated-phrase loops that can occur when a model loses context, while preserving repetitions that may be part of normal speech. This prevents huge blocks of duplicated words, but it does not replace reviewing the result.',
          'In the segments view, check each phrase next to its timestamp and use the player to listen at that point. Before creating subtitles, long segments are split into shorter lines that you can edit. Correct words and punctuation before exporting.',
        ],
      },
      {
        title: 'Customize and export video subtitles',
        paragraphs: [
          'After transcribing a video, choose “Add video subtitles” in the result. The preview follows playback and lets you place text at the top, center, or bottom. Adjust its size, choose a color, select a sans-serif, serif, or monospace font, and add a dark background for contrast.',
          'The exported video has subtitles burned into the picture. Your browser renders the file locally in real time, so keep the page open until it finishes. Output resolution is limited to 1920 by 1080 pixels and the format depends on browser support, usually WebM or MP4. If video recording is unavailable, export SRT or WebVTT for another editor.',
        ],
      },
      {
        title: 'Privacy, performance, and export formats',
        paragraphs: [
          'Audio, video, transcripts, and subtitled videos are processed in the browser. They are not uploaded to our servers or included in analytics events. Only the transcription model files are downloaded from an external source so speech recognition can run.',
          'Speed depends on your device, file size, and WebGPU support. Without GPU acceleration, the CPU may take longer than the audio duration, especially for long recordings. You can cancel transcription, then copy the text or export TXT, timestamped text, SRT, WebVTT, and JSON.',
        ],
      },
    ],
    faq: [
      {
        question: 'How do I create a video with subtitles burned into the picture?',
        answer:
          'Upload a video, transcribe its audio, and choose “Add video subtitles”. Review the timestamped captions, adjust their position, size, color, and font, then create a new video copy.',
      },
      {
        question: 'Can I correct words before exporting?',
        answer:
          'Yes. Each caption has an editable text field and keeps its timestamp. Correct words, punctuation, and names before generating the video.',
      },
      {
        question: 'Why can a transcript repeat words?',
        answer:
          'Speech models can fall into loops when music, noise, silence, or unclear speech makes the audio hard to understand. The tool reduces long repeated loops, and you can review each segment before exporting.',
      },
      {
        question: 'Does transcription work on a phone without WebGPU?',
        answer:
          'Yes. Without WebGPU, the browser uses a lighter model on the CPU. It may take longer, but it does not require a compatible graphics processor. Subtitled video rendering also happens on your device in real time.',
      },
      {
        question: 'Are my audio and video files uploaded?',
        answer:
          'No. Transcription, preview, and subtitle rendering run locally in the browser. Only the transcription model files are downloaded to your device.',
      },
    ],
  },
  'descobrir-ip-publico': {
    name: 'Discover Public IP and Device Info',
    shortDescription:
      'Discover your public IP, estimated ISP, and basic device and location information from your browser.',
    primaryKeyword: 'discover public ip',
    secondaryKeywords: [
      'my ip',
      'public ip',
      'what is my ip',
      'ip lookup',
      'ip info',
    ],
    searchIntent:
      'Users who need to check their public IP, ISP, approximate location and basic device info for troubleshooting and network configuration.',
    seoTitle: 'Discover Public IP | ISP, Location and Device Info',
    seoDescription:
      'Find your public IP address, ISP, approximate city/region, and basic device info. Browser-side query to a public IP service; no server upload.',
    h1: 'Discover Your Public IP and Device Information',
    intro:
      'Quickly discover your public IP, estimated provider (ISP), and basic device information and approximate location.',
    contentBlocks: [
      {
        title: 'What this tool does',
        paragraphs: [
          'This tool identifies your public IP visible to the internet and queries a public IP service to return additional information such as ISP, approximate city/region and coordinates.',
          'The request is made directly from your browser to the public service and results are displayed on-screen. Device details (OS and browser) are detected from the User-Agent string for quick diagnostics.',
        ],
      },
      {
        title: 'When to use it',
        paragraphs: [
          'Use it to check which public IP your connection is using, confirm if your ISP changed, validate firewall rules, test geo-blocking behavior, or gather info for support.',
        ],
        list: [
          'Check the public IP before configuring external services.',
          'Confirm which ISP appears to external services.',
          'Get an approximate location based on IP for diagnostics (not precise).',
          'Copy IP in different formats (with or without dots) for scripts and validation.',
        ],
      },
      {
        title: 'Privacy and limitations',
        paragraphs: [
          "The tool performs a simple browser-side call to a public IP service. No data is sent to this website's server. Location is an IP-based estimate and may be incorrect or reflect the ISP location.",
          'Do not use these results for legal, safety, or high-precision needs.',
        ],
      },
      {
        title: 'How to copy the IP',
        paragraphs: [
          'You can copy the IP exactly (with dots) or in a compact format without dots, useful for systems that expect only digits. The UI provides copy buttons for both formats.',
        ],
      },
    ],
    faq: [
      {
        question: 'What is a public IP?',
        answer:
          'A public IP is the address your connection uses on the internet as seen by external servers. Multiple devices behind a router may share the same public IP.',
      },
      {
        question: 'Does the site receive my IP?',
        answer:
          'No. The request is made directly from your browser to a public IP service; this site does not automatically receive or persist your IP.',
      },
      {
        question: 'Is location accurate?',
        answer:
          'Not necessarily. IP-based location is an estimate and may point to the ISP region rather than your exact address.',
      },
      {
        question: 'Can I copy the IP without dots?',
        answer:
          'Yes. There is a button to copy the IP without dots (for example 123456789 instead of 123.456.78.9) for systems requiring only digits.',
      },
      {
        question: 'Is this tool free?',
        answer: 'Yes. It uses a public IP service for basic queries.',
      },
    ],
  },
  'email-temporario': {
    name: 'Temporary Email',
    shortDescription:
      'Generate a disposable email to receive messages for up to 1 hour with automatic expiration.',
    primaryKeyword: 'free temporary email',
    secondaryKeywords: [
      'temporary email',
      'disposable email',
      'temp mail',
      'receive email online',
      'temporary inbox',
      'email for testing',
      'email for quick sign up',
      'anti spam email',
    ],
    searchIntent:
      'Users and technical teams who need a short-lived inbox for quick sign-ups, QA flows, and basic privacy protection.',
    seoTitle: 'Free Temporary Email',
    seoDescription:
      'Create a free temporary email address to receive messages for a limited time. Useful for tests, quick sign-ups, and reducing spam in your primary inbox.',
    h1: 'Temporary Email',
    intro:
      'Generate a disposable inbox in seconds to receive emails for a limited time and protect your primary address.',
    contentBlocks: [
      {
        title: 'What is a temporary email?',
        paragraphs: [
          'A temporary email is a disposable address created on demand for short-term use. It helps you receive messages without exposing your personal or business inbox everywhere.',
          'In this tool, each inbox has an expiration window and messages are automatically removed after the configured TTL.',
        ],
      },
      {
        title: 'When should you use it?',
        paragraphs: [
          'Temporary inboxes are practical for low-risk flows such as trial sign-ups, feature testing, and quick form validations.',
          'Teams also use them in QA pipelines to verify transactional emails without creating permanent accounts.',
        ],
        list: [
          'Test registration and verification email flows.',
          'Receive one-time codes during staging or QA checks.',
          'Protect your main inbox from marketing spam.',
          'Validate webhook-triggered email templates quickly.',
        ],
      },
      {
        title: 'Is temporary email safe?',
        paragraphs: [
          'It is useful for basic privacy and spam control, but it is not a full anonymity solution. Treat it as a short-lived channel for low-risk communication.',
          'Because data expires automatically, do not rely on this inbox for long-term account ownership.',
        ],
      },
      {
        title: 'When not to use temporary email',
        paragraphs: [
          'Do not use it for banking, exchanges, financial services, critical recovery flows, or accounts where you need permanent access to notifications.',
          'For important services, use a long-term inbox protected by strong authentication.',
        ],
      },
    ],
    faq: [
      {
        question: 'How long does the temporary inbox stay active?',
        answer:
          'By default, the inbox remains active for 1 hour and then expires automatically with its messages.',
      },
      {
        question: 'Can I send emails from this tool?',
        answer:
          'No. This feature is inbound-only and is designed to receive emails, not send them.',
      },
      {
        question: 'Do I need to create an account?',
        answer:
          'No account is required. You can generate an address and read messages directly on the page.',
      },
      {
        question: 'Are messages stored permanently?',
        answer:
          'No. Messages are temporary and automatically deleted when the inbox TTL expires.',
      },
      {
        question: 'Should I use temporary email for critical accounts?',
        answer:
          'No. Use a permanent and secure email provider for financial, business, and recovery-sensitive accounts.',
      },
    ],
  },
  ...newMediaTranslations.en,
};

const esTranslations: Record<ToolId, ToolTranslation> = {
  'authenticator-code-generator': {
    name: 'Generador de Código Authenticator para Pruebas',
    shortDescription:
      'Lee un QR de authenticator o pega un secreto Base32/enlace otpauth para generar códigos TOTP locales, ver expiración y copiar rápido.',
    primaryKeyword: 'generador de codigo authenticator para pruebas',
    secondaryKeywords: [
      'generador de codigo totp online',
      'leer qr code authenticator',
      'pegar secreto base32 authenticator',
      'generador de codigo 2fa para qa',
      'codigo google authenticator para pruebas',
      'generador otpauth totp',
      'probar codigo de dos factores',
    ],
    searchIntent:
      'Desarrolladores y equipos de QA que necesitan validar un flujo TOTP con QR Code, secreto Base32 o enlace otpauth sin registrar la cuenta de prueba en un autenticador móvil.',
    seoTitle: 'Generador de Código Authenticator para Pruebas | TOTP, QR y Base32',
    seoDescription:
      'Lee un QR de authenticator o pega Base32/otpauth para generar códigos TOTP en el navegador, ver expiración, copiar y guardar solo para pruebas locales.',
    h1: 'Generador de Código Authenticator para Pruebas con QR Code y TOTP',
    intro:
      'Lee un QR de authenticator o pega un secreto Base32 o enlace otpauth para generar códigos TOTP en tu navegador, seguir la rotación y copiar en un toque.',
    contentBlocks: [
      {
        title: 'Generar códigos de autenticador para flujos de prueba',
        paragraphs: [
          'Esta herramienta interpreta el QR de configuración de un autenticador, un secreto Base32 o el enlace otpauth:// usado por apps compatibles con TOTP. Después de cargarlo, el código temporal se calcula directamente en el navegador y se actualiza en el intervalo definido por el servicio, normalmente cada 30 segundos.',
          'Puedes subir una captura del QR, usar la cámara o pegar el secreto manualmente. Es útil para validar OAuth, login, staging o entornos locales sin registrar una y otra vez el mismo secreto de prueba en una app de teléfono. Un token aislado de seis dígitos no permite crear los siguientes: se necesita el QR, secreto Base32 o enlace otpauth.',
        ],
      },
      {
        title: 'Usa QR Code, secreto Base32 o enlace otpauth',
        paragraphs: [
          'La mayoría de QR de configuración incluye un enlace otpauth://totp/ con nombre de cuenta, emisor, algoritmo, cantidad de dígitos y periodo de validez. La herramienta respeta esos parámetros y admite SHA-1, SHA-256 y SHA-512 cuando están presentes.',
          'Si solo tienes el secreto, pega el valor Base32, normalmente letras A–Z y números del 2 al 7. Se aceptan espacios y guiones para facilitar la copia. Contraseñas, códigos de recuperación y el token temporal visible no se interpretan como secretos TOTP.',
        ],
        list: [
          'Sube una imagen que contiene el QR Code de configuración.',
          'Lee el QR Code con permiso de cámara en el navegador.',
          'Pega un secreto Base32 o enlace otpauth://totp/.',
          'Toca el código mostrado para copiarlo al portapapeles.',
        ],
      },
      {
        title: 'Qué indica el contador de expiración',
        paragraphs: [
          'TOTP es una contraseña de un solo uso basada en tiempo. El mismo secreto genera un valor distinto en cada periodo y el contador indica cuánto falta para la siguiente rotación. Copia el valor antes de que expire; si un servicio lo rechaza, espera la renovación o revisa la hora del dispositivo.',
          'La mayoría de servicios usa seis dígitos y 30 segundos. Algunos QR usan ocho dígitos, otro algoritmo o un periodo diferente. Ver esos ajustes ayuda a depurar una falla de prueba sin adivinar qué parte de la configuración cambió.',
        ],
      },
      {
        title: 'Guardar localmente sirve para QA, no para cuentas críticas',
        paragraphs: [
          'Al guardar una entrada, su secreto queda solamente en el localStorage de este navegador y sirve para formar tu lista local de pruebas. El QR, secreto y código temporal no se envían al servidor de esta herramienta por defecto. Aun así, localStorage puede ser accesible para alguien con acceso al perfil del navegador, extensiones maliciosas o backups del dispositivo.',
          'Usa el guardado para cuentas desechables, desarrollo, staging y QA manual. Para cuentas personales, financieras, administrativas o de producción, usa un autenticador móvil confiable, un gestor de contraseñas con TOTP o una llave de seguridad. Elimina las entradas al terminar, especialmente en equipos compartidos.',
        ],
      },
      {
        title: 'Límites y buenas prácticas de seguridad',
        paragraphs: [
          'La herramienta funciona con códigos TOTP basados en tiempo. No reemplaza confirmación push, SMS, llaves FIDO2/WebAuthn ni códigos de recuperación. Otros formatos QR no pueden convertirse en un segundo factor válido si no contienen datos compatibles con TOTP.',
          'Nunca compartas el secreto, QR de registro o capturas de esa configuración. Quien tenga el secreto puede generar los mismos códigos mientras siga activo. Al terminar una prueba, revoca o rota la clave en el servicio emisor si se usó fuera de un entorno aislado.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Puedo pegar solamente el código actual de seis dígitos?',
        answer:
          'No para generar los próximos. El token actual expira y no contiene el secreto necesario. Pega el secreto Base32, enlace otpauth:// o lee el QR Code de configuración.',
      },
      {
        question: '¿La lectura del QR y el cálculo TOTP se envían a servidor?',
        answer:
          'No. La imagen, el secreto y el cálculo del código se procesan localmente en tu navegador. La configuración no se envía a servidor por defecto.',
      },
      {
        question: '¿Es seguro guardar una cuenta en la lista?',
        answer:
          'El guardado usa localStorage de este navegador, por eso solo sirve para pruebas y cuentas no críticas en un dispositivo confiable. Para cuentas importantes usa un autenticador dedicado.',
      },
      {
        question: '¿Por qué un servicio rechazó el código mostrado?',
        answer:
          'Comprueba que el secreto coincide con el registro del servicio, que el reloj está sincronizado y que el valor no expiró durante el envío. También revisa los ajustes de dígitos, periodo y algoritmo mostrados.',
      },
      {
        question: '¿Funciona con Google Authenticator, Microsoft Authenticator y Authy?',
        answer:
          'Funciona si el QR o secreto sigue el estándar TOTP/otpauth. Las funciones específicas de cada app, como sincronización, push o backup, no forman parte de esta herramienta.',
      },
    ],
  },
  'gerador-pessoa-fake': {
    name: 'Generador de Persona Fake para Pruebas',
    shortDescription:
      'Genera perfiles ficticios coherentes con CPF válido, RG realista, dirección, teléfono y email para QA, automatización y datos de staging.',
    primaryKeyword: 'generador de persona fake brasil',
    secondaryKeywords: [
      'generador de datos fake brasil',
      'generar cpf y rg para pruebas',
      'fake identity generator',
      'test user generator',
      'generador de perfil ficticio',
      'datos de prueba para formularios',
      'fake user generator brazil',
      'generador de datos sintéticos',
    ],
    searchIntent:
      'Desarrolladores, QA y analistas que necesitan perfiles ficticios coherentes para validar formularios, APIs y bases de datos.',
    seoTitle: 'Generador de Persona Fake para Pruebas | CPF, RG, Dirección y Email',
    seoDescription:
      'Crea personas ficticias coherentes para testing con CPF válido, RG realista, ciudad/estado/DDD/CEP consistentes y exportación en JSON, CSV y SQL.',
    h1: 'Generador de Persona Fake para Pruebas con Datos Coherentes de Brasil',
    intro:
      'Genera perfiles ficticios completos para QA y desarrollo con CPF, RG, edad, nacimiento, signo, dirección, teléfono y email coherentes.',
    contentBlocks: [
      {
        title: 'Datos ficticios coherentes para pruebas técnicas',
        paragraphs: [
          'La herramienta crea identidades sintéticas para testing y nunca para suplantación o uso real. Cada perfil mantiene coherencia entre edad, nacimiento, ubicación y contacto.',
          'El enfoque principal es Brasil: CPF válido por dígitos verificadores, formato de RG realista y consistencia entre UF, ciudad, DDD y CEP.',
        ],
      },
      {
        title: 'Flujo pensado para QA, automatización y fixtures',
        paragraphs: [
          'Puedes usar modo completo o presets para generar solo emails, solo CPF/RG o solo teléfonos. Esto acelera casos de prueba específicos sin ruido de campos innecesarios.',
          'Los resultados permiten copia por campo, copia por tarjeta y exportación en texto, JSON, CSV y SQL para usar directo en seeds o scripts.',
        ],
        list: [
          'Edad exacta o rango con fecha de nacimiento consistente.',
          'Nombres de madre y padre con opción de heredar apellido.',
          'Seed fija para generación reproducible.',
          'Control de dominios populares (gmail, hotmail, outlook, yahoo).',
        ],
      },
      {
        title: 'Uso responsable y privacidad',
        paragraphs: [
          'Los datos generados son ficticios y deben usarse solo en entornos de prueba, QA y homologación.',
          'El procesamiento ocurre localmente en navegador por defecto y no requiere registro ni login.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Las personas generadas son reales?',
        answer:
          'No. Son perfiles sintéticos creados exclusivamente para pruebas y desarrollo.',
      },
      {
        question: '¿El CPF generado pasa validaciones comunes?',
        answer:
          'Sí. El CPF se genera con dígitos verificadores válidos.',
      },
      {
        question: '¿Puedo exportar en formatos técnicos?',
        answer:
          'Sí. Puedes copiar o exportar en texto, JSON, CSV y SQL INSERT.',
      },
      {
        question: '¿Puedo forzar domínios como gmail.com o hotmail.com?',
        answer:
          'Sí. Puedes elegir dominio fijo o modo aleatorio entre proveedores populares.',
      },
      {
        question: '¿Los datos se envían al servidor?',
        answer:
          'No por defecto. La generación corre localmente en tu navegador.',
      },
    ],
  },
  sorteador: {
    name: 'Sorteador Online Completo',
    shortDescription:
      'Sortea nombres y números con parsing inteligente, ruleta visual, múltiples ganadores, pesos y enlace compartible.',
    primaryKeyword: 'sorteador online completo',
    secondaryKeywords: [
      'sortear nombres online',
      'sorteador de números',
      'ruleta de nombres',
      'random picker online',
      'wheel picker online',
      'sortear sin repetir',
      'sortear varios ganadores',
      'sorteador con tiempo',
    ],
    searchIntent:
      'Personas que necesitan realizar sorteos rápidos de nombres o números con reglas configurables y transparencia en el proceso.',
    seoTitle: 'Sorteador Online Completo | Nombres, Números y Ruleta',
    seoDescription:
      'Pega cualquier lista y sortea con auto-detección de separador, modo ruleta, múltiples resultados, pesos, CSV y URL compartible.',
    h1: 'Sorteador Online de Nombres y Números con Modo Ruleta',
    intro:
      'Pega una lista, detecta separadores automáticamente y ejecuta sorteos instantáneos o con suspense, con enlace de configuración compartible.',
    contentBlocks: [
      {
        title: 'Parsing inteligente para usar cualquier lista',
        paragraphs: [
          'La herramienta detecta separadores como coma, salto de línea, espacio, tab, punto, barra, pipe y punto y coma.',
          'También puedes activar lista manual, quitar duplicados, recortar espacios, ignorar vacíos y leer pesos con formatos como Nombre (2x).',
        ],
      },
      {
        title: 'Modos de sorteo para escenarios reales',
        paragraphs: [
          'Puedes elegir entre sorteo simple, sin repetición, con repetición o shuffle completo según tu dinámica.',
          'Para engagement, incluye suspense de tiempo, ruleta visual, simulación de 1000 sorteos y modo de transparencia con seed y algoritmo.',
        ],
        list: [
          'Sortear uno o varios ganadores en una corrida.',
          'Aplicar pesos para probabilidades diferenciadas.',
          'Generar intervalo numérico automático.',
          'Copiar resultado, descargar CSV y compartir por URL.',
        ],
      },
      {
        title: 'Privacidad y transparencia',
        paragraphs: [
          'La aleatoriedad usa entropía local del navegador y el procesamiento permanece local por defecto.',
          'No requiere registro ni login, y muestra referencias de seed y algoritmo para auditoría rápida.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Puedo sortear varios nombres sin repetir?',
        answer:
          'Sí. Elige modo sin repetición y define cuántos resultados necesitas.',
      },
      {
        question: '¿Admite sorteo con pesos?',
        answer:
          'Sí. Puedes activar pesos y usar formatos como Nombre (2x).',
      },
      {
        question: '¿También sirve para números aleatorios?',
        answer:
          'Sí. Detecta listas numéricas automáticamente y permite generar rangos.',
      },
      {
        question: '¿Puedo compartir la configuración exacta del sorteo?',
        answer:
          'Sí. Puedes generar un enlace con parámetros de lista y modo.',
      },
      {
        question: '¿El procesamiento es local?',
        answer:
          'Sí. Parsing y sorteo se ejecutan en tu navegador por defecto.',
      },
    ],
  },
  'calculadora-juros-compostos': {
    name: 'Calculadora de Interés Compuesto',
    shortDescription:
      'Simula crecimiento con aportes mensuales, compara interés simple vs compuesto y calcula aporte o tasa necesaria para tu meta.',
    primaryKeyword: 'calculadora de interés compuesto online',
    secondaryKeywords: [
      'simulador de interés compuesto',
      'calculadora de inversión con aporte mensual',
      'cuánto invertir por mes',
      'calculadora de tasa necesaria',
      'simulador de rendimiento mensual',
      'interés simple vs compuesto',
      'calculadora de meta financiera',
      'valor futuro con aportes',
    ],
    searchIntent:
      'Usuarios que planifican ahorro e inversión y necesitan proyectar escenarios, definir aporte mensual o calcular tasa requerida.',
    seoTitle: 'Calculadora de Interés Compuesto Online | Aportes, Metas y Tasa',
    seoDescription:
      'Calcula interés compuesto con valor inicial, aporte mensual, tasa y plazo. Incluye gráfico, tabla, comparación con interés simple y metas.',
    h1: 'Calculadora de Interés Compuesto con Aporte Mensual y Metas',
    intro:
      'Proyecta escenarios de inversión, descubre aporte necesario para una meta y calcula la tasa requerida con un flujo de tres modos.',
    contentBlocks: [
      {
        title: 'Tres modos en una sola herramienta',
        paragraphs: [
          'Modo Invertir: proyecta capital final con valor inicial, aporte mensual, tasa y plazo.',
          'Modo Meta: calcula cuánto aportar por mes para alcanzar un objetivo. Modo Tasa: estima la tasa mensual y anual necesaria para llegar al valor final deseado.',
        ],
      },
      {
        title: 'Salida pensada para decisiones financieras',
        paragraphs: [
          'Muestra valor final, total invertido, total de intereses, rentabilidad, gráfico de evolución y tabla detallada por periodo.',
          'También permite comparar interés simple vs compuesto, aplicar inflación opcional y exportar escenario en CSV o enlace compartible.',
        ],
        list: [
          'Conversión automática entre tasa mensual y anual equivalente.',
          'Aporte al inicio o al final del periodo.',
          'Tabla con saldo inicial, aporte, interés y saldo final.',
          'Resumen textual para copiar y compartir rápidamente.',
        ],
      },
      {
        title: 'Límites de interpretación',
        paragraphs: [
          'Los resultados son proyecciones matemáticas y no incluyen impuestos, comisiones ni riesgo de mercado salvo que se modelen aparte.',
          'Conviene usar escenarios conservadores y optimistas para tomar decisiones con mejor contexto de riesgo.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Acepta aporte mensual?',
        answer:
          'Sí. Puedes definir aporte mensual y si entra al inicio o al final del periodo.',
      },
      {
        question: '¿Puedo calcular cuánto aportar para llegar a una meta?',
        answer:
          'Sí. El modo Meta estima el aporte mensual requerido según objetivo, plazo y tasa.',
      },
      {
        question: '¿Puedo descubrir la tasa necesaria para un valor final?',
        answer:
          'Sí. El modo Tasa devuelve la tasa mensual y anual equivalente.',
      },
      {
        question: '¿Compara interés simple y compuesto?',
        answer:
          'Sí. Puedes activar la comparación para visualizar la diferencia.',
      },
      {
        question: '¿El cálculo es local?',
        answer:
          'Sí. La simulación corre en tu navegador por defecto.',
      },
    ],
  },
  'bitcoin-wallet': {
    name: 'Wallet Bitcoin para Testnet y Mainnet',
    shortDescription:
      'Genera wallet, importa seed o WIF, consulta saldo y UTXOs, y envía BTC en testnet o mainnet con firma local.',
    primaryKeyword: 'wallet bitcoin testnet y mainnet',
    secondaryKeywords: [
      'generar wallet bitcoin online',
      'importar seed bitcoin',
      'importar wif bitcoin',
      'enviar bitcoin testnet',
      'enviar bitcoin mainnet',
      'wallet bitcoin en navegador',
      'wallet bitcoin bip39',
      'wallet segwit bip84',
      'herramienta bitcoin mempool api',
      'wallet utxo bitcoin',
    ],
    searchIntent:
      'Usuarios y desarrolladores que necesitan crear o importar wallet Bitcoin y enviar transacciones desde el navegador.',
    seoTitle: 'Wallet Bitcoin (Testnet/Mainnet) | Generar, Importar y Enviar BTC',
    seoDescription:
      'Crea wallet Bitcoin con seed BIP39, importa WIF, revisa saldo y UTXOs, y envía BTC con firma local y broadcast por mempool API.',
    h1: 'Wallet Bitcoin para Testnet y Mainnet con Envío Local de BTC',
    intro:
      'Genera o importa wallet Bitcoin, revisa UTXOs y envía BTC en navegador con flujo BIP39/BIP84 y firma local.',
    contentBlocks: [
      {
        title: 'Flujo client-side con BIP39 y BIP84',
        paragraphs: [
          'La herramienta genera mnemonic BIP39 y deriva dirección SegWit nativa (BIP84) localmente en el navegador.',
          'También puedes importar una wallet existente usando seed phrase o private key en formato WIF.',
        ],
      },
      {
        title: 'Consulta de saldo/UTXOs y envío con firma local',
        paragraphs: [
          'La página consulta saldo y UTXOs por endpoints públicos de mempool API. El envío selecciona inputs y firma transacción localmente.',
          'Después de firmar, solo se envía el hex final al endpoint de broadcast.',
        ],
        list: [
          'Generar wallet con mnemonic BIP39 en inglés.',
          'Importar wallet por seed o WIF.',
          'Consultar saldo confirmado y no confirmado.',
          'Inspeccionar UTXOs antes de gastar.',
          'Definir fee rate y enviar transacción.',
        ],
      },
      {
        title: 'Seguridad y limites prácticos',
        paragraphs: [
          'No hay custodia en servidor por defecto, pero el entorno del navegador puede tener riesgos (malware o extensiones maliciosas).',
          'Usa testnet para pruebas y montos pequeños. Para fondos relevantes, prefiere wallet dedicada o hardware wallet.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Soporta testnet y mainnet?',
        answer:
          'Sí. Puedes cambiar red en la interfaz, con testnet como opción recomendada por defecto.',
      },
      {
        question: '¿Puedo importar seed phrase y WIF?',
        answer:
          'Sí. Se admite importación por mnemonic BIP39 en inglés y por private key WIF.',
      },
      {
        question: '¿Cómo funciona el envío sin backend custodial?',
        answer:
          'La transacción se construye y firma localmente. Solo se usan endpoints públicos para UTXOs y broadcast.',
      },
      {
        question: '¿La seed y la WIF se suben al servidor?',
        answer:
          'No por defecto. El material sensible permanece en el navegador salvo entorno comprometido.',
      },
      {
        question: '¿Sirve para guardar mucho BTC?',
        answer:
          'No es lo ideal. Para montos altos, usa soluciones de wallet dedicadas con mejor seguridad operacional.',
      },
    ],
  },
  'crypto-unit-converter': {
    name: 'Conversor de Unidades Cripto',
    shortDescription:
      'Convierte satoshi, gwei, wei, lamport, sun, lovelace y otras subunidades on-chain gratis, sin registro y sin login.',
    primaryKeyword: 'conversor de unidades cripto gratis',
    secondaryKeywords: [
      'satoshi a btc',
      'gwei a eth',
      'wei a eth',
      'lamport a sol',
      'trx a sun',
      'conversor cripto sin registro',
      'conversor cripto sin login',
      'conversor satoshi gratis',
      'conversor unidades bitcoin',
      'conversor unidades ethereum',
    ],
    searchIntent:
      'Usuarios y desarrolladores que necesitan convertir subunidades cripto con precisión, rápido, gratis y sin registro.',
    seoTitle: 'Conversor Cripto Gratis de Satoshi, Gwei, Wei y Lamport',
    seoDescription:
      'Convierte unidades de BTC, ETH, USDT, USDC, SOL, TRX, XRP, ADA y más activos con cálculo local, sin registro y sin login.',
    h1: 'Conversor de Unidades Cripto Gratis, Sin Registro y Sin Login',
    intro:
      'Convierte unidades de BTC, ETH, USDT, USDC, SOL, BNB, TRX, XRP, ADA, LTC, DOT, AVAX, ATOM, XMR y TON en tiempo real, con procesamiento local y sin API externa.',
    contentBlocks: [
      {
        title: 'Cómo funciona la conversión de unidades cripto',
        paragraphs: [
          'La herramienta convierte unidades del mismo activo. Puedes pasar de BTC a satoshi o de gwei a ETH, pero no de BTC a ETH. Esto evita confusiones de cotización y mantiene precisión técnica.',
          'El cálculo es matemático y local, usando factores fijos de unidad, incluyendo casos racionales como millisatoshi en Lightning. No se requiere llamada externa para convertir.',
        ],
      },
      {
        title: 'Cuándo usarla en la práctica',
        paragraphs: [
          'Explorers y wallets muestran montos pequeños en satoshis, gwei, wei o lamports. Una conversión rápida ayuda a validar comisiones y montos antes de operar.',
          'También sirve para documentación técnica, soporte y contenido educativo, donde necesitas mostrar el mismo valor en formatos técnicos y legibles.',
        ],
        list: [
          'Revisar fracciones de BTC en satoshis.',
          'Interpretar costos de red en gwei y wei.',
          'Convertir lamports y sun en debugging de integraciones.',
          'Normalizar datos antes de exportarlos a hojas de cálculo.',
        ],
      },
      {
        title: 'Limitaciones importantes',
        paragraphs: [
          'Este conversor no calcula precios fiat (USD, EUR, etc.) ni intercambia activos diferentes. El foco es convertir unidades dentro del mismo activo.',
          'Los decimales de stablecoins y tokens pueden variar según red y contrato. Valida siempre la precisión oficial en el contrato/token de tu contexto.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Usa cotizaciones de mercado en tiempo real?',
        answer:
          'No. Convierte unidades internas de cada activo con factores fijos, sin consultar APIs de precio.',
      },
      {
        question: '¿Qué diferencia hay entre BTC y satoshi?',
        answer: 'Satoshi es la unidad mínima de Bitcoin. 1 BTC equivale a 100.000.000 satoshis.',
      },
      {
        question: '¿Qué es gwei en Ethereum?',
        answer:
          'Gwei es una unidad intermedia de ETH, muy usada para tarifas de red. 1 ETH equivale a 1.000.000.000 gwei.',
      },
      {
        question: '¿Por qué msat aparece como unidad off-chain?',
        answer:
          'Millisatoshi se usa en Lightning para cálculos técnicos. Es útil operativamente, pero no representa liquidación on-chain directa.',
      },
      {
        question: '¿Se envían mis datos a un servidor?',
        answer:
          'No. El procesamiento ocurre en el navegador y los valores ingresados no se transmiten a backend por defecto.',
      },
    ],
  },
  'html-pdf-json': {
    name: 'Visor HTML + Visor PDF + Formateador JSON',
    shortDescription:
      'Previsualiza HTML en sandbox, abre PDF local y formatea o minifica JSON directamente en el navegador.',
    primaryKeyword: 'formateador json online',
    secondaryKeywords: [
      'visor html online',
      'abrir pdf en navegador',
      'minificar json online',
      'json pretty print',
    ],
    searchIntent:
      'Desarrolladores y equipos técnicos que necesitan inspeccionar contenido local sin subir archivos a terceros.',
    seoTitle: 'Visor HTML, Visor PDF y Formateador JSON Online',
    seoDescription:
      'Usa una herramienta 3 en 1 para previsualizar HTML en sandbox, abrir PDF local y formatear o minificar JSON con validación.',
    h1: 'Utilidad para desarrollo: HTML Viewer, PDF Viewer y JSON Formatter',
    intro:
      'Herramienta multifunción para ver HTML con aislamiento, abrir PDF local y formatear o minificar JSON con validación de sintaxis.',
    contentBlocks: [
      {
        title: 'Visor HTML con aislamiento básico',
        paragraphs: [
          'Puedes pegar tu HTML y ver el render al instante dentro de un iframe con sandbox. Es útil para revisar estructura, bloques de contenido y layouts de forma rápida.',
          'Aunque existe aislamiento, evita ejecutar código desconocido de producción. El objetivo es inspección visual y estructural, no ejecución avanzada de scripts.',
        ],
      },
      {
        title: 'Visor PDF local en el navegador',
        paragraphs: [
          'Al seleccionar un PDF, la vista se genera con una URL local temporal (blob). El archivo permanece en tu dispositivo y no se sube automáticamente.',
          'Este flujo es útil para validar contratos, manuales y documentos técnicos sin depender de servicios externos de carga.',
        ],
      },
      {
        title: 'Formateador y minificador JSON',
        paragraphs: [
          'El bloque JSON permite formatear con indentación para lectura o minificar para reducir tamaño. Los errores de sintaxis se muestran con mensajes claros.',
          'Sirve para depuración de APIs, revisión de payloads y preparación de datos para documentación o transporte.',
        ],
        list: [
          'Formatear JSON para lectura.',
          'Minificar payload para transferencia.',
          'Copiar el resultado con un clic.',
        ],
      },
    ],
    faq: [
      {
        question: '¿El PDF se envía a algún servidor?',
        answer:
          'No. El archivo se abre localmente en tu navegador mediante una URL temporal.',
      },
      {
        question: '¿Puedo ejecutar JavaScript en el visor HTML?',
        answer:
          'El preview usa sandbox restringido y no habilita ejecución de scripts para reducir riesgos.',
      },
      {
        question: '¿Qué pasa si el JSON es inválido?',
        answer:
          'La herramienta muestra un error legible para ayudarte a corregir la sintaxis antes de copiar.',
      },
      {
        question: '¿Funciona en móvil?',
        answer:
          'Sí. La interfaz es responsive y mantiene las acciones principales accesibles en pantallas pequeñas.',
      },
      {
        question: '¿Necesito crear cuenta?',
        answer: 'No. Todas las funciones están disponibles gratis y sin registro.',
      },
    ],
  },
  'html-viewer': {
    name: 'Editor HTML con Vista Previa y Consola',
    shortDescription:
      'Edita HTML, CSS y JavaScript con CodeMirror, preview sandbox, consola capturada, templates, importación de archivos y exportación .html.',
    primaryKeyword: 'html viewer online gratis',
    secondaryKeywords: [
      'preview html css js',
      'editor html con consola',
      'editor html online',
      'visor html sandbox',
      'probar html online',
      'visor html sin registro',
      'visor html sin login',
      'html preview pantalla completa',
    ],
    searchIntent:
      'Desarrolladores y creadores que necesitan un editor HTML rápido con preview, consola, CSS/JS, gratis y sin registro.',
    seoTitle: 'Editor HTML Online Gratis | CSS, JS, Consola y Preview',
    seoDescription:
      'Edita HTML, CSS y JavaScript online con CodeMirror, preview sandbox, logs de consola, templates, archivos y exportación .html.',
    h1: 'Editor HTML Gratis con CSS, JS, Preview y Consola',
    intro:
      'Herramienta dedicada para escribir, previsualizar, depurar y exportar HTML con estilos y scripts usando procesamiento local.',
    contentBlocks: [
      {
        title: 'Editor CodeMirror con preview real',
        paragraphs: [
          'Esta página ya no es solo un visor básico. Es un playground HTML con abas CodeMirror para HTML, CSS y JavaScript, resaltado de sintaxis, números de línea, gutter de lint y preview en iframe sandbox.',
          'El flujo sirve para desarrolladores, creadores y estudiantes que necesitan probar snippets, componentes, landing sections, formularios, tablas o emails HTML sin abrir una IDE completa.',
        ],
      },
      {
        title: 'Consola capturada, chequeos simples y templates',
        paragraphs: [
          'La consola captura console.log, console.warn, console.error, errores runtime y promises rechazadas desde el preview. Esto ayuda a ver si el snippet realmente se ejecuto.',
          'La herramienta también incluye chequeos simples para tags HTML posiblemente abiertos, llaves CSS y sintaxis JavaScript. Los templates rápidos cubren componente inicial, landing, email HTML, formulario y tabla.',
        ],
        list: [
          'Editar HTML, CSS y JS en abas dedicadas.',
          'Ejecutar preview manualmente o con auto-run.',
          'Capturar logs y errores del iframe.',
          'Usar templates y exportar el HTML final.',
        ],
      },
      {
        title: 'Archivos, preview responsivo y exportación',
        paragraphs: [
          'Si tu código esta dividido en archivos, importa .html, .css y .js para poblar el editor. El HTML seleccionado se renderiza con CSS y JavaScript combinados.',
          'Los anchos desktop, tablet y mobile ayudan a revisar responsividad. Puedes copiar el documento final, descargar un .html completo, abrir en nueva pestaña o usar pantalla completa.',
        ],
      },
      {
        title: 'Seguridad y limites prácticos',
        paragraphs: [
          'Los scripts se ejecutan dentro del iframe con sandbox. Usa código confiable cuando pruebes snippets externos.',
          'Para escenarios grandes, abrir en nueva pestaña mejora espacio de trabajo y lectura.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Este visor HTML ejecuta JavaScript?',
        answer:
          'Sí. El preview ejecuta scripts dentro del sandbox y envía logs, warnings, errores runtime y promises rechazadas a la consola.',
      },
      {
        question: '¿El editor tiene resaltado y números de línea?',
        answer:
          'Sí. Usa CodeMirror para editar HTML, CSS y JavaScript con números de línea, resaltado y gutter de chequeo.',
      },
      {
        question: '¿Puedo subir archivos separados de HTML, CSS y JS?',
        answer:
          'Sí. Puedes importar multiples .html, .css y .js, elegir el HTML principal y seguir editando en el playground.',
      },
      {
        question: '¿Puedo exportar el HTML final?',
        answer:
          'Sí. Puedes copiar el documento generado o descargar un .html completo con CSS y JavaScript inyectados.',
      },
      {
        question: '¿Se sube mi código a un servidor?',
        answer:
          'No por defecto. La edición y el renderizado ocurren localmente en tu navegador.',
      },
    ],
  },
  'markdown-editor': {
    name: 'Visualizador y Editor de Markdown',
    shortDescription:
      'Edita, previsualiza y exporta Markdown online con carga de .md, modo foco en pantalla completa y salida en MD, HTML, PNG y PDF.',
    primaryKeyword: 'editor markdown online gratis',
    secondaryKeywords: [
      'visualizador markdown online',
      'editor md con preview',
      'abrir archivo markdown',
      'markdown a html online',
      'exportar markdown a pdf',
      'exportar markdown a imagen',
      'editor markdown sin registro',
      'editor markdown sin login',
      'editor markdown pantalla completa',
    ],
    searchIntent:
      'Desarrolladores, equipos de documentación y creadores que necesitan editar markdown con preview inmediato y exportación flexible sin instalar software.',
    seoTitle: 'Editor Markdown Online Gratis | Preview, Carga .md y Exportar PDF/PNG',
    seoDescription:
      'Abre y edita Markdown con vista previa en tiempo real, modo pantalla completa y exportación en MD, HTML, PNG y PDF.',
    h1: 'Visualizador y Editor de Markdown Online con Preview en Tiempo Real',
    intro:
      'Espacio de trabajo para escribir y revisar documentación técnica, README y notas con procesamiento local en navegador.',
    contentBlocks: [
      {
        title: 'Flujo completo de markdown en una sola interfaz',
        paragraphs: [
          'La herramienta combina edición de Markdown y preview estilizado en el mismo espacio para que puedas revisar estructura y legibilidad al instante.',
          'Incluye soporte para títulos, citas, listas, checklist, enlaces, imágenes, tablas y bloques de código, cubriendo escenarios comunes de documentación.',
        ],
      },
      {
        title: 'Carga archivos .md existentes y acelera la escritura con atajos',
        paragraphs: [
          'Si ya tienes un archivo markdown, puedes subirlo y seguir editando sin perder formato ni contexto.',
          'La barra de acciones permite insertar sintaxis frecuente rápidamente: H1/H2/H3, listas, enlaces, imágenes, tablas y bloques de código.',
        ],
        list: [
          'Cargar archivos .md o .markdown.',
          'Usar modo foco en pantalla completa con editor y preview.',
          'Alternar entre vista dividida, solo editor o solo preview.',
          'Copiar HTML renderizado para usar en otras plataformas.',
        ],
      },
      {
        title: 'Exportación flexible y limites prácticos de rendimiento',
        paragraphs: [
          'Cuando terminas la revisión, puedes exportar en el formato ideal para cada uso: MD para versionado, HTML para web, PNG para compartir visualmente y PDF para envío.',
          'Documentos muy largos con imágenes externas pueden demandar más memoria en exportaciones PNG/PDF. En esos casos conviene exportar por secciones.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Puedo abrir un archivo markdown existente?',
        answer:
          'Sí. Puedes cargar archivos .md o .markdown y continuar la edición con preview en tiempo real.',
      },
      {
        question: '¿Tiene modo de edición en pantalla completa?',
        answer:
          'Sí. El modo foco usa pantalla completa y mantiene editor y preview lado a lado en pantallas amplias.',
      },
      {
        question: '¿Qué formatos de exportación soporta?',
        answer:
          'Puedes exportar en Markdown (.md), HTML (.html), imagen PNG y PDF.',
      },
      {
        question: '¿El contenido se envía a servidor?',
        answer:
          'No por defecto. Edición, renderizado y exportación se ejecutan localmente en tu navegador.',
      },
      {
        question: '¿Funciona en celular?',
        answer:
          'Sí. La interfaz es responsive y adapta el layout para pantallas pequeñas.',
      },
    ],
  },
  'json-formatter': {
    name: 'Formateador y Minificador JSON',
    shortDescription:
      'Formatea, minifica y valida JSON gratis, sin registro y sin login, con errores legibles y copia rápida.',
    primaryKeyword: 'formateador json online gratis',
    secondaryKeywords: [
      'json minify online',
      'json pretty print',
      'validador json',
      'formatear json en navegador',
      'formateador json sin registro',
      'formateador json sin login',
    ],
    searchIntent:
      'Desarrolladores y analistas que necesitan validar y ajustar JSON rápido, gratis y sin registro.',
    seoTitle: 'Formateador JSON Online Gratis | Minify, Validación y Sin Registro',
    seoDescription:
      'Pega JSON para formatear, minificar y validar sintaxis en el navegador, gratis, sin registro y sin login.',
    h1: 'Formateador JSON Gratis, Sin Registro y Sin Login',
    intro:
      'Herramienta dedicada para limpiar payloads JSON, validar estructura y preparar salida en segundos.',
    contentBlocks: [
      {
        title: 'Validación antes de usar payloads',
        paragraphs: [
          'La herramienta valida sintaxis JSON antes de transformar el contenido, ayudando a detectar errores temprano.',
          'Los mensajes de error están pensados para facilitar corrección rápida.',
        ],
      },
      {
        title: 'Formatear y minificar en el mismo flujo',
        paragraphs: [
          'Puedes alternar entre salida legible para depuración y salida minificada para transporte.',
          'Esto es útil en pruebas de API, soporte y documentación técnica.',
        ],
        list: [
          'Formatear para lectura.',
          'Minificar para transferencia compacta.',
          'Copiar salida procesada con un clic.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Valida JSON inválido?',
        answer:
          'Sí. Detecta errores de sintaxis y devuelve un mensaje claro.',
      },
      {
        question: '¿Puedo formatear y minificar aquí mismo?',
        answer:
          'Sí. Ambas acciones están disponibles en la misma interfaz.',
      },
      {
        question: '¿El JSON se envía a servidor?',
        answer:
          'No por defecto. El procesamiento se realiza localmente en tu navegador.',
      },
    ],
  },
  'csv-viewer': {
    name: 'Visualizador y Convertidor de CSV',
    shortDescription:
      'Pega CSV o sube archivo para ver tabla, detectar separador automáticamente, cambiar delimitador y exportar a XLSX gratis.',
    primaryKeyword: 'visualizador csv online',
    secondaryKeywords: [
      'csv a xlsx',
      'abrir archivo csv online',
      'detectar separador csv',
      'cambiar separador csv',
      'ver tabla csv',
      'csv con punto y coma',
      'csv con tabulacion',
      'herramienta csv sin registro',
    ],
    searchIntent:
      'Usuarios y desarrolladores que necesitan abrir CSV como tabla, ajustar separadores y exportar en XLSX de forma rápida.',
    seoTitle: 'Visualizador CSV Online | Detectar Separador y Exportar XLSX',
    seoDescription:
      'Pega o sube CSV para ver tabla, detectar delimitador automáticamente, cambiar separador y exportar en XLSX. Gratis, sin registro y sin login.',
    h1: 'Visualizador CSV Online con Detección Inteligente de Separador y Exportación XLSX',
    intro:
      'Abre CSV desde texto pegado o archivo, revisa datos en tabla, ajusta delimitadores y exporta a XLSX en segundos.',
    contentBlocks: [
      {
        title: 'Detección inteligente de separadores CSV',
        paragraphs: [
          'Muchos sistemas exportan CSV con separadores distintos, como coma, punto y coma, tab o barra vertical. Esta herramienta detecta el separador probable para acelerar la apertura.',
          'Si el resultado detectado no coincide con tu archivo, puedes elegir manualmente otro separador y la tabla se recalcula al instante.',
        ],
      },
      {
        title: 'Pegar, subir, previsualizar y convertir en un solo flujo',
        paragraphs: [
          'Puedes pegar texto CSV o subir archivos .csv y .txt. La tabla se muestra con scroll interno para mantener buena experiencia en desktop y celular.',
          'Después de revisar los datos, puedes exportar a XLSX o convertir el CSV para otro delimitador según tu flujo.',
        ],
        list: [
          'Entrada por texto pegado o carga de archivo.',
          'Separador automático o manual.',
          'Previsualización de filas y columnas.',
          'Conversión de delimitador con copia y descarga.',
          'Exportación a XLSX en un clic.',
        ],
      },
      {
        title: 'Privacidad y limites prácticos',
        paragraphs: [
          'El procesamiento ocurre localmente en el navegador por defecto, sin necesidad de enviar datos CSV a backend para previsualizar o exportar.',
          'Archivos muy grandes pueden consumir memoria en equipos limitados. En móvil, conviene revisar datasets enormes por partes.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Puedo pegar CSV y también subir archivo?',
        answer:
          'Sí. La herramienta acepta ambos métodos en la misma interfaz.',
      },
      {
        question: '¿La detección de separador es automática?',
        answer:
          'Sí. Detecta separadores comunes automáticamente y puedes cambiarlo manualmente cuando quieras.',
      },
      {
        question: '¿Se puede exportar a XLSX?',
        answer:
          'Sí. Puedes exportar la tabla parseada como archivo XLSX.',
      },
      {
        question: '¿El CSV se envía a un servidor?',
        answer:
          'No por defecto. El parseo y la exportación ocurren localmente en tu navegador.',
      },
    ],
  },
  'text-diff': {
    name: 'Comparador de Textos y Diff Online',
    shortDescription:
      'Compara dos versiones de texto con diff visual, resumen ejecutivo y modo lista para auditoria rápida.',
    primaryKeyword: 'comparador de textos online',
    secondaryKeywords: [
      'diff online',
      'comparar dos textos',
      'comparar contratos online',
      'comparar listas online',
      'diff por linea',
      'comparar cambios de texto',
      'antes y despues texto',
      'comparar markdown online',
    ],
    searchIntent:
      'Usuarios, desarrolladores y equipos de contenido que necesitan revisar diferencias entre versiones de texto.',
    seoTitle: 'Comparador de Textos y Diff Online | Comparar Versiones con Resumen',
    seoDescription:
      'Compara dos textos online con diff por palabra, línea o párrafo, detecta adiciones/eliminaciones y exporta reporte.',
    h1: 'Comparador de Textos y Diff Online para Versiones, Contratos y Contenido',
    intro:
      'Compara texto original y nuevo lado a lado o inline, con metricas prácticas y exportación de reporte.',
    contentBlocks: [
      {
        title: 'Comparación flexible por nivel',
        paragraphs: [
          'La herramienta permite comparar por carácter, palabra, línea, parrafo o lista según el tipo de contenido.',
          'Funciona para contratos, articulos, descripciones SEO, documentación y código.',
        ],
      },
      {
        title: 'Metricas claras para revisión',
        paragraphs: [
          'El resultado muestra similitud, adiciones, eliminaciones, diferencia de tamaño y resumen ejecutivo.',
          'Puedes aplicar normalización para ignorar diferencias cosméticas como mayúsculas, acentos, espacios y puntuación.',
        ],
        list: [
          'Diff lado a lado.',
          'Diff inline.',
          'Lista de cambios.',
          'Modo comparación de listas.',
          'Exportación TXT y JSON.',
        ],
      },
      {
        title: 'Privacidad y limites',
        paragraphs: [
          'El procesamiento se realiza localmente en el navegador por defecto.',
          'En textos muy grandes, conviene comparar por bloques para mejor rendimiento en móvil.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Cómo comparar dos textos online?',
        answer:
          'Pega ambas versiones, elige modo y ejecuta comparar para generar el diff.',
      },
      {
        question: '¿Muestra adiciones y eliminaciones?',
        answer:
          'Sí. El resultado resalta contenido agregado y removido.',
      },
      {
        question: '¿Sirve para contratos y código?',
        answer:
          'Sí. Funciona para texto legal, técnico, markdown, html y código.',
      },
      {
        question: '¿Tiene modo para listas?',
        answer:
          'Sí. Muestra elementos en común, únicos y duplicados por lado.',
      },
      {
        question: '¿El texto se envía al servidor?',
        answer:
          'No por defecto. El diff se calcula en el navegador.',
      },
    ],
  },
  'open-graph-preview': {
    name: 'Open Graph Preview y Generador de Meta Tags',
    shortDescription:
      'Previsualiza enlaces, valida Open Graph/Twitter Card y genera snippets HTML y Next.js.',
    primaryKeyword: 'open graph preview online',
    secondaryKeywords: [
      'preview de link',
      'validador open graph',
      'twitter card preview',
      'generador de meta tags',
      'preview link whatsapp',
      'preview linkedin link',
      'metadata nextjs',
      'open graph tester',
    ],
    searchIntent:
      'Desarrolladores y marketing que necesitan validar cards sociales y generar metadatos consistentes.',
    seoTitle: 'Open Graph Preview Online | Validar Cards y Generar Meta Tags',
    seoDescription:
      'Previsualiza enlaces para redes sociales, valida campos OG/Twitter y genera meta tags HTML y metadata para Next.js.',
    h1: 'Open Graph Preview Online con Diagnóstico y Generador de Meta Tags',
    intro:
      'Prueba como se vera tu enlace al compartirlo, ajusta tags y copia snippets listos para producción.',
    contentBlocks: [
      {
        title: 'Preview visual por plataforma',
        paragraphs: [
          'Simula cards para Facebook, LinkedIn, WhatsApp, X y Discord para validar título, descripción e imagen.',
          'Esto reduce errores de presentación antes de publicar campañas o contenidos.',
        ],
      },
      {
        title: 'Auditoria por URL via backend con extracción profunda',
        paragraphs: [
          'La herramienta usa una ruta backend para consultar el HTML real y extraer metadatos con menos fricción de CORS en navegador.',
          'Luego puedes copiar meta tags HTML o snippet de metadata para Next.js.',
        ],
        list: [
          'Diagnostico de campos OG/Twitter.',
          'Cards de preview multi-plataforma.',
          'Extracción de iconos, manifest, canonical, alternates y hreflang.',
          'Extracción de app links y tags de verificación.',
          'Generador de meta tags HTML y snippet Next.js metadata.',
        ],
      },
      {
        title: 'Cache y comportamiento real',
        paragraphs: [
          'Algunas redes mantienen cache de preview y no actualizan al instante aunque las tags ya estén correctas.',
          'Cuando haya cambios recientes, revisa nuevamente tras un tiempo y usa validadores oficiales si es necesario.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Qué es Open Graph?',
        answer:
          'Es un estandar de metadatos para controlar como aparece una página al compartir un enlace.',
      },
      {
        question: '¿Por qué mi link sale sin imagen?',
        answer:
          'Suele ocurrir por og:image faltante, URL de imagen inaccesible, sin HTTPS o cache antiguo.',
      },
      {
        question: '¿Puede buscar tags automáticamente desde una URL?',
        answer:
          'Sí. Usa una ruta backend para extraer tags de forma más confiable.',
      },
      {
        question: 'Puedo generar metadata para Next.js?',
        answer:
          'Sí. La herramienta genera objeto metadata con openGraph y twitter.',
      },
      {
        question: '¿Qué tamaño de imagen OG recomiendan?',
        answer:
          'Un formato común es 1200x630 con URL absoluta HTTPS.',
      },
    ],
  },
  'image-converter': {
    name: 'Conversor de Imagen y PDF',
    shortDescription:
      'Convierte más de 20 formatos de imagen y PDF directamente en tu navegador con un flujo rápido, gratis, sin registro y sin login.',
    primaryKeyword: 'conversor de imagen a pdf gratis',
    secondaryKeywords: [
      'png a jpeg',
      'jpg a pdf',
      'pdf a png',
      'webp a jpg',
      'heic a jpg',
      'tiff a png',
      'avif a png',
      'convertir pdf a imagen online',
      'conversor de formatos de imagen',
      'conversor de imagen sin registro',
      'conversor pdf sin login',
    ],
    searchIntent:
      'Usuarios que necesitan convertir archivos entre muchos formatos de imagen y PDF rápido, gratis y sin registro.',
    seoTitle: 'Conversor de Imagen y PDF Online (20+ formatos) | Gratis y Sin Registro',
    seoDescription:
      'Convierte imágenes y PDFs con procesamiento local, sin registro obligatorio, sin login, descarga inmediata y cobertura de formatos amplia.',
    h1: 'Conversor de Imagen y PDF Gratis (20+ formatos), Sin Registro y Sin Login',
    intro:
      'Convierte archivos entre más de 20 formatos de imagen y PDF con procesamiento local y descarga inmediata en pocos pasos.',
    contentBlocks: [
      {
        title: 'Qué resuelve este conversor en la práctica',
        paragraphs: [
          'La herramienta cubre flujos comunes: optimizar imágenes para web, adaptar formatos para formularios de terceros, generar PDF desde imagen y extraer páginas de PDF para edición visual.',
          'Todo ocurre en el navegador para reducir fricción operativa y mantener mayor control sobre archivos sensibles o de clientes.',
        ],
      },
      {
        title: 'Conversiones populares para tareas del día a día',
        paragraphs: [
          'Puedes resolver conversiones comunes como png a jpeg, jpg a pdf, pdf a png, heic a jpg y tiff a png sin instalar aplicaciones de escritorio.',
          'La interfaz mantiene el flujo simple: sube el archivo, elige el formato de salida, ajusta opciones si hace falta y descarga.',
        ],
        list: [
          'PNG a JPEG para reducir peso en imágenes sin transparencia.',
          'JPEG a WEBP para optimización web moderna.',
          'Imagen a PDF para envío y archivo documental.',
          'PDF a imagen para edición de páginas individuales.',
        ],
      },
      {
        title: 'Calidad y rendimiento',
        paragraphs: [
          'En formatos con pérdida como JPEG y WEBP, ajustar calidad permite equilibrar tamaño y legibilidad. Un rango entre 80% y 92% suele funcionar bien.',
          'En PDFs largos, convertir por bloques de páginas mejora estabilidad en móvil y reduce consumo de memoria.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Puedo convertir imagen a PDF y PDF a imagen?',
        answer:
          'Sí. La herramienta soporta ambos sentidos e incluye exportación de páginas PDF como imágenes.',
      },
      {
        question: '¿Es gratis?',
        answer: 'Sí. Las conversiones principales son gratuitas y no exigen registro obligatorio.',
      },
      {
        question: '¿Los archivos se suben a servidor?',
        answer:
          'No. El procesamiento ocurre en el navegador y los archivos no se envían al servidor del sitio. Para abrir HEIC/HEIF, el navegador debe admitir esos formatos; si no los abre, guarda primero una copia JPEG en tu dispositivo.',
      },
      {
        question: '¿Qué formatos están disponibles?',
        answer:
          'La herramienta incluye más de 20 opciones de formato y páginas dedicadas por conversión. Hoy el flujo local cubre PNG, JPEG, WEBP, AVIF, GIF, TIFF, BMP, ICO, SVG, TGA y PDF, mientras que algunos formatos profesionales dependen del soporte del navegador.',
      },
      {
        question: '¿Funciona en celular?',
        answer:
          'Sí. La interfaz es responsive y mantiene las acciones principales accesibles en pantallas pequeñas.',
      },
    ],
  },
  'qr-code-generator': {
    name: 'Generador de Código QR con Logo',
    shortDescription:
      'Crea códigos QR gratis para texto o URL, sin registro, sin login, con logo central y descarga en varios formatos.',
    primaryKeyword: 'generador de código qr gratis',
    secondaryKeywords: [
      'qr sin registro',
      'crear qr online',
      'codigo qr con logo',
      'generador qr personalizado',
      'descargar qr png',
      'qr en pdf',
      'qr sin login',
      'generador qr ilimitado',
    ],
    searchIntent:
      'Usuarios que quieren generar códigos QR rápido, gratis, sin registro, sin login, personalizarlos y descargarlos.',
    seoTitle: 'Generador de Código QR Gratis, Sin Registro y Sin Login | PNG, SVG y PDF',
    seoDescription:
      'Genera códigos QR online gratis, sin cuenta ni login. Personaliza colores, agrega logo central y exporta PNG, JPEG, WEBP, SVG o PDF.',
    h1: 'Generador de Código QR Gratis, Sin Registro, Sin Login y con Descarga',
    intro:
      'Pega texto, URL, payload de pago o cualquier contenido y genera un código QR gratis en segundos. Personaliza estilo, añade logo central y exporta PNG, JPEG, WEBP, SVG o PDF.',
    contentBlocks: [
      {
        title: 'Cómo usar el generador de código QR',
        paragraphs: [
          'Ingresa o pega el contenido en el campo principal y el QR se renderiza en tiempo real en tu navegador. Puedes usar texto, enlaces, payloads de pago e identificadores internos.',
          'La herramienta es gratuita, no exige registro y permite uso ilimitado para pruebas, campañas o flujos de operación internos.',
          'Después de generar, ajusta color, fondo, forma de módulos, margen, corrección de error y tamaño final. Si quieres reforzar marca, agrega un logo central.',
        ],
      },
      {
        title: 'Gratis, sin registro y sin límite práctico',
        paragraphs: [
          'El objetivo es eliminar fricción: sin formularios, sin suscripción y sin bloqueo por cantidad de uso. Puedes crear y descargar QR al instante.',
          'Esto ayuda en operaciones donde la velocidad importa, como atención al cliente, logística, menús digitales, onboarding y campañas de marketing con cambios frecuentes de URL.',
        ],
      },
      {
        title: 'Buenas prácticas de escaneo y legibilidad',
        paragraphs: [
          'Para mejorar lectura, usa alto contraste entre módulos y fondo. Evita logos excesivamente grandes, ya que reducen la zona útil de escaneo.',
          'Si vas a imprimir el QR, prueba en más de un dispositivo antes de publicarlo. Para pantallas, valida tamaño mínimo en móvil y desktop.',
        ],
        list: [
          'Usa módulos oscuros sobre fondo claro para mayor contraste.',
          'Mantén el logo pequeño con margen interno suficiente.',
          'Prueba escaneo en iOS y Android antes de distribuir.',
        ],
      },
      {
        title: 'Privacidad y procesamiento local',
        paragraphs: [
          'La generación ocurre localmente en el navegador. El texto ingresado, el logo y los archivos exportados no se suben por defecto a servidor.',
          'Este modelo reduce latencia, mejora control del usuario y facilita uso en contextos sensibles como enlaces temporales o payloads internos.',
        ],
      },
    ],
    faq: [
      {
        question: '¿El generador de QR es realmente gratis?',
        answer:
          'Sí. Puedes generar y descargar códigos QR gratis, sin cuenta, sin login y sin pago oculto.',
      },
      {
        question: '¿Existe límite diario o por archivo?',
        answer:
          'No hay un límite práctico en la interfaz. Puedes crear tantos códigos QR como necesites.',
      },
      {
        question: '¿Puedo generar QR con logo central?',
        answer:
          'Sí. Sube una imagen para el centro y luego valida el escaneo en dispositivos reales.',
      },
      {
        question: '¿Qué formatos de descarga están disponibles?',
        answer:
          'Puedes exportar PNG, JPEG, WEBP, SVG y PDF. En navegadores compatibles también puedes copiar la imagen al portapapeles.',
      },
      {
        question: '¿El contenido se envía a servidor?',
        answer:
          'No. El procesamiento es local en el navegador y el contenido no se transmite a backend por defecto.',
      },
    ],
  },
  'invisible-character': {
    name: 'Carácter Invisible para Fortnite y Juegos',
    shortDescription:
      'Copia caracteres invisibles para Fortnite, Free Fire, COD Mobile, Discord y más con variantes de nickname, detector Unicode y removedor.',
    primaryKeyword: 'caracter invisible fortnite',
    secondaryKeywords: [
      'nombre invisible fortnite',
      'blank name fortnite',
      'nombre invisible free fire',
      'nombre invisible cod mobile',
      'texto invisible discord',
      'letra invisible copiar',
      'caracter invisible para juegos',
      'invisible username generator',
    ],
    searchIntent:
      'Jugadores y usuarios de redes sociales que buscan patrones Unicode invisibles para nombre de Fortnite, nickname gamer y perfiles.',
    seoTitle: 'Carácter Invisible para Fortnite y Juegos | Copiar y Pegar',
    seoDescription:
      'Copia un carácter invisible con un toque para Fortnite, Discord, Roblox y más. 20 opciones para probar, apodo invisible y detector. Gratis.',
    h1: 'Carácter Invisible para Fortnite, Free Fire, COD y Discord',
    intro:
      'Copia un carácter invisible con un toque y pégalo en Fortnite, Free Fire, Discord y más. Si el juego lo rechaza, hay 20 opciones para probar.',
    contentBlocks: [
      {
        title: 'Cómo usar un carácter invisible en Fortnite y otros juegos',
        paragraphs: [
          'Elige el juego o la red social y toca copiar. Luego pégalo en el campo de nombre. Para usarlo con un apodo, escribe el nombre y elige dónde va la parte invisible: antes, después, en medio, a ambos lados o sola.',
          'Los juegos cambian sus filtros, así que ningún carácter funciona para siempre. La lista incluye combinaciones con Hangul Filler, Braille Blank y caracteres de ancho cero para probar otra opción rápido.',
        ],
      },
      {
        title: 'Las 20 opciones para copiar',
        paragraphs: [
          'Son 7 combinaciones y 13 caracteres sueltos. La recomendada para tu plataforma aparece primero. Si la rechazan, toca otra: se copia al instante y también se aplica a tu apodo.',
          'Entre los caracteres sueltos están U+3164, U+2800, U+200B, U+200C, U+200D, U+2060 y U+FEFF. Cada opción muestra su código Unicode.',
        ],
        list: [
          'Copiar un carácter invisible para pruebas rápidas.',
          'Copiar otra de las 20 opciones cuando la primera falle.',
          'Poner la parte invisible antes, después o dentro de un apodo.',
          'Inspeccionar y eliminar caracteres ocultos de texto pegado.',
        ],
      },
      {
        title: 'Detector, limpieza y límites reales',
        paragraphs: [
          'Pega cualquier nickname en el detector para contar caracteres visibles e invisibles, revisar puntos Unicode y crear una versión limpia sin caracteres ocultos.',
          'La generación y detección se ejecutan localmente en el navegador por defecto. Ningún patrón garantiza 100% de aprobación, porque los filtros pueden cambiar con actualizaciones.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Qué carácter invisible funciona mejor para Fortnite?',
        answer:
          'No hay garantía fija, pero combinaciones zero-width, Hangul Filler (U+3164) y Braille Blank (U+2800) son buenas primeras opciones. Prueba las combinaciones de 2 a 4 caracteres.',
      },
      {
        question: 'Rechazaron el primer carácter. ¿Qué hago?',
        answer:
          'Toca otra opción de la lista, que se copia al instante, o cambia la posición de la parte invisible en tu apodo. Las combinaciones de 2 a 4 caracteres son una buena siguiente prueba.',
      },
      {
        question: '¿Puedo detectar y eliminar caracteres ocultos?',
        answer:
          'Sí. El detector lista los puntos Unicode ocultos y crea una versión limpia del texto pegado.',
      },
      {
        question: '¿Los datos se envían al servidor?',
        answer:
          'No por defecto. La detección y generación ocurren localmente en tu navegador.',
      },
    ],
  },
  'cpf-generator': {
    name: 'Generador de CPF válido',
    shortDescription:
      'Genera números de CPF válidos para pruebas con o sin puntuación, gratis, sin registro, sin login y con copia rápida.',
    primaryKeyword: 'generador de cpf válido gratis',
    secondaryKeywords: [
      'crear cpf válido',
      'generar cpf para pruebas',
      'cpf con puntuación',
      'cpf sin puntuación',
      'generador de cpf por lote',
      'cpf sin registro',
      'cpf sin login',
      'cpf para testing qa',
    ],
    searchIntent:
      'Desarrolladores, equipos QA y analistas que necesitan CPF válidos para validar formularios e integraciones sin registro.',
    seoTitle: 'Generador de CPF Válido Gratis | Con o Sin Puntuación',
    seoDescription:
      'Crea CPF válidos online para pruebas con opción con o sin puntuación, generación por lote y copia en un clic. Gratis, sin registro y sin login.',
    h1: 'Generador de CPF Válido Gratis con Copia Rápida y Sin Registro',
    intro:
      'Genera CPF matemáticamente válidos en segundos para flujos de prueba, con salida formateada o solo numérica.',
    contentBlocks: [
      {
        title: 'Genera CPF válidos para datos de prueba realistas',
        paragraphs: [
          'La herramienta crea valores de CPF usando el cálculo oficial de dígitos verificadores, por lo que los números pasan validaciones comunes de formularios y APIs.',
          'Puedes alternar entre salida con formato (000.000.000-00) y salida solo numérica (00000000000), según la regla de tu integración.',
        ],
      },
      {
        title: 'Casos de uso para producto, QA y desarrollo',
        paragraphs: [
          'Los equipos necesitan identificadores sintéticos pero válidos para probar flujos de registro, validaciones antifraude y reglas de backend.',
          'Con generación en lote y copia rápida, reduces trabajo manual al preparar planillas, fixtures y escenarios repetitivos.',
        ],
        list: [
          'Validar máscaras de CPF en formularios front-end.',
          'Probar reglas de payload en endpoints backend.',
          'Crear registros sintéticos para ambientes de staging.',
          'Cambiar formato de salida según terceros integrados.',
        ],
      },
      {
        title: 'Privacidad y límites de uso',
        paragraphs: [
          'La generación se ejecuta localmente en el navegador por defecto, sin subida obligatoria a servidor.',
          'Usa los CPF generados solo para pruebas y simulaciones, nunca para operaciones de identidad real.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Los números generados pasan validación de CPF?',
        answer:
          'Sí. El generador aplica las reglas oficiales de dígitos verificadores del CPF.',
      },
      {
        question: '¿Puedo elegir con o sin puntuación?',
        answer:
          'Sí. Puedes generar CPF con puntuación o solo con dígitos.',
      },
      {
        question: '¿Se pueden copiar varios CPF a la vez?',
        answer:
          'Sí. Puedes copiar toda la lista generada o copiar cada CPF por separado.',
      },
      {
        question: '¿Necesito crear cuenta?',
        answer:
          'No. La herramienta es gratis y no requiere registro ni login.',
      },
      {
        question: '¿Se envían los datos a servidor?',
        answer:
          'No por defecto. La generación ocurre localmente en tu navegador.',
      },
    ],
  },
  'password-generator': {
    name: 'Generador de Contraseña Segura',
    shortDescription:
      'Crea contraseñas seguras con longitud personalizada y tipos de caracteres, gratis, sin registro y sin login.',
    primaryKeyword: 'generador de contrasena segura gratis',
    secondaryKeywords: [
      'generador de contrasenas online',
      'crear contrasena aleatoria',
      'contrasena con simbolos',
      'contrasena con letras y numeros',
      'generador de contrasena sin registro',
      'generador de contrasena sin login',
      'contrasena fuerte para cuentas',
      'contrasena de longitud personalizada',
    ],
    searchIntent:
      'Usuarios que necesitan generar contraseñas seguras rápidamente para cuentas personales, sistemas de trabajo y pruebas.',
    seoTitle: 'Generador de Contraseña Segura Gratis | Letras, Números y Símbolos',
    seoDescription:
      'Genera contraseñas seguras online con longitud personalizada, selección de caracteres, regeneración automática y copia en un clic. Gratis, sin registro y sin login.',
    h1: 'Generador de Contraseña Segura Gratis con Copia Rápida',
    intro:
      'Genera contraseñas seguras en segundos con control total de longitud y tipos de caracteres, incluyendo mayúsculas, minúsculas, números y símbolos.',
    contentBlocks: [
      {
        title: 'Crea contraseñas más fuertes en pocos clics',
        paragraphs: [
          'La herramienta combina letras mayúsculas, minúsculas, números y símbolos para generar contraseñas aleatorias más robustas.',
          'El resultado se actualiza automáticamente cuando cambias longitud u opciones, acelerando pruebas de politicas de seguridad.',
        ],
      },
      {
        title: 'Casos de uso en el día a día',
        paragraphs: [
          'Muchas personas reutilizan contraseñas cortas y predecibles. Un generador configurable ayuda a crear credenciales únicas para cada servicio.',
          'Con botones de regenerar y copiar, el flujo es más rápido para alta de cuentas, renovación de accesos y preparación de credenciales QA.',
        ],
        list: [
          'Crear contraseñas más fuertes para correo y plataformas SaaS.',
          'Generar credenciales temporales para soporte técnico.',
          'Preparar contraseñas de prueba para staging y QA.',
          'Cumplir reglas específicas activando o desactivando tipos de caracteres.',
        ],
      },
      {
        title: 'Privacidad y limites prácticos',
        paragraphs: [
          'La generación ocurre localmente en el navegador por defecto, sin envío obligatorio a servidor.',
          'El campo de longitud no tiene tope fijo en la interfaz, pero valores muy altos pueden tardar más según el rendimiento del dispositivo.',
        ],
      },
    ],
    faq: [
      {
        question: '¿La contraseña se actualiza automáticamente?',
        answer:
          'Sí. La contraseña cambia automáticamente cuando modificas longitud u opciones, y también puedes usar regenerar.',
      },
      {
        question: '¿Puedo elegir los tipos de caracteres?',
        answer:
          'Sí. Puedes activar o desactivar mayúsculas, minúsculas, números y símbolos.',
      },
      {
        question: '¿Existe un máximo de longitud?',
        answer:
          'No hay un máximo fijo en la interfaz. Para longitudes muy altas, el tiempo depende del dispositivo.',
      },
      {
        question: '¿Puedo copiar la contraseña con un clic?',
        answer:
          'Sí. Usa el botón de copiar para enviar la contraseña actual al portapapeles.',
      },
      {
        question: '¿La contraseña se envía al servidor?',
        answer:
          'No por defecto. La generación ocurre localmente en tu navegador.',
      },
    ],
  },
  'base64-image-viewer': {
    name: 'Lector de Base64 para Imagen',
    shortDescription:
      'Pega Base64, visualiza la imagen al instante y descarga en varios formatos, gratis, sin registro y sin login.',
    primaryKeyword: 'lector de base64 para imagen online',
    secondaryKeywords: [
      'base64 a imagen',
      'decodificar base64 de imagen',
      'visualizar imagen base64',
      'base64 a png',
      'base64 a jpeg',
      'abrir base64 como imagen',
      'descargar imagen desde base64',
      'visor de data url',
    ],
    searchIntent:
      'Usuarios y desarrolladores que necesitan pegar Base64 para ver la imagen de inmediato y descargarla en otro formato.',
    seoTitle: 'Lector de Base64 para Imagen Online | Vista Previa y Descarga',
    seoDescription:
      'Pega Base64 y visualiza imagen en tiempo real. Descarga en varios formatos con conversión local, gratis, sin registro y sin login.',
    h1: 'Lector de Base64 para Imagen Gratis con Vista Previa Instantánea',
    intro:
      'Decodifica cadenas Base64 de imagen al instante, visualiza el resultado y exporta en multiples formatos.',
    contentBlocks: [
      {
        title: 'Convierte texto Base64 en imagen visible',
        paragraphs: [
          'La herramienta decodifica el Base64 y renderiza la imagen de inmediato en tu navegador para validar contenido técnico rápidamente.',
          'Después de revisar la vista previa, puedes descargar el archivo original o exportarlo a formatos como PNG, JPEG, WEBP y SVG.',
        ],
      },
      {
        title: 'Flujo práctico para APIs y soporte',
        paragraphs: [
          'Es útil cuando servicios backend devuelven imágenes Base64 dentro de JSON o payloads de webhooks.',
          'La vista previa lateral y la exportación por formato reducen pasos manuales en integraciones y pruebas QA.',
        ],
        list: [
          'Validar payloads de imagen Base64 desde API.',
          'Decodificar data URL a archivo descargable.',
          'Convertir salida decodificada a otro formato.',
          'Revisar imágenes sin software externo.',
        ],
      },
      {
        title: 'Privacidad y limites prácticos',
        paragraphs: [
          'La decodificación y renderizado ocurren localmente en el navegador por defecto, sin subida obligatoria a servidor.',
          'Cadenas Base64 muy grandes pueden requerir más memoria y tiempo según el dispositivo.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Debo subir el Base64 a un servidor?',
        answer:
          'No por defecto. La lectura y vista previa se procesan localmente en tu navegador.',
      },
      {
        question: '¿Soporta data URL y Base64 puro?',
        answer:
          'Sí. Acepta ambos formatos y permite definir MIME por defecto para contenido Base64 sin prefijo.',
      },
      {
        question: '¿Puedo descargar en diferentes formatos?',
        answer:
          'Sí. Tras decodificar, puedes exportar en varios formatos de imagen disponibles.',
      },
      {
        question: '¿La vista previa se actualiza al instante?',
        answer:
          'Sí. La vista se actualiza automáticamente cuando el Base64 es válido.',
      },
      {
        question: '¿La herramienta es gratuita?',
        answer:
          'Sí. Es gratis y no exige registro ni login obligatorio.',
      },
    ],
  },
  'image-to-base64': {
    name: 'Generador de Base64 desde Imagen',
    shortDescription:
      'Sube una imagen y genera Base64 automáticamente con vista previa, copia rápida y modo de salida configurable.',
    primaryKeyword: 'generador de base64 desde imagen online',
    secondaryKeywords: [
      'imagen a base64',
      'convertir imagen a base64',
      'png a base64',
      'jpg a base64',
      'generador de data url',
      'codificar imagen en base64',
      'copiar base64 de imagen',
      'base64 encoder online',
    ],
    searchIntent:
      'Usuarios y desarrolladores que necesitan convertir archivos de imagen a Base64 para APIs, front-end y pruebas técnicas.',
    seoTitle: 'Generador de Base64 desde Imagen | Convertir Imagen a Base64',
    seoDescription:
      'Sube imagen y genera Base64 al instante con vista previa, botón de copia y modo data URL. Gratis, sin registro y sin login.',
    h1: 'Generador de Base64 desde Imagen Gratis con Vista Previa y Copia',
    intro:
      'Convierte imágenes a Base64 automáticamente, elige modo de salida y copia el resultado en un clic.',
    contentBlocks: [
      {
        title: 'Codifica imágenes en Base64 para integraciones reales',
        paragraphs: [
          'La herramienta transforma imágenes subidas a Base64 para uso en payloads de API, assets inline y configuraciones técnicas.',
          'Puedes elegir formato de imagen de salida antes de codificar y cambiar entre data URL completo o solo Base64.',
        ],
      },
      {
        title: 'Usos comunes en operaciones técnicas',
        paragraphs: [
          'Equipos de desarrollo y QA usan Base64 para prototipos rápidos, ejemplos de API y escenarios donde no conviene adjuntar archivos separados.',
          'Con vista previa, copia y descarga en TXT, el flujo es ágil para soporte técnico y validaciones internas.',
        ],
        list: [
          'Generar Base64 para requests de API.',
          'Crear data URL para uso directo en HTML/CSS.',
          'Copiar Base64 en herramientas de prueba.',
          'Descargar salida Base64 como texto para compartir.',
        ],
      },
      {
        title: 'Privacidad y rendimiento',
        paragraphs: [
          'La conversión a Base64 ocurre localmente en el navegador por defecto, sin envío obligatorio a servidor.',
          'Imágenes grandes producen cadenas Base64 extensas, por lo que el tamaño final depende de resolución y formato elegido.',
        ],
      },
    ],
    faq: [
      {
        question: '¿La imagen se envía a servidor?',
        answer:
          'No por defecto. La conversión a Base64 se procesa localmente en tu navegador.',
      },
      {
        question: '¿Puedo copiar el Base64 con un clic?',
        answer:
          'Sí. El botón de copia envía el resultado directamente al portapapeles.',
      },
      {
        question: '¿Puedo elegir entre data URL y Base64 puro?',
        answer:
          'Sí. Puedes alternar el modo de salida según la necesidad de tu integración.',
      },
      {
        question: '¿Puedo cambiar formato de imagen antes de codificar?',
        answer:
          'Sí. Hay varias opciones de formato compatibles para codificar la imagen.',
      },
      {
        question: '¿Funciona en celular?',
        answer:
          'Sí. La interfaz responsive permite subir imagen, ver preview y copiar Base64 en mobile.',
      },
    ],
  },
  'image-compression': {
    name: 'Compresor de Imagen por Lote',
    shortDescription:
      'Comprime varias imágenes online con nivel ajustable, estimación de tamaño final y preview antes de descargar.',
    primaryKeyword: 'comprimir imagen online gratis',
    secondaryKeywords: [
      'compresor de imagen online',
      'reducir tamano de imagen',
      'comprimir foto online',
      'compresion de imagen por lote',
      'compresor jpeg',
      'compresor webp',
      'bajar peso de imagen',
      'optimizador de imagen web',
      'compresor de imagen sin registro',
      'compresor de imagen sin login',
    ],
    searchIntent:
      'Usuarios que necesitan reducir tamaño de imagen rápido con control de compresión y comparación visual.',
    seoTitle: 'Compresor de Imagen Online Gratis por Lote | Reducir Tamaño',
    seoDescription:
      'Comprime muchas imágenes a la vez con nivel ajustable, estimación de tamaño final, preview antes/despues y descarga rápida en el navegador.',
    h1: 'Compresor de Imagen por Lote Gratis con Estimación y Vista Previa',
    intro:
      'Sube varias imágenes, ajusta el nivel de compresión, compara resultados y descarga archivos más livianos.',
    contentBlocks: [
      {
        title: 'Como funciona la compresión de imagen por lote',
        paragraphs: [
          'La herramienta permite cargar varias imágenes en una sola tanda y aplicar compresión local directamente en el navegador.',
          'Antes de procesar, cada archivo muestra una estimación de tamaño final para ayudarte a elegir el nivel ideal.',
        ],
      },
      {
        title: 'Control de calidad y peso en un solo flujo',
        paragraphs: [
          'Puedes mantener formato original o convertir a JPEG/WEBP para mejorar reducción según tu caso de uso.',
          'Cada item incluye preview original y comprimido, tamaño final y porcentaje de reducción para validar antes de descargar.',
        ],
        list: [
          'Compresión ligera para conservar calidad.',
          'Compresión media para equilibrio general.',
          'Compresión alta para bajar más peso.',
          'Proceso por lote para muchos archivos en una sola corrida.',
        ],
      },
      {
        title: 'Privacidad y limites prácticos',
        paragraphs: [
          'El procesamiento ocurre localmente por defecto, sin subida automática a servidor.',
          'Imágenes muy grandes pueden tardar más según CPU y memoria del dispositivo.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Puedo comprimir varias imágenes a la vez?',
        answer:
          'Sí. La herramienta soporta carga múltiple y estado individual por archivo.',
      },
      {
        question: '¿Puedo elegir cuanto comprimir?',
        answer:
          'Sí. El slider permite definir compresión más leve o más agresiva.',
      },
      {
        question: '¿La estimación de tamaño final es exacta?',
        answer:
          'Es una estimación técnica. El resultado real puede variar por contenido, resolución y formato.',
      },
      {
        question: '¿Las imágenes se envían al servidor?',
        answer:
          'No por defecto. La compresión se ejecuta localmente en tu navegador.',
      },
      {
        question: '¿Funciona en móvil?',
        answer:
          'Sí. El layout es responsive y se adapta a pantallas pequeñas.',
      },
    ],
  },
  'instagram-image-optimizer': {
    name: 'Optimizador de Imágenes para Instagram',
    shortDescription:
      'Prepara fotos para Feed, carrusel, Story o portada de Reel con recorte ajustable, comparación y descarga por lote.',
    primaryKeyword: 'redimensionar imagen para instagram',
    secondaryKeywords: [
      'optimizador de imagen para instagram',
      'tamaño de foto para instagram',
      'recortar foto para story de instagram',
      'preparar imagenes para carrusel de instagram',
      'imagen 3:4 para instagram',
    ],
    searchIntent:
      'Personas que necesitan ajustar el encuadre y las dimensiones de fotos para Instagram antes de descargarlas y publicarlas manualmente.',
    seoTitle: 'Optimizador de Imágenes para Instagram | Recorte, Feed y Story',
    seoDescription:
      'Prepara fotos para Feed, carrusel, Story y portada de Reel. Ajusta el recorte, compara antes y después y descarga imágenes procesadas en el navegador.',
    h1: 'Optimizador de Imágenes para Instagram con Recorte y Vista Previa',
    intro:
      'Elige un destino, ajusta el recorte si hace falta, compara la imagen preparada y descárgala. El procesamiento ocurre en el navegador.',
    contentBlocks: [
      {
        title: 'Prepara el encuadre antes de publicar',
        paragraphs: [
          'El optimizador ajusta una foto para Feed, carrusel, Story o portada de Reel. Elige un destino y arrastra o amplía el recuadro para comprobar qué parte quedará en el archivo exportado.',
          'El preset vertical 3:4 para Feed usa 1080 × 1440 píxeles como referencia. Instagram también acepta otras formas para fotos, como 4:5, cuadrado y horizontal dentro de los límites publicados. Stories y portadas de Reel usan 9:16 como referencia visual; Instagram todavía puede aplicar sus propios ajustes al publicar.',
        ],
      },
      {
        title: 'Qué cambia en el archivo preparado',
        paragraphs: [
          'Las imágenes mayores que el destino se reducen sin ampliación automática. Si la proporción elegida es distinta de la original, se recorta el archivo exportado. JPEG es el formato automático para fotos y PNG permanece PNG para no quitar transparencia ni degradar gráficos sin una elección explícita.',
          'Cuando la proporción y las dimensiones ya caben en el destino, el modo automático conserva los bytes originales. Al recortar, redimensionar o cambiar el formato se crea un archivo nuevo y se pueden quitar metadatos como la ubicación; la decodificación del navegador también puede cambiar el perfil de color o la apariencia HDR.',
        ],
        list: [
          'Feed vertical 3:4, retrato 4:5, cuadrado u horizontal.',
          'Stories y portadas de Reel en 9:16; perfil en 1:1.',
          'Ajuste opcional de posición y zoom para cada foto.',
          'Comparación antes/después, descargas individuales y ZIP por lote.',
          'Registro local opcional de las condiciones de publicación y de tu preferencia tras comparar en Instagram.',
        ],
      },
      {
        title: 'Privacidad y límites',
        paragraphs: [
          'Las imágenes no se envían a un servidor: la lectura, el recorte y la exportación ocurren en el navegador. El original sigue disponible para comparar y descargar sin cambios. La orientación EXIF y HEIC dependen de los códecs del navegador y del dispositivo; si una foto no abre, guarda una copia JPEG e inténtalo de nuevo.',
          'El archivo exportado es una preparación técnica, no una simulación de la compresión de Instagram. La plataforma puede recomprimir la imagen después de publicarla, así que no se garantiza que una versión preparada se vea mejor en todos los dispositivos. Compara alternativas publicándolas en las mismas condiciones y revisa el resultado en Instagram.',
          'Después de comparar, puedes guardar una nota local con el dispositivo, la versión de Instagram, el tipo de publicación y las condiciones usadas. El historial queda en el navegador de este dispositivo y no contiene imágenes.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Mis imágenes se envían a un servidor?',
        answer:
          'No. La selección, el recorte, el cambio de tamaño y la exportación ocurren en el navegador. La herramienta no sube fotos a un servidor.',
      },
      {
        question: '¿Instagram acepta fotos 3:4?',
        answer:
          'Sí. Instagram anunció soporte para fotos 3:4 en publicaciones del Feed y carruseles. La aplicación todavía puede procesar las imágenes al publicar.',
      },
      {
        question: '¿La herramienta garantiza que Instagram no comprima mi foto?',
        answer:
          'No. Instagram puede recomprimir imágenes durante la publicación. Esta herramienta prepara el archivo, pero no puede predecir el resultado final de la plataforma.',
      },
      {
        question: '¿Puedo conservar la imagen sin cambios?',
        answer:
          'Sí. Elige “Mantener original” para usar los mismos bytes. El modo automático también conserva una foto sin recodificar cuando ya cabe en el destino.',
      },
      {
        question: '¿Qué formatos de imagen puedo usar?',
        answer:
          'JPEG, PNG y WebP son los formatos más compatibles. HEIC/HEIF puede abrirse en algunos navegadores; si tu dispositivo no tiene un códec compatible, guarda la foto como JPEG antes.',
      },
    ],
  },
  'remover-fundo-imagem': {
    name: 'Removedor de Fondo de Imagen por Chroma Key',
    shortDescription:
      'Quita fondos verdes, magenta, blancos o de color manual y descarga un PNG transparente en tamaño original.',
    primaryKeyword: 'removedor de fondo chroma key',
    secondaryKeywords: [
      'quitar fondo verde de imagen',
      'quitar fondo magenta',
      'quitar fondo blanco de imagen',
      'chroma key online',
      'crear png transparente',
      'quitar fondo sin perder calidad',
      'removedor de fondo sin registro',
      'imagen fondo transparente',
      'png transparente online',
      'despill chroma key imagen',
    ],
    searchIntent:
      'Usuarios que necesitan quitar un fondo chroma de una imagen y exportar PNG transparente sin reducir resolución.',
    seoTitle: 'Removedor de Fondo Chroma Key | PNG Transparente',
    seoDescription:
      'Quita fondos verdes, magenta, blancos o manuales de imágenes, compara 3 recortes y descarga PNG transparente.',
    h1: 'Removedor de Fondo de Imagen por Chroma Key para PNG Transparente',
    intro:
      'Quita fondos chroma de color sólido, ajusta threshold y softness, compara 3 resultados y exporta PNG transparente en tamaño original.',
    contentBlocks: [
      {
        title: 'Cómo funciona el recorte por chroma key',
        paragraphs: [
          'Esta herramienta elimina fondos de color sólido o casi sólido directamente en el navegador. Sube una imagen, elige el color chroma y compara recortes ligero, equilibrado y fuerte.',
          'El algoritmo mide la distancia de cada pixel al color elegido. Los pixels parecidos se vuelven transparentes, los bordes reciben una transición suave y los pixels lejanos quedan opacos.',
        ],
      },
      {
        title: 'Control de threshold, softness y despill',
        paragraphs: [
          'Threshold define que tan agresiva será la remoción del color elegido. Aumentalo si quedan restos de fondo; reducelo si el corte esta comiendo cabello, tela o detalles finos.',
          'Softness controla la transición del borde. Despill ayuda a reducir manchas verdes, magenta o blancas en bordes semi-transparentes.',
        ],
        list: [
          'Recorte ligero para detalles finos y bordes delicados.',
          'Recorte equilibrado como primer intento.',
          'Recorte fuerte cuando quedan halos o restos de fondo.',
          'Color automático por esquinas cuando el fondo esta limpio en los bordes.',
        ],
      },
      {
        title: 'PNG transparente en dimensiones originales',
        paragraphs: [
          'Los previews se reducen solo para comparar rápido. Al descargar, el recorte se aplica nuevamente sobre las dimensiones originales.',
          'La salida es PNG transparente, formato que conserva el canal alpha y evita recompresión JPEG en la exportación.',
        ],
      },
      {
        title: 'Limites prácticos',
        paragraphs: [
          'Chroma key funciona mejor con fondo bien iluminado y separación clara entre sujeto y color de fondo.',
          'Escenas complejas, sombras fuertes, reflejos o colores del sujeto parecidos al fondo pueden requerir edición manual.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Quita cualquier fondo automáticamente?',
        answer:
          'Está enfocada en fondos chroma como verde, magenta, blanco o un color sólido manual. Fondos reales complejos pueden requerir edición manual.',
      },
      {
        question: '¿La descarga reduce la resolución?',
        answer:
          'No. El preview se reduce para ir rápido, pero la descarga procesa la imagen original y mantiene ancho y alto originales.',
      },
      {
        question: '¿Las imágenes se suben al servidor?',
        answer:
          'No por defecto. Upload, preview, recorte y generación del PNG ocurren localmente en tu navegador.',
      },
      {
        question: '¿Qué formato de salida genera?',
        answer:
          'La herramienta exporta PNG con transparencia porque PNG conserva el canal alpha.',
      },
      {
        question: '¿Funciona en celular?',
        answer:
          'Sí. El layout es responsive, aunque imágenes muy grandes pueden tardar en celulares con poca memoria.',
      },
    ],
  },
  'video-compression': {
    name: 'Compresor de Video Online',
    shortDescription:
      'Comprime videos de hasta 10 GB en el navegador con calidad ajustable y vista previa. Los archivos permanecen en tu dispositivo.',
    primaryKeyword: 'comprimir video online gratis',
    secondaryKeywords: [
      'compresor de video online',
      'reducir tamano de video',
      'comprimir mp4 online',
      'compresion de video por lote',
      'reducir mb de video',
      'compresor de video rapido',
      'optimizador de video para subir',
      'compresor de video sin registro',
      'compresor de video sin login',
      'bajar peso de video',
    ],
    searchIntent:
      'Usuarios que buscan reducir tamaño de video con control de compresión y preview antes de descargar.',
    seoTitle: 'Compresor de Video Online Gratis | Reducir Tamaño',
    seoDescription:
      'Comprime videos de hasta 10 GB en el navegador con nivel ajustable, estimación de tamaño y vista previa. Los archivos permanecen en tu dispositivo.',
    h1: 'Compresor de Video Gratis para Archivos Grandes',
    intro:
      'Agrega videos de hasta 10 GB, ajusta la compresión, revisa el resultado y descarga archivos MP4 más livianos. Todos los archivos se procesan en tu dispositivo.',
    contentBlocks: [
      {
        title: 'Compresión de video en navegador',
        paragraphs: [
          'La herramienta reduce tamaño de videos sin instalar software de escritorio.',
          'Permite trabajar por lote y acompañar el progreso de cada archivo. Todos los videos se procesan en el navegador y no se envían al servidor del sitio. Los archivos de más de 512 MB usan procesamiento local en flujo.',
        ],
      },
      {
        title: 'Nivel de compresión con expectativa de tamaño',
        paragraphs: [
          'Con el slider puedes elegir entre compresión suave, media o fuerte según calidad deseada.',
          'Antes de ejecutar, se muestra una estimación de tamaño final basada en duración y perfil seleccionado.',
        ],
        list: [
          'Compresión baja para mantener más calidad.',
          'Compresión media para subidas diarias.',
          'Compresión alta para limites estrictos de peso.',
          'Flujo en lote para varios videos.',
        ],
      },
      {
        title: 'Privacidad y rendimiento',
        paragraphs: [
          'Todos los videos permanecen en el dispositivo y se comprimen en el navegador. Los archivos de más de 512 MB usan un worker con resultado temporal en el almacenamiento local. Los componentes de compresión pueden descargarse en el primer uso.',
          'Los videos grandes y de alta resolución pueden tardar bastante. Los navegadores móviles pueden pausar el trabajo al cambiar de aplicación o bloquear el celular; deja esta página abierta y conecta el dispositivo a la corriente si es posible.',
          'La herramienta procesa el flujo de medios en lugar de dividir el video en clips comprimidos por separado, para evitar cortes y problemas de sincronización al unir segmentos.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Puedo comprimir varios videos a la vez?',
        answer:
          'Sí. Se admite carga múltiple y cada video conserva estado individual.',
      },
      {
        question: '¿Puedo controlar la intensidad de compresión?',
        answer:
          'Sí. El slider de nivel define cuanto se reduce el archivo.',
      },
      {
        question: '¿La estimación de tamaño final es exacta?',
        answer:
          'Es una proyección técnica. El peso real puede variar según codec y complejidad de escenas.',
      },
      {
        question: '¿Los videos se envían al servidor?',
        answer:
          'No. Los videos se procesan en el navegador y no se envían al servidor del sitio. Los componentes de compresión pueden descargarse la primera vez que uses la herramienta.',
      },
      {
        question: '¿Puedo comprimir un video de 5 GB en el celular?',
        answer:
          'Se aceptan archivos de hasta 10 GB, pero un video de 5 GB puede tardar bastante y requiere codecs compatibles y espacio libre. Deja la página abierta; el navegador móvil puede pausar el proceso cuando la aplicación pasa a segundo plano.',
      },
    ],
  },
  'extrair-audio-de-video': {
    name: 'Editor de Audio y Extractor de Audio de Video',
    shortDescription:
      'Extrae audio de videos, importa audios o URLs directas de media, corta por waveform, renombra clips y descarga archivos separados en MP3, WAV, M4A, OGG o WEBM.',
    primaryKeyword: 'extraer audio de video online gratis',
    secondaryKeywords: [
      'editor de audio online',
      'cortar audio online',
      'extraer mp3 de video',
      'separar audio de video',
      'editor waveform audio',
      'descargar audio de video en mp3',
      'recortar mp3 online',
      'editor de audio sin registro',
      'extraer sonido de video para juego',
      'audio cutter online',
    ],
    searchIntent:
      'Usuarios que necesitan extraer sonidos específicos de videos o audios, cortar por onda sonora, escuchar clips y descargar archivos separados.',
    seoTitle: 'Extraer Audio de Video Online Gratis | Editor Waveform y MP3',
    seoDescription:
      'Extrae audio de video, importa MP3/WAV/M4A o URLs directas de media, corta en la waveform, escucha clips, renombra archivos y descarga audios separados. Gratis y sin registro.',
    h1: 'Extraer Audio de Video Online con Editor Waveform y Cortes en MP3',
    intro:
      'Extrae audio de videos, importa archivos de audio o URLs directas de media, corta por waveform, renombra clips y descarga cada parte por separado en MP3 u otros formatos.',
    contentBlocks: [
      {
        title: 'Extraer audio de video y editar en el mismo flujo',
        paragraphs: [
          'Esta herramienta sirve para quien necesita capturar sonidos específicos de un video y convertirlos en archivos de audio utilizables. Sube un video, importa una URL directa de archivo de media, extrae la pista de audio y abre el editor con waveform para seleccionar el momento exacto.',
          'También puedes importar audio directamente. Es útil cuando ya tienes un MP3, WAV, M4A, OGG o FLAC y solo quieres recortar, renombrar y exportar clips menores.',
        ],
      },
      {
        title: 'Cortes por waveform, preview y exportación por clip',
        paragraphs: [
          'Después de cargar una pista, la página muestra la onda sonora para encontrar picos, silencios, voces y efectos con más rapidez. Haz clic para ubicar el cursor, arrastra en la waveform para crear selecciones y usa las asas del clip para mover o redimensionar cortes con precisión.',
          'Cada corte puede tener su propio nombre antes de descargar. Esto ayuda a organizar efectos de juego, frases, sonidos ambiente, samples, música corta y clips de referencia.',
        ],
        list: [
          'Extraer audio de video en MP3, WAV, M4A, OGG o WEBM.',
          'Importar URLs directas de audio o video cuando el servidor de origen permite acceso desde el navegador.',
          'Intentar separar streams internas cuando el archivo contiene multiples pistas.',
          'Escuchar el rango seleccionado antes de exportar.',
          'Crear varios cortes y descargarlos como archivos separados.',
          'Renombrar cada clip antes de descargar.',
        ],
      },
      {
        title: 'Usos prácticos',
        paragraphs: [
          'Un desarrollador de juego puede subir un video del celular, encontrar un sonido limpio de agua, puerta, pasos o impacto, y descargar un MP3 separado para probarlo en el proyecto.',
          'Creadores de contenido pueden quitar espacios muertos al inicio y final de una grabación, dividir una entrevista en partes menores o extraer audio de un video corto para ediciones futuras.',
        ],
      },
      {
        title: 'Privacidad, formatos y limites',
        paragraphs: [
          'El editor está pensado para procesamiento local en el navegador. La waveform, el preview y la exportación con FFmpeg corren en el dispositivo del usuario, sin subida automática de archivos por esta herramienta.',
          'Las URLs directas dependen de CORS y del permiso del servidor de origen. Los enlaces de plataformas como YouTube, X/Twitter y Facebook no se descargan directamente con la herramienta; usa un archivo local que tengas permiso para editar.',
          'Archivos largos o pesados pueden requerir bastante memoria y CPU. En celulares simples, trabaja con videos menores o exporta pocos cortes por vez. Algunos formatos antiguos o muy específicos dependen del soporte de FFmpeg en el navegador.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Puedo extraer audio de un video y descargar MP3?',
        answer:
          'Sí. Sube el video o importa una URL directa de archivo, extrae el audio y elige MP3 como formato de salida antes de exportar los clips.',
      },
      {
        question: '¿Puedo importar un audio listo y solo recortarlo?',
        answer:
          'Sí. La herramienta acepta audios como MP3, WAV, M4A, OGG y FLAC para cortar, escuchar y exportar clips separados.',
      },
      {
        question: '¿Puede separar pistas internas de audio de un video?',
        answer:
          'La herramienta intenta separar streams de audio cuando el archivo tiene más de una pista interna. Si el video tiene todo mezclado en una única pista, no puede aislar voz, música o efectos perfectamente sin separación por inteligencia artificial.',
      },
      {
        question: '¿Los archivos se suben a servidor?',
        answer:
          'No por defecto. El procesamiento ocurre en el navegador con APIs locales y FFmpeg del cliente.',
      },
      {
        question: '¿Puedo pegar un enlace de YouTube, X/Twitter o Facebook?',
        answer:
          'No para descarga directa de esas plataformas. La herramienta acepta archivos locales y URLs directas de media cuando el servidor permite acceso desde el navegador.',
      },
    ],
  },
  'transcricao-de-audio-e-video': {
    name: 'Transcripción de Audio y Video a Texto',
    shortDescription:
      'Transcribe audio y video, revisa subtítulos con timestamps y crea un video con texto personalizado directamente en el navegador.',
    primaryKeyword: 'transcribir audio y video a texto',
    secondaryKeywords: [
      'audio a texto online',
      'video a texto online',
      'transcripcion automatica de audio',
      'generar subtitulos srt automaticamente',
      'whisper en el navegador',
      'transcribir video a texto gratis',
      'convertir audio en texto',
      'poner subtitulos a un video',
      'integrar subtitulos en video',
      'editar subtitulos con timestamps',
      'subtitulos personalizados para video',
      'transcripcion offline en el navegador',
      'audio a texto sin subir archivos',
    ],
    searchIntent:
      'Usuarios que necesitan transcribir reuniones, clases, entrevistas o videos, corregir los subtitulos reconocidos y exportar un video subtitulado sin subir los archivos a un servidor.',
    seoTitle: 'Transcribir Audio y Video y Agregar Subtítulos Personalizados',
    seoDescription:
      'Transcribe audio y video en el navegador, edita subtítulos con timestamps y crea un video con texto personalizado. Exporta SRT o VTT sin subir archivos.',
    h1: 'Transcribe Audio y Video y Crea Subtítulos Personalizados',
    intro:
      'Transcribe audio y video en tu navegador, revisa los segmentos con timestamps y crea un video con subtítulos personalizados. Ajusta posición, tamaño, color y fuente sin enviar tus archivos a un servidor.',
    contentBlocks: [
      {
        title: 'Transcribe audio y video en el navegador',
        paragraphs: [
          'Whisper convierte el habla en texto y divide el resultado en segmentos con timestamps. Sube audios como MP3, WAV, M4A, AAC, OGG, OPUS o FLAC, o videos como MP4, MOV, WEBM y MKV. En los videos, el navegador extrae la pista de audio para reconocer el habla.',
          'El modelo funciona en tu dispositivo. Cuando está disponible, la transcripción usa WebGPU; de lo contrario, se ejecuta en la CPU con un modelo ligero recomendado para móviles y dispositivos con menos recursos. Los archivos del modelo se descargan la primera vez y pueden guardarse en la caché del navegador.',
        ],
      },
      {
        title: 'Revisa el texto y reduce repeticiones inesperadas',
        paragraphs: [
          'El reconocimiento puede confundir nombres, acentos, voces superpuestas, canciones o audio con ruido. La herramienta reduce los bucles largos de frases repetidas que pueden aparecer cuando el modelo pierde el contexto, pero conserva las repeticiones que pueden formar parte de una conversación. Esto evita bloques enormes de palabras duplicadas, aunque siempre conviene revisar el resultado.',
          'En la vista de segmentos, revisa cada frase junto a su timestamp y usa el reproductor para escuchar ese punto. Antes de crear subtítulos, los segmentos largos se dividen en líneas más cortas que puedes editar. Corrige palabras y puntuación antes de exportar.',
        ],
      },
      {
        title: 'Personaliza y exporta subtítulos para video',
        paragraphs: [
          'Después de transcribir un video, elige “Subtitular video” en el resultado. La vista previa sigue la reproducción y permite ubicar el texto arriba, en el centro o abajo. Ajusta el tamaño, elige un color, selecciona una fuente sin serifa, con serifa o monoespaciada y añade un fondo oscuro para mejorar el contraste.',
          'El video exportado lleva los subtítulos integrados en la imagen. El navegador lo procesa localmente y en tiempo real; deja la página abierta hasta terminar. La resolución de salida se limita a 1920 por 1080 píxeles y el formato depende del navegador, normalmente WebM o MP4. Si no se puede grabar video, exporta SRT o WebVTT para usar en otro editor.',
        ],
      },
      {
        title: 'Privacidad, rendimiento y formatos de exportación',
        paragraphs: [
          'El audio, el video, las transcripciones y los videos subtitulados se procesan en el navegador. No se suben a nuestros servidores ni se incluyen en eventos de análisis. Solo se descargan los archivos del modelo para que funcione el reconocimiento de voz.',
          'La velocidad depende del dispositivo, del tamaño del archivo y del soporte para WebGPU. Sin aceleración gráfica, la CPU puede tardar más que la duración del audio, sobre todo en grabaciones largas. Puedes cancelar la transcripción y, al terminar, copiar el texto o exportar TXT, texto con timestamps, SRT, WebVTT y JSON.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Cómo crear un video con subtítulos integrados en la imagen?',
        answer:
          'Sube un video, transcribe el audio y elige “Subtitular video”. Revisa los subtítulos con timestamps, ajusta posición, tamaño, color y fuente y crea una nueva copia del video.',
      },
      {
        question: '¿Puedo corregir palabras antes de exportar?',
        answer:
          'Sí. Cada subtítulo tiene un campo de texto editable y conserva su timestamp. Corrige palabras, puntuación y nombres antes de generar el video.',
      },
      {
        question: '¿Por qué una transcripción puede repetir palabras?',
        answer:
          'Los modelos de voz pueden entrar en bucles cuando la música, el ruido, el silencio o una voz difícil de entender complican el reconocimiento. La herramienta reduce las repeticiones largas y puedes revisar cada segmento antes de exportar.',
      },
      {
        question: '¿Funciona en un móvil sin WebGPU?',
        answer:
          'Sí. Sin WebGPU, el navegador usa un modelo ligero en la CPU. Puede tardar más, pero no depende de una tarjeta gráfica compatible. El video subtitulado también se procesa en el dispositivo y en tiempo real.',
      },
      {
        question: '¿Mis archivos de audio y video se suben a un servidor?',
        answer:
          'No. La transcripción, la vista previa y el procesamiento de subtítulos ocurren localmente en el navegador. Solo se descargan los archivos del modelo.',
      },
    ],
  },
  'descobrir-ip-publico': {
    name: 'Descubrir IP Pública e Información',
    shortDescription:
      'Descubra su IP pública, ISP estimado y datos básicos del dispositivo y la ubicación aproximada desde su navegador.',
    primaryKeyword: 'descubrir ip publica',
    secondaryKeywords: [
      'mi ip',
      'ip publica',
      'que ip tengo',
      'consulta ip',
      'info ip',
    ],
    searchIntent:
      'Usuarios que necesitan conocer su IP pública, ISP y datos básicos del dispositivo para diagnóstico y configuración de red.',
    seoTitle: 'Descubrir IP Pública | ISP, Ubicación y Dispositivo',
    seoDescription:
      'Encuentre su dirección IP pública, ISP estimado, ciudad/región aproximada y datos básicos del dispositivo. Consulta desde el navegador a un servicio público; no se envía al servidor.',
    h1: 'Descubra su IP Pública y la Información del Dispositivo',
    intro:
      'Descubra rápidamente su IP pública, proveedor estimado (ISP) y datos básicos del dispositivo y ubicación aproximada.',
    contentBlocks: [
      {
        title: 'Qué hace esta herramienta',
        paragraphs: [
          'La herramienta identifica la IP pública visible en Internet y consulta un servicio público para devolver información adicional como ISP, ciudad/región aproximada y coordenadas.',
          'La petición se realiza directamente desde su navegador al servicio público y los resultados se muestran en pantalla. Los detalles del dispositivo (SO y navegador) se detectan desde el User-Agent para facilitar diagnósticos rápidos.',
        ],
      },
      {
        title: 'Cuándo usarla',
        paragraphs: [
          'Úsela para verificar qué IP pública está usando su conexión, confirmar si su ISP cambió, validar reglas de firewall, probar bloqueos geográficos o recopilar información para soporte.',
        ],
        list: [
          'Verificar la IP pública antes de configurar servicios externos.',
          'Confirmar qué ISP aparece para servicios externos.',
          'Obtener una ubicación aproximada basada en IP para diagnóstico (no precisa).',
          'Copiar la IP en distintos formatos (con o sin puntos) para scripts y validaciones.',
        ],
      },
      {
        title: 'Privacidad y limitaciones',
        paragraphs: [
          'La herramienta realiza una llamada desde el navegador a un servicio público de IP. No se envía información al servidor de este sitio. La ubicación basada en IP es una estimación y puede reflejar la región del ISP.',
          'No utilice estos resultados para decisiones legales, de seguridad o que requieran alta precisión.',
        ],
      },
      {
        title: 'Cómo copiar la IP',
        paragraphs: [
          'Puede copiar la IP tal como aparece (con puntos) o en formato compacto sin puntos, útil para sistemas que esperan solo dígitos. La interfaz ofrece botones de copia para ambos formatos.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Qué es una IP pública?',
        answer:
          'Una IP pública es la dirección que su conexión usa en Internet y que ven los servidores externos. Varios dispositivos detrás de un router pueden compartir la misma IP pública.',
      },
      {
        question: '¿El sitio recibe mi IP?',
        answer:
          'No. La petición se realiza directamente desde su navegador a un servicio público de IP; este sitio no recibe ni persiste automáticamente su IP.',
      },
      {
        question: '¿La ubicación es precisa?',
        answer:
          'No necesariamente. La ubicación basada en IP es una estimación y puede apuntar a la región del ISP en lugar de su dirección exacta.',
      },
      {
        question: '¿Puedo copiar la IP sin puntos?',
        answer:
          'Sí. Hay un botón para copiar la IP sin puntos (por ejemplo 123456789 en lugar de 123.456.78.9) para sistemas que requieren solo dígitos.',
      },
      {
        question: '¿La herramienta es gratuita?',
        answer: 'Sí. Utiliza un servicio público para consultas básicas.',
      },
    ],
  },
  'email-temporario': {
    name: 'Correo Temporal',
    shortDescription:
      'Genera un correo desechable para recibir mensajes por hasta 1 hora, con expiración automática.',
    primaryKeyword: 'correo temporal gratis',
    secondaryKeywords: [
      'correo temporal',
      'email temporal',
      'correo desechable',
      'temp mail',
      'inbox temporal',
      'email para pruebas',
      'correo para registro rapido',
      'proteccion contra spam',
    ],
    searchIntent:
      'Usuarios y equipos técnicos que necesitan una inbox de corta duración para registros simples, pruebas de QA y privacidad básica.',
    seoTitle: 'Correo Temporal Gratis',
    seoDescription:
      'Crea un correo temporal gratis para recibir mensajes por tiempo limitado. Ideal para pruebas, registros rápidos y reducir spam en tu email principal.',
    h1: 'Correo Temporal',
    intro:
      'Genera una inbox desechable en segundos para recibir correos por tiempo limitado y proteger tu dirección principal.',
    contentBlocks: [
      {
        title: '¿Qué es un correo temporal?',
        paragraphs: [
          'Un correo temporal es una dirección desechable creada al instante para uso corto. Permite recibir mensajes sin exponer tu inbox personal o de trabajo en todos los sitios.',
          'En esta herramienta, cada inbox tiene expiración y los mensajes se eliminan automáticamente al finalizar el TTL.',
        ],
      },
      {
        title: '¿Para que sirve un correo temporal?',
        paragraphs: [
          'Las inbox temporales son útiles para flujos de bajo riesgo, como registros de prueba, validaciones rápidas y revisiones de formularios.',
          'También son útiles en QA para validar correos transaccionales sin crear cuentas permanentes.',
        ],
        list: [
          'Probar flujos de registro y verificación por email.',
          'Recibir códigos de un solo uso en staging o QA.',
          'Proteger tu correo principal contra spam de marketing.',
          'Validar plantillas de email disparadas por webhook.',
        ],
      },
      {
        title: '¿Es seguro usar correo temporal?',
        paragraphs: [
          'Es una opción practica para privacidad básica y control de spam, pero no garantiza anonimato total. Debe usarse como canal temporal para escenarios de bajo riesgo.',
          'Como la información expira, no conviene usarla en cuentas que dependan de historial de mensajes.',
        ],
      },
      {
        title: 'Cuando no usar correo temporal',
        paragraphs: [
          'No lo uses para bancos, exchanges, servicios financieros, recuperación de contraseña o cuentas donde necesites acceso permanente a notificaciones.',
          'Para servicios importantes, usa un correo permanente con autenticación fuerte.',
        ],
      },
    ],
    faq: [
      {
        question: '¿Cuánto tiempo queda activa la inbox temporal?',
        answer:
          'Por defecto, la inbox dura 1 hora y luego expira automáticamente junto con sus mensajes.',
      },
      {
        question: '¿Puedo enviar correos desde esta herramienta?',
        answer:
          'No. Esta funcionalidad es solo para recepción de mensajes inbound.',
      },
      {
        question: '¿Necesito crear cuenta para usarla?',
        answer:
          'No. Puedes generar una dirección y leer mensajes directamente en la página.',
      },
      {
        question: '¿Los mensajes se guardan para siempre?',
        answer:
          'No. El almacenamiento es temporal y los datos se eliminan automáticamente al expirar el TTL.',
      },
      {
        question: '¿Sirve para cuentas criticas o financieras?',
        answer:
          'No es recomendado. Para cuentas importantes usa un correo permanente y seguro.',
      },
    ],
  },
  ...newMediaTranslations.es,
};

const zhTranslations: Record<ToolId, ToolTranslation> = {
  ...enTranslations,
  'html-viewer': {
    name: '在线 HTML 编辑器与预览工具',
    shortDescription:
      '在浏览器中编辑 HTML、CSS 和 JavaScript，使用沙盒预览、控制台调试、代码模板和 HTML 文件导出。',
    primaryKeyword: '在线 HTML 编辑器',
    secondaryKeywords: [
      'HTML 在线预览',
      'HTML CSS JS 在线编辑器',
      '在线运行 HTML 代码',
      '带控制台的 HTML 编辑器',
      'HTML 沙盒预览',
      '浏览器 HTML playground',
    ],
    searchIntent:
      '开发者、设计师和学生希望快速编写并预览 HTML、CSS 和 JavaScript 片段，并在浏览器中检查控制台输出。',
    seoTitle: '在线 HTML 编辑器 | CSS、JavaScript、实时预览与控制台',
    seoDescription:
      '在线编写 HTML、CSS 和 JavaScript，使用语法高亮、沙盒预览和控制台调试。代码在浏览器本地处理，可导出完整 HTML 文件。',
    h1: '在线 HTML 编辑器：实时预览 CSS、JavaScript 和控制台',
    intro:
      '直接在浏览器中编写和运行 HTML、CSS 与 JavaScript，查看响应式预览和控制台消息，并导出完整的 .html 文件。',
    contentBlocks: [
      {
        title: '在一个工作区编写 HTML、CSS 和 JavaScript',
        paragraphs: [
          'HTML 编辑器提供独立的代码面板，支持语法高亮、行号和基础检查。它适合测试页面片段、表单、表格、邮件模板或小型界面，不需要先安装完整的开发环境。',
          '编辑代码后，可以手动运行预览，也可以启用自动运行。预览会将 HTML、CSS 和 JavaScript 组合到隔离的 iframe 中，方便快速查看页面效果。',
        ],
      },
      {
        title: '通过预览和控制台检查页面',
        paragraphs: [
          '控制台会显示预览中产生的日志、警告、运行时错误和未处理的 Promise 拒绝。桌面、平板和手机宽度选项可以帮助你检查布局在不同屏幕上的表现。',
          '你也可以从模板开始，或导入 HTML、CSS 和 JavaScript 文件。完成后，可以复制生成的文档、下载 .html 文件，或在新标签页中打开预览。',
        ],
        list: [
          '在 HTML、CSS 和 JavaScript 面板之间切换。',
          '使用沙盒预览查看页面和控制台输出。',
          '导入 .html、.css 和 .js 文件继续编辑。',
          '复制或下载包含样式和脚本的完整 HTML 文档。',
        ],
      },
      {
        title: '代码处理方式与安全边界',
        paragraphs: [
          '编辑和预览默认在你的浏览器中完成，代码不会自动上传到工具服务器。导入的文件也在本地读取。',
          '预览会在沙盒 iframe 中运行脚本，但这不能替代安全审查。测试外部代码时，请只运行你信任的内容。大型项目或完整构建流程仍应使用本地开发环境。',
        ],
      },
    ],
    faq: [
      {
        question: '这个 HTML 编辑器可以运行 JavaScript 吗？',
        answer: '可以。JavaScript 会在沙盒预览中运行，日志、警告和运行时错误会显示在工具的控制台中。',
      },
      {
        question: '可以分别导入 HTML、CSS 和 JavaScript 文件吗？',
        answer: '可以。你可以导入 .html、.css 和 .js 文件，选择主 HTML 文件，然后继续在编辑器中修改。',
      },
      {
        question: '可以下载最终页面吗？',
        answer: '可以。你可以复制生成的文档，或下载包含 CSS 和 JavaScript 的完整 .html 文件。',
      },
      {
        question: '我的代码会上传到服务器吗？',
        answer: '默认不会。编辑、预览和文件读取都在浏览器本地进行。',
      },
      {
        question: '手机上可以使用吗？',
        answer: '可以。编辑器支持移动屏幕，也可以切换手机预览宽度来检查响应式布局。',
      },
    ],
  },
  'invisible-character': {
    name: 'Fortnite 与游戏隐藏字符生成器',
    shortDescription:
      '复制适用于 Fortnite、Free Fire、COD Mobile、Discord 等平台的隐藏字符,支持昵称变体生成、Unicode 检测和清除功能。',
    primaryKeyword: 'fortnite 隐藏字符',
    secondaryKeywords: [
      'fortnite 隐藏昵称',
      'fortnite 空白名字',
      'free fire 隐藏昵称',
      'cod mobile 隐藏昵称',
      'discord 隐藏文字',
      '空白字符复制粘贴',
      '隐藏用户名生成器',
      '游戏隐藏字符',
    ],
    searchIntent:
      '希望为 Fortnite 显示名称、游戏昵称和个人资料复制并测试隐藏 Unicode 字符的玩家和社交用户。',
    seoTitle: 'Fortnite 与游戏隐藏字符 | 复制粘贴',
    seoDescription:
      '一键复制隐藏字符，适用于 Fortnite、Discord、Roblox 等。提供 20 个选项、昵称组合和检测工具，免费使用。',
    h1: 'Fortnite、Free Fire、COD 和 Discord 的隐藏字符',
    intro:
      '一键复制隐藏字符，粘贴到 Fortnite、Free Fire、Discord 等平台。如果被拒绝，还有 20 个选项可以尝试。',
    contentBlocks: [
      {
        title: '如何在 Fortnite 等游戏中使用隐藏字符',
        paragraphs: [
          '选择游戏或社交平台，点击复制，然后粘贴到名称栏。如需与昵称搭配，请输入昵称并选择隐藏字符的位置：前面、后面、中间、两侧或单独使用。',
          '游戏会更改名称过滤规则，因此没有永久有效的字符。列表中包含 Hangul Filler、Braille Blank 和零宽度字符的组合，方便你快速换用其他选项。',
        ],
      },
      {
        title: '可复制的 20 个选项',
        paragraphs: [
          '共有 7 种组合和 13 个单独字符，适合所选平台的选项排在最前面。如果被拒绝，点击其他选项即可立即复制，并同时应用到你的昵称。',
          '单独字符包括 U+3164、U+2800、U+200B、U+200C、U+200D、U+2060 和 U+FEFF。每个选项都会显示其 Unicode 编码。',
        ],
        list: [
          '复制单个隐藏字符用于快速测试。',
          '第一个选项无效时，从 20 个选项中另选一个。',
          '把隐藏字符放在昵称的前面、后面或中间。',
          '检测并移除粘贴文本中的隐藏字符。',
        ],
      },
      {
        title: '检测、清除与实际使用限制',
        paragraphs: [
          '将任意昵称粘贴到检测工具中,即可统计可见和隐藏字符数量、查看具体编码点,并生成不含隐藏 Unicode 的干净版本。',
          '默认情况下,生成和检测都在你的浏览器本地完成。由于平台可能随时调整验证规则,没有任何组合能保证100%通过。',
        ],
      },
    ],
    faq: [
      {
        question: 'Fortnite 中哪种隐藏字符效果最好?',
        answer:
          '没有固定的保证,但零宽度字符组合、Hangul Filler(U+3164)和 Braille Blank(U+2800)是不错的首选。可以先测试2到4个字符的组合。',
      },
      {
        question: '第一个字符被拒绝了怎么办？',
        answer:
          '点击列表中的其他选项即可立即复制，或者更改隐藏字符在昵称中的位置。建议接着尝试 2 到 4 个字符的组合。',
      },
      {
        question: '可以检测并移除隐藏字符吗?',
        answer:
          '可以。检测工具会列出文本中的隐藏 Unicode 编码点,并生成一份清理后的干净版本。',
      },
      {
        question: '我输入的内容会发送到服务器吗?',
        answer: '默认不会。字符的生成和检测都在你的浏览器本地完成。',
      },
    ],
  },
};

const translations: Record<Exclude<NonPtLocale, 'fr'>, Record<ToolId, ToolTranslation>> = {
  en: enTranslations,
  es: esTranslations,
  zh: zhTranslations,
};

export const getToolTranslation = (
  locale: NonPtLocale,
  toolId: ToolId,
): ToolTranslation =>
  locale === 'fr'
    ? { ...enTranslations[toolId], ...frTranslations[toolId] }
    : translations[locale][toolId];
