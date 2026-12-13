import { runApplicationSqliteProbe } from '../sqlite-application-probe.js';

const result = await runApplicationSqliteProbe();
console.log(JSON.stringify(result, null, 2));
