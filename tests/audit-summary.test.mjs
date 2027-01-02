import assert from 'node:assert/strict';
import { formatAuditSummary, hasBlockingFindings } from '../scripts/summarize-audit.mjs';

const report = {
  metadata: { vulnerabilities: { critical: 1, high: 1, moderate: 2, low: 0 } },
  vulnerabilities: {
    wrangler: { severity: 'high', isDirect: true, range: '4.0.0 - 4.172.0', fixAvailable: { name: 'wrangler', version: '4.173.1' }, via: [{ title: 'Example advisory', url: 'https://github.com/advisories/GHSA-aaaa-bbbb-cccc' }] },
    'unsafe|name': { severity: 'critical', isDirect: false, range: '1.0.0\n- 2.0.0', fixAvailable: false, via: [{ title: 'Untrusted link', url: 'javascript:alert(1)' }] },
  },
};
const summary = formatAuditSummary(report);
assert(summary.includes('Example advisory (https://github.com/advisories/GHSA-aaaa-bbbb-cccc)'));
assert(!summary.includes('javascript:'));
assert.match(summary, /Affected packages: \*\*2\*\* \(critical 1, high 1, moderate 2, low 0\)/);
assert.match(summary, /\| wrangler \| high \| Yes \| 4\.0\.0 - 4\.172\.0 \| \{"name":"wrangler","version":"4\.173\.1"\} \|/);
assert.match(summary, /\| unsafe name \| critical \| No \| 1\.0\.0 - 2\.0\.0 \| No \| Untrusted link \|/);
assert.match(formatAuditSummary({ vulnerabilities: {} }), /No package advisories were reported\./);
assert.throws(() => formatAuditSummary({ error: { code: 'ENETWORK' } }), /valid vulnerability report/);
assert.throws(() => formatAuditSummary({}), /valid vulnerability report/);
assert.throws(() => formatAuditSummary({ vulnerabilities: [] }), /valid vulnerability report/);
assert.equal(hasBlockingFindings(report), true);
assert.equal(hasBlockingFindings({ vulnerabilities: { example: { severity: 'moderate' } } }), false);
assert.equal(hasBlockingFindings({ vulnerabilities: { example: { severity: 'high' } } }), true);
console.log('PASS: audit summary counts, fix details, clean reports and safe table cells.');
