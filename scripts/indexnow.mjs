// Tells Bing, Yandex and other IndexNow engines which addresses changed. Run after a deploy:
//   npm run indexnow            every address in the sitemap
//   npm run indexnow -- /en/    only addresses containing the given text
// The key is public by design: engines read it from https://tools.lucasqc.com/<key>.txt
const host = 'tools.lucasqc.com';
const key = 'ed1e7b5dcc8236a5093efd7d75b12717';
const filter = process.argv[2] ?? '';

const keyResponse = await fetch(`https://${host}/${key}.txt`);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) {
  console.error('The key file is not online yet. Deploy first, then run this again.');
  process.exit(1);
}

const sitemap = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url).filter((url) => url.includes(filter));
console.log(`Sending ${urlList.length} addresses...`);

for (let index = 0; index < urlList.length; index += 10_000) {
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urlList.slice(index, index + 10_000) }),
  });
  console.log(`IndexNow answered ${response.status}`);
}
