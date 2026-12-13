import { DOMAINS, isDomain, type Domain } from '../../../../NestJS_Backend/src/modules/tct/domain-reporting'
import { moveDomainCard } from '../../../../NestJS_Backend/src/modules/tct/domain/br82-card-order'
const baseline=()=>moveDomainCard(DOMAINS,'',0,true).filter(isDomain)
const key=(account:string)=>'tct:card-order:v1:'+account
export function loadCardOrder(account:string):Domain[] {
  try {
    const saved:unknown=JSON.parse(localStorage.getItem(key(account))??'null')
    if(Array.isArray(saved)&&saved.length===DOMAINS.length&&saved.every(isDomain)&&new Set(saved).size===DOMAINS.length)return saved
  }catch{/* Storage is optional. */}
  return baseline()
}
export function changeCardOrder(order:Domain[],domain:Domain|'',direction:number,reset=false):Domain[] {
  return moveDomainCard(order,domain,direction,reset).filter(isDomain)
}
export function saveCardOrder(account:string,order:Domain[]):boolean {
  try {localStorage.setItem(key(account),JSON.stringify(order));return true}catch{return false}
}
