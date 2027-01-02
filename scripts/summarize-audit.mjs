import fs from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function cell(value) {
  return String(value ?? '').replace(/[|\r\n]/g, ' ').trim() || 'Not listed';
}
function advisoryList(via) {
  if (!Array.isArray(via) || !via.length) return 'Not listed';
  return via.map(item => {
    if (typeof item === 'string') return cell(item);
    const title = cell(item?.title || item?.name || 'Security advisory');
    const url = typeof item?.url === 'string' && /^https:\/\/(?:github\.com\/advisories|www\.npmjs\.com\/advisories)\//.test(item.url)
      ? cell(item.url)
      : '';
    return url ? title + ' (' + url + ')' : title;
  }).join('; ');
}

export function formatAuditSummary(report) {
  if (!report || report.error || !report.vulnerabilities || typeof report.vulnerabilities !== 'object' || Array.isArray(report.vulnerabilities)) {
    throw new Error('Dependency audit did not return a valid vulnerability report.');
  }
  const items = Object.entries(report.vulnerabilities);
  const counts = report?.metadata?.vulnerabilities || {};
  const lines = [
    '## Dependency security report',
    '',
    `Affected packages: **${items.length}** (critical ${counts.critical || 0}, high ${counts.high || 0}, moderate ${counts.moderate || 0}, low ${counts.low || 0}).`,
    '',
  ];

  if (!items.length) return [...lines, 'No package advisories were reported.', ''].join('\n');

  lines.push('| Package | Severity | Direct | Affected versions | Fix available | Advisories |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  for (const [name, item] of items) {
    const fix = item.fixAvailable === true ? 'Yes' : item.fixAvailable ? JSON.stringify(item.fixAvailable) : 'No';
    lines.push(`| ${cell(name)} | ${cell(item.severity)} | ${item.isDirect ? 'Yes' : 'No'} | ${cell(item.range)} | ${cell(fix)} | ${advisoryList(item.via)} |`);
  }
  return `${lines.join('\n')}\n`;
}

export function hasBlockingFindings(report) {
  return Object.values(report.vulnerabilities).some(item => ['high', 'critical'].includes(item.severity));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const reportPath = process.argv[2];
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!reportPath || !summaryPath) throw new Error('Usage: provide the audit JSON file and GITHUB_STEP_SUMMARY.');
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  fs.appendFileSync(summaryPath, formatAuditSummary(report));
  for (const [name, item] of Object.entries(report.vulnerabilities || {})) {
    console.log(`${item.severity}: ${name}; direct=${item.isDirect}; range=${item.range}; fixAvailable=${JSON.stringify(item.fixAvailable)}`);
  }
  if (!Object.keys(report.vulnerabilities || {}).length) console.log('No package advisories reported.');
  if (process.argv.includes('--fail-on-high') && hasBlockingFindings(report)) {
    console.error('High or critical dependency findings must be reviewed.');
    process.exitCode = 1;
  }
}
