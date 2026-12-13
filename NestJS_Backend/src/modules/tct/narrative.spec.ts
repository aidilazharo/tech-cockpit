import { describe,it,expect } from 'vitest';
import { decodeNarrative,encodeNarrative,validNarrative } from './narrative.js';
describe('BR-080 restricted narratives',()=>{
 it('round-trips plain and structured text',()=>{
  const value=decodeNarrative('Hello')!;
  expect(encodeNarrative(value)).toBe('Hello');
  expect(decodeNarrative(encodeNarrative({...value,bold:true,bullets:true}))).toEqual({...value,bold:true,bullets:true});
 });
 it('rejects malformed or extra formatting',()=>{
  expect(validNarrative('tct-narrative:v1:{')).toBe(false);
  expect(validNarrative('tct-narrative:v1:'+JSON.stringify({...decodeNarrative('x'),html:true}))).toBe(false);
  expect(validNarrative('x'.repeat(10001))).toBe(false);
 });
});
