import {describe,it,expect} from 'vitest';
import {blank,transition,validateCategory} from './reporting-workflow.js';
describe('BR-076 provisional category template',()=>{
 const context={year:'2026',month:'12',function:'All'},now='2026-12-13T00:00:00.000Z';
 it('rejects all rows if any row fails',()=>{const current=blank(context);expect(()=>transition(current,{action:'upload',revision:0,category:'Investment',csv:'label,value\na,1\nb,x'},'actor',now)).toThrow();expect(current.rows).toEqual([])});
 it('validates quoted labels and retains prior revision',()=>{expect(validateCategory('label,value\n"a,b",2','Investment','actor',now)[0].label).toBe('a,b');const current=blank(context);const next=transition(current,{action:'manual',revision:0,category:'Investment',label:'a',value:4},'actor',now);expect(next.rows[0].value).toBe(4);expect(current.rows).toEqual([]);expect(()=>transition(next,{action:'manual',revision:1,category:'Investment',label:'a',value:5},'actor',now)).toThrow()});
});
