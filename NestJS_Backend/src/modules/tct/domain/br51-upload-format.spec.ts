import { describe, it, expect } from 'vitest';
import { acceptsReportingFile } from './br51-upload-format.js';

describe('BR-051 / COC-2585, COC-2588, COC-2589', () => {
  it('policy case 1', () => expect(acceptsReportingFile("report.CSV", ["csv","xlsx"], true)).toEqual(true));
  it('policy case 2', () => expect(acceptsReportingFile("report.xlsx", ["csv","xlsx"], true)).toEqual(true));
  it('policy case 3', () => expect(acceptsReportingFile("report.xls", ["xlsx"], true)).toEqual(false));
  it('policy case 4', () => expect(acceptsReportingFile("report.csv", ["csv"], false)).toEqual(false));
  it('policy case 5', () => expect(acceptsReportingFile("report.exe", ["exe"], true)).toEqual(false));
});
