// 内容读写接口（公开，无鉴权 —— 用户明确选择「谁都能改」）
// GET  ：返回全站文案与作品
// POST ：直接保存到 Netlify Blobs，站点刷新即刻生效
import { getStore } from '@netlify/blobs';

async function readRepoFile(name) {
  try {
    const res = await fetch(`${process.env.URL}/content/${name}.json`);
    return res.ok ? await res.json() : null;
  } catch (e) {
    return null;
  }
}

export default async (req) => {
  const store = getStore('portfolio');

  if (req.method === 'GET') {
    const site = (await store.get('site', { type: 'json' })) || (await readRepoFile('site'));
    const works = (await store.get('works', { type: 'json' })) || (await readRepoFile('works'));
    return Response.json({ site, works });
  }

  if (req.method === 'POST') {
    const body = await req.json();
    if (body.site) await store.setJSON('site', body.site);
    if (body.works) await store.setJSON('works', body.works);
    return Response.json({ ok: true });
  }

  return new Response('Method Not Allowed', { status: 405 });
};
