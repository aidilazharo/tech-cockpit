import { describe, it, expect } from 'vitest';
import { searchCostCentres } from './br62-cost-centre-search.js';

describe('BR-062 / COC-2692, COC-2695, COC-2696', () => {
  it('policy case 1', () => expect(searchCostCentres([{"company":"MY03","code":"A","name":"Tech","active":true},{"company":"MY06","code":"B","name":"Tech","active":true},{"company":"MY03","code":"C","name":"Tech","active":false}], "tech")).toEqual([{"company":"MY03","code":"A","name":"Tech","active":true},{"company":"MY06","code":"B","name":"Tech","active":true}]));
  it('policy case 2', () => expect(searchCostCentres([{"company":"MY99","code":"A","name":"Tech","active":true}], "A")).toEqual([]));
  it('policy case 3', () => expect(searchCostCentres([{"company":"MY03","code":"A","name":"Tech","active":true}], "z")).toEqual([]));
});
