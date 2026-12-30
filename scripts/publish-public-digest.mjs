#!/usr/bin/env node
/**
 * ApiShift Weekly Public Digest Updater (Zero-Secret, Native Node 22)
 * Reads high/critical verified diffs from the public endpoint GET /v1/diffs
 * and updates the "Latest Verified API & Pricing Changes" section in README.md.
 * No API keys, admin tokens, or PATs are required.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const apiBaseUrl = (process.env.API_BASE_URL || 'https://apishift-api-mcp.soportegridtools.workers.dev')
  .trim()
  .replace(/\/+$/, '');
const webBaseUrl = (process.env.WEB_BASE_URL || 'https://apishift-web.pages.dev')
  .trim()
  .replace(/\/+$/, '');
const apifyActorUrl = (process.env.APIFY_ACTOR_URL || 'https://apify.com/soportegridtools/apishift-api-changes').trim();
const targetFile = path.resolve(process.cwd(), process.env.TARGET_FILE || 'README.md');
const lookbackDays = Math.max(1, Number.parseInt(process.env.LOOKBACK_DAYS || '7', 10) || 7);

const START_MARKER = '<!-- APISHIFT_DIGEST_START -->';
const END_MARKER = '<!-- APISHIFT_DIGEST_END -->';
const HIGH_SEVERITIES = new Set(['critical', 'high']);

function firstHeadline(summary) {
  const line =
    String(summary || '')
      .split(/\r?\n/)
      .find((l) => l.trim().length > 0)
      ?.trim() || 'API change detected';
  const cleaned = line.replaceAll('|', '\\|');
  return cleaned.length > 130 ? `${cleaned.slice(0, 127)}...` : cleaned;
}

function escapeCell(value) {
  return String(value || '').replaceAll('|', '\\|').trim();
}

async function fetchRecentHighDiffs() {
  const sinceIso = new Date(Date.now() - lookbackDays * 86_400_000).toISOString();
  const url = `${apiBaseUrl}/v1/diffs?since=${encodeURIComponent(sinceIso)}&limit=100`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    throw new Error(`GET ${url} failed with HTTP ${res.status}`);
  }
  const json = await res.json();
  const rows = Array.isArray(json?.data) ? json.data : [];
  return rows.filter((d) => HIGH_SEVERITIES.has(String(d?.severity || '').toLowerCase()));
}

function buildDigestBlock(diffs) {
  const updatedDate = new Date().toISOString().slice(0, 10);
  const lines = [
    START_MARKER,
    '## Latest Verified API & Pricing Changes',
    '',
    `> Automated weekly digest (last ${lookbackDays} days, severity \`critical\`/\`high\`) · Updated \`${updatedDate}\` · [RSS 2.0 Feed](${webBaseUrl}/feed.xml)`,
    '',
  ];

  if (diffs.length === 0) {
    lines.push(
      `_No \`critical\` or \`high\` severity breaking changes detected in the last ${lookbackDays} days. Commercial pricing updates and informational changelogs remain live in the [RSS feed](${webBaseUrl}/feed.xml)._`,
    );
  } else {
    lines.push('| Date | Vendor | Category | Severity | Change Summary | Source |');
    lines.push('| --- | --- | --- | --- | --- | --- |');
    for (const d of diffs.slice(0, 20)) {
      const date = String(d.detected_at || '').slice(0, 10) || updatedDate;
      const vendor = escapeCell(d.vendor_name || d.vendor_slug);
      const category = `\`${escapeCell(d.category)}\``;
      const sev = `**${escapeCell(String(d.severity || '').toUpperCase())}**${d.breaking_change ? ' (breaking)' : ''}`;
      const headline = firstHeadline(d.summary_3lines);
      const sourceLink = d.url ? `[Official](${d.url})` : '—';
      lines.push(`| \`${date}\` | ${vendor} | ${category} | ${sev} | ${headline} | ${sourceLink} |`);
    }
  }

  lines.push(
    '',
    `Get full before/after diffs, signed webhooks, Slack/Discord alerts, and Remote MCP access at **[ApiShift Pricing](${webBaseUrl}/pricing)**, or query on demand via the **[ApiShift Apify Actor (Pay-Per-Event)](${apifyActorUrl})**.`,
    END_MARKER,
  );

  return lines.join('\n');
}

function upsertDigestInReadme(currentContent, digestBlock) {
  const normalized = currentContent.replace(/\r\n/g, '\n');
  const startIdx = normalized.indexOf(START_MARKER);
  const endIdx = normalized.indexOf(END_MARKER);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = normalized.slice(0, startIdx).trimEnd();
    const after = normalized.slice(endIdx + END_MARKER.length).trimStart();
    return `${before}\n\n${digestBlock}\n\n${after}`.trimEnd() + '\n';
  }

  const anchor = '## Plans & Legal Policies';
  const anchorIdx = normalized.indexOf(anchor);
  if (anchorIdx !== -1) {
    const before = normalized.slice(0, anchorIdx).trimEnd();
    const after = normalized.slice(anchorIdx).trimStart();
    return `${before}\n\n---\n\n${digestBlock}\n\n---\n\n${after}`.trimEnd() + '\n';
  }

  return `${normalized.trimEnd()}\n\n---\n\n${digestBlock}\n`;
}

async function main() {
  const diffs = await fetchRecentHighDiffs();
  const digestBlock = buildDigestBlock(diffs);
  const currentContent = await readFile(targetFile, 'utf8');
  const nextContent = upsertDigestInReadme(currentContent, digestBlock);

  console.log(`DIGEST_DIFFS_MATCHED=${diffs.length} LOOKBACK_DAYS=${lookbackDays}`);

  if (nextContent === currentContent.replace(/\r\n/g, '\n')) {
    console.log('DIGEST_UPDATED=false REASON=no_changes');
    return;
  }

  await writeFile(targetFile, nextContent, 'utf8');
  console.log(`DIGEST_UPDATED=true FILE=${path.basename(targetFile)}`);
}

main().catch((err) => {
  console.error('DIGEST_FAILED:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
