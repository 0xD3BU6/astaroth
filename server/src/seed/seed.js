import dotenv from 'dotenv';
import { prisma, disconnectDB } from '../config/db.js';
import { normalisePost } from '../utils/post.js';
import { posts } from './posts.js';

dotenv.config();

async function run() {
  await prisma.message.deleteMany({});
  await prisma.post.deleteMany({});
  console.log('[seed] cleared existing rows');

  const created = [];
  for (const doc of posts) {
    const data = normalisePost(doc);
    created.push(await prisma.post.create({ data }));
  }

  console.log(`[seed] inserted ${created.length} posts`);
  for (const p of created) {
    console.log(
      `  · ${p.slug.padEnd(20)} ${String(p.readTime).padStart(2)}m  ${String(p.wordCount).padStart(4)} words  [${p.tags.join(', ')}]`
    );
  }

  await disconnectDB();
  console.log('[seed] done');
}

run().catch(async (err) => {
  console.error('[seed] failed:', err);
  await disconnectDB();
  process.exit(1);
});
