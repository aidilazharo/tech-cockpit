import { describe,it,expect,beforeEach } from 'vitest'
import { loadCardOrder,changeCardOrder,saveCardOrder } from './domain-card-order'
describe('BR-082 personal domain ordering',()=>{
  beforeEach(()=>localStorage.clear())
  it('moves a card, retains other accounts, and resets to baseline',()=>{
    const initial=loadCardOrder('a')
    const moved=changeCardOrder(initial,initial[0],1)
    expect(moved[1]).toBe(initial[0])
    expect(saveCardOrder('a',moved)).toBe(true)
    expect(loadCardOrder('a')).toEqual(moved)
    expect(loadCardOrder('b')).toEqual(initial)
    expect(changeCardOrder(moved,'',0,true)).toEqual(initial)
  })
  it('rejects invalid stored preferences',()=>{
    localStorage.setItem('tct:card-order:v1:a','["Innovation","Innovation"]')
    expect(loadCardOrder('a')).toEqual(loadCardOrder('b'))
  })
})
