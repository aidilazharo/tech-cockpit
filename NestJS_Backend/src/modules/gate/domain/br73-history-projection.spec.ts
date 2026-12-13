import { describe, it, expect } from 'vitest';
import { projectHistory } from './br73-history-projection.js';

describe('BR-073 / COC-2796, COC-2798, COC-2799, COC-2800', () => {
  it('policy case 1', () => expect(projectHistory([{"projectId":"p1","version":"1.0","type":"returned","diagnostic":false},{"projectId":"p1","version":"1.1","type":"delivery","diagnostic":true},{"projectId":"p2","version":"1.0","type":"approved","diagnostic":false}], "p1", true, false)).toEqual([{"projectId":"p1","version":"1.0","type":"returned","diagnostic":false}]));
  it('policy case 2', () => expect(projectHistory([{"projectId":"p1","version":"1.1","type":"delivery","diagnostic":true}], "p1", true, true)).toEqual([{"projectId":"p1","version":"1.1","type":"delivery","diagnostic":true}]));
  it('policy case 3', () => expect(projectHistory([{"projectId":"p1","version":"1.0","type":"returned","diagnostic":false}], "p1", false, true)).toEqual([]));
});
