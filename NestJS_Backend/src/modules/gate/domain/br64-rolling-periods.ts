/** BR-064 / COC-2714, COC-2716. Compute five rolling twelve-month periods from the month after project end.
 * Pure policy; trusted server facts only. Not a live integration or authorization layer.
 */
export function rollingPeriods(year: number, month: number){if(!Number.isInteger(year)||year<1||year>9994||!Number.isInteger(month)||month<1||month>12)return [];return Array.from({length:5},(_,i)=>{const start=year*12+month+i*12;const end=start+11;return {startYear:Math.floor(start/12),startMonth:start%12+1,endYear:Math.floor(end/12),endMonth:end%12+1};});}
