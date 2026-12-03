import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const config = readFileSync(join(__dirname, '../../vitest.config.js'), 'utf8');

describe('vitest.config.js', () => {
  it('skips test files of agent worktrees under .claude/worktrees', () => {
    expect(config).toMatch(/exclude:\s*\[[^\]]*'\.claude\/worktrees\/\*\*'/);
  });

  it('keeps the default excludes such as node_modules', () => {
    expect(config).toMatch(/exclude:\s*\[\s*\.\.\.configDefaults\.exclude/);
  });
});
