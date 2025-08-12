// lib/liveSite.ts
export async function getLiveSite() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API}/site`, {
    next: { tags: ['live-site'] }, // 👈 the important bit
  });
  if (!res.ok) throw new Error('Failed to load live site');
  return res.json();
}
