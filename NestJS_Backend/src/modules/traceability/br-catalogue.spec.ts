import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BR_CATALOGUE } from './br-catalogue.js';

describe('BR/JIRA inventory', () => {
  it('matches all 35 source trackers and their verification counts', () => {
    expect(BR_CATALOGUE.map(entry => entry.brId)).toEqual(Array.from({ length: 35 }, (_, index) => 'BR-' + String(index + 50).padStart(3, '0')));
    for (const entry of BR_CATALOGUE) {
      const content = readFileSync(resolve('..', 'JIRA', entry.brId + '-IMPLEMENTATION.md'), 'utf8');
      const tasks = [...content.matchAll(/^\s*- \[([ xX])\] \*\*\[(COC-\d+)\]/gm)];
      expect(entry.taskIds).toEqual(tasks.map(task => task[2]));
      expect(entry.verifiedComplete).toBe(tasks.filter(task => task[1].toLowerCase() === 'x').length);
      expect(entry.domainJiraIds.every(id => entry.taskIds.includes(id))).toBe(true);
      const policy = readFileSync(resolve('..', entry.sourcePath), 'utf8');
      for (const id of entry.domainJiraIds) expect(policy).toContain(id);
      expect(entry.uiIntegrated).toBe(false);
      expect(entry.apiIntegrated).toBe(false);
    }
  });
});
