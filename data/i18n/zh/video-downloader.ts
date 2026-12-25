import type { VideoDownloaderLocaleContent } from '@/data/content/video-downloader';
import type { VideoDownloaderPlatformContent } from '@/data/content/video-downloader-platforms';
import type { VideoPlatformId } from '@/lib/video-downloader/types';

export const zhVideoDownloader: VideoDownloaderLocaleContent = {
  name: 'X (Twitter) 与 Pinterest 视频下载',
  shortDescription: '粘贴公开的 X 或 Pinterest 帖子链接，或视频文件直链，把视频保存到你的设备。',
  primaryKeyword: '在线视频下载',
  secondaryKeywords: ['推特视频下载', 'x 视频下载', 'pinterest 视频下载', '链接下载视频', '视频提取 mp3'],
  searchIntent: '想通过链接保存公开的 X 视频、Pinterest 图钉或视频文件的用户。',
  seoTitle: 'X (Twitter) 与 Pinterest 视频下载工具',
  seoDescription: '粘贴 X、Pinterest 或 MP4 链接，选择清晰度并保存视频，还能提取 MP3。免费，无需注册。',
  h1: 'X (Twitter) 与 Pinterest 视频下载',
  intro: '粘贴链接后会自动解析。选择清晰度，即可把视频保存到手机或电脑。',
  contentBlocks: [
    {
      title: '如何用链接保存视频',
      paragraphs: [
        '在 X 或 Pinterest 中点按“分享”，再点“复制链接”，回到这里点按“粘贴”。工具会显示预览和可选清晰度。',
        '对于 X，可以选择清晰度下载 MP4，也可以只提取 MP3 音频。如果帖子包含多个视频，可以勾选需要的几个。Pinterest 的图片或视频会在新标签页中打开，再从那里保存。',
      ],
      list: ['复制帖子链接。', '粘贴到这里，自动解析。', '选择清晰度。', '把文件保存到设备。'],
    },
    {
      title: '支持的链接和格式',
      paragraphs: [
        '支持公开的 X 帖子（x.com 和 twitter.com）、公开的 Pinterest 图钉（包括 pin.it 短链接），以及 MP4、WebM、MOV、M4V、MKV、AVI、OGV、3GP 文件的直链。',
        '不支持 YouTube、Instagram、TikTok、Facebook 和 Reddit。私密、已删除或需要登录的内容也无法访问。',
      ],
    },
    {
      title: '隐私与合理使用',
      paragraphs: [
        '链接会发送到我们的服务器以定位媒体，文件则由平台直接传到你的浏览器，我们不会存储。MP3 转换在你的设备上完成，单个文件上限为 1 GB。',
        '请只保存你有权使用的内容，分享时注明作者。',
      ],
    },
  ],
  faq: [
    { question: '支持哪些平台？', answer: '公开的 X (Twitter) 帖子、公开的 Pinterest 图钉，以及视频文件直链。' },
    { question: '免费吗？需要账号吗？', answer: '免费，不需要账号，也不用安装，手机和电脑都能用。' },
    { question: '视频保存在手机的哪里？', answer: '在浏览器的下载文件夹中。iPhone 请打开“文件”应用，再进入“下载”。' },
    { question: '为什么 Pinterest 会打开新标签页？', answer: 'Pinterest 的服务器不允许其他网页直接读取文件，所以会单独打开，方便你保存。' },
    { question: '可以下载私密账号的视频吗？', answer: '不可以，本工具不会绕过登录、私密账号或任何保护措施。' },
  ],
};

