// Downloads the member numbers published by scripts/member-stats.gs (a Google Apps Script web
// app) into src/data/member-stats.json, used by the key numbers on the home page.
// The address comes from the MEMBER_STATS_URL environment variable (a repository variable on
// GitHub). Without it, or if anything goes wrong, the build goes on with the numbers already in
// the repository: this script never makes the build fail.
import fs from 'node:fs';

const url = process.env.MEMBER_STATS_URL;
const out = 'src/data/member-stats.json';
if (!url) {
  console.log('member stats: MEMBER_STATS_URL not set, using the numbers in the repository');
  process.exit(0);
}
try {
  const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const members = Number(data.members);
  const countries = Number(data.countries);
  const sane = (n, max) => Number.isInteger(n) && n > 0 && n < max;
  if (!sane(members, 100000) || !sane(countries, 250)) throw new Error(`unexpected values ${JSON.stringify(data)}`);
  const stats = { members, countries, updated: String(data.updated || new Date().toISOString().slice(0, 10)) };
  fs.writeFileSync(out, JSON.stringify(stats, null, 2) + '\n');
  console.log(`member stats: ${members} members, ${countries} countries (${stats.updated})`);
} catch (e) {
  console.log(`member stats: could not update (${e.message}), using the numbers in the repository`);
}
