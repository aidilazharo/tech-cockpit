import { describe, it, expect } from 'vitest';
import { recentProjects } from './br58-recent-projects.js';

describe('BR-058 / COC-2655, COC-2657, COC-2658', () => {
  it('policy case 1', () => expect(recentProjects(["p1","p2","p1","p3","p4","p5"], ["p2","p3","p4","p5"])).toEqual(["p2","p3","p4"]));
  it('policy case 2', () => expect(recentProjects(["p1"], [])).toEqual([]));
  it('policy case 3', () => expect(recentProjects(["p1","p1"], ["p1"])).toEqual(["p1"]));
});