export const zhVideoDownloaderPlatforms: Record<VideoPlatformId, VideoDownloaderPlatformContent> = {
  twitter: {
    title: '下载 Twitter (X) 视频为 MP4',
    intro: '粘贴公开的 X 帖子链接，选择清晰度，把视频或 GIF 下载为 MP4。',
    seoTitle: 'Twitter (X) 视频下载：MP4 与 MP3',
    seoDescription: '通过链接下载 Twitter (X) 视频和 GIF，可选 MP4 清晰度或提取 MP3 音频。免费，无需注册。',
    keywords: ['推特视频下载', 'x 视频下载', 'twitter gif 保存', '推特视频提取音频'],
    placeholder: 'https://x.com/username/status/1234567890',
    hint: '支持 x.com 和 twitter.com 链接，包括以 /video/1 结尾的链接。',
    contentBlocks: [
      {
        title: '如何下载 X 视频',
        paragraphs: ['在 X 中打开帖子，点按“分享”，再点“复制链接”，然后粘贴到这里。帖子中的每个视频会按原顺序显示，并附上时长和可用的 MP4 版本。', '选择清晰度后即可下载。如果有多个视频，可以同时勾选，依次保存。'],
        list: ['清晰度通常为 270p 到 720p，有时可达 1080p。', 'GIF 会以无声 MP4 的形式提供。', 'MP3 按钮会在你的设备上转换音频。'],
      },
      {
        title: '该选哪种清晰度',
        paragraphs: ['全屏观看或剪辑时选最高清晰度。发消息或想节省流量时，360p 或 480p 就够了，文件也小得多。旁边会显示准确或估算的文件大小。'],
      },
      {
        title: '哪些内容无法下载',
        paragraphs: ['受保护的账号、已删除的帖子和需要登录才能查看的内容无法访问，正在进行的直播也不提供下载。请只下载你有权保存的视频。'],
      },
    ],
    faq: [
      { question: 'twitter.com 和 x.com 链接都支持吗？', answer: '都支持，从手机复制的链接也可以。' },
      { question: '可以只下载声音吗？', answer: '可以。解析后选择“提取音频 (MP3)”。首次使用需要加载转换器，会稍等片刻。' },
      { question: '为什么 GIF 没有声音？', answer: 'X 把 GIF 保存为没有音轨的短 MP4 视频。' },
      { question: '为什么提示帖子不可用？', answer: '帖子可能已删除、来自受保护的账号，或需要登录才能查看。' },
    ],
  },
  pinterest: {
    title: '下载 Pinterest 视频或图片',
    intro: '粘贴公开图钉链接或 pin.it 短链接，打开原始视频或图片并保存。',
    seoTitle: 'Pinterest 视频与图片下载',
    seoDescription: '粘贴公开的 Pinterest 图钉链接，打开并保存原始视频或图片。免费，无需注册。',
    keywords: ['pinterest 视频下载', 'pinterest 图片下载', '保存 pinterest 图钉', 'pin.it 链接'],
    placeholder: 'https://www.pinterest.com/pin/1234567890/',
    hint: '支持公开图钉和 pin.it 短链接。',
    contentBlocks: [
      {
        title: '如何保存图钉',
        paragraphs: ['在 Pinterest 中打开图钉，点按“分享”，再点“复制链接”，然后粘贴到这里。工具会显示预览和一个按钮，点按后在新标签页中打开文件。', '电脑上用右键保存；手机上长按图片，或使用视频播放器菜单。'],
      },
      { title: '为什么要打开新标签页', paragraphs: ['Pinterest 不允许其他网站直接读取文件。在新标签页中打开可以保留原始文件，也不会经过我们的服务器。'] },
      { title: '限制', paragraphs: ['有些公开图钉不会向未登录的访客提供文件，这时会提示未找到媒体。私密图板无法访问。请尊重创作者的权利。'] },
    ],
    faq: [
      { question: '支持 pin.it 链接吗？', answer: '支持，工具会找到对应的原始图钉。' },
      { question: '可以下载整个图板吗？', answer: '不可以，请一次粘贴一个图钉链接。' },
      { question: '是原始画质吗？', answer: '是 Pinterest 为该图钉公开提供的最佳版本。' },
      { question: '为什么找不到媒体？', answer: '图钉可能是私密的、已删除，或只有登录后才能查看。' },
    ],
  },
  direct: {
    title: '通过直链下载视频',
    intro: '粘贴 MP4、WebM、MOV 或 MKV 文件的地址，按原始格式保存。',
    seoTitle: '视频直链下载：MP4、WebM、MOV',
    seoDescription: '粘贴 MP4、WebM、MOV 或 MKV 文件地址，不重新压缩直接保存，还可提取 MP3。免费，无需注册。',
    keywords: ['mp4 链接下载', '视频直链下载', '网址下载视频', 'webm 下载'],
    placeholder: 'https://example.com/video.mp4',
    hint: '地址应以 .mp4、.webm、.mov、.mkv 等扩展名结尾。',
    contentBlocks: [
      { title: '如何识别直链', paragraphs: ['直链指向文件本身，以 .mp4 或 .webm 等视频扩展名结尾。带播放器的网页地址不是直链。', '粘贴地址，查看预览，然后下载。文件会保留原有画质和格式。'] },
      { title: '下载被阻止怎么办', paragraphs: ['有些网站禁止其他网页读取其文件。这时工具会提供在新标签页中打开视频的选项，你可以用浏览器菜单保存。'] },
      { title: '格式与限制', paragraphs: ['支持 MP4、WebM、MOV、M4V、MKV、AVI、OGV 和 3GP，最大 1 GB。不支持直播流、HLS 列表和受保护的内容。地址会发送到服务器以识别格式，文件本身不会经过服务器。'] },
    ],
    faq: [
      { question: '视频会被重新压缩吗？', answer: '不会，按原样保存。' },
      { question: '可以提取 MP3 吗？', answer: '可以，前提是文件有声音，并且网站允许读取。' },
      { question: '为什么我的链接无法识别？', answer: '它可能指向网页而不是文件，请寻找以 .mp4 或 .webm 结尾的地址。' },
      { question: '文件会经过你们的服务器吗？', answer: '不会，由你的浏览器直接从来源获取。' },
    ],
  },
};
