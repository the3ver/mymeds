import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// The repo is public: signing material belongs in GitHub secrets only.
const git = (...args) => {
  try {
    return execFileSync('git', args, { encoding: 'utf8' }).trim();
  } catch (e) {
    if (e.status === 1) return ''; // git grep: no match
    throw e;
  }
};

const workflow = readFileSync('.github/workflows/build-twa.yml', 'utf8');

describe('Android signing secrets', () => {
  it('no tracked text file embeds a long base64 blob (keystore)', () => {
    expect(git('grep', '-I', '-l', '-E', '[A-Za-z0-9+/=]{500,}')).toBe('');
  });

  it('no tracked file contains the compromised keystore password', () => {
    const oldPassword = ['mymeds', 'playstore', 'key'].join('-');
    expect(git('grep', '-I', '-l', '-F', oldPassword)).toBe('');
  });

  it('workflow secrets have no hardcoded fallback values', () => {
    expect(workflow).not.toMatch(/secrets\.[A-Z_]+\s*\|\|/);
  });

  it('keystore restore fails when the secret is missing', () => {
    const step = workflow.split('- name: Restore Keystore')[1].split('- name:')[0];
    expect(step).toContain('secrets.ANDROID_KEYSTORE_BASE64');
    expect(step).toMatch(/exit 1/);
    expect(step).not.toMatch(/existing repository keystore/);
  });
});
