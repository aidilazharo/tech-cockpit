import {describe,it,expect} from 'vitest';
import {dashboardRole,dashboardAllowed,workflowActionAllowed} from './dashboard-access.js';
describe('BR-075 dashboard role matrix',()=>{
 const identity={username:'tct-dev-editor-user',isExternal:false,isSystemAdmin:false,authMethod:'session',roles:['tct-dev-dashboard-editor']};
 it('permits editor writes only within reporting capabilities',()=>{const role=dashboardRole(identity);expect(role).toBe('editor');expect(dashboardAllowed(role,'edit-narrative')).toBe(true);expect(workflowActionAllowed(role,'manual')).toBe(true);expect(workflowActionAllowed(role,'threshold')).toBe(false);expect(workflowActionAllowed(role,'publish-summary')).toBe(false)});
 it('ExCo is read only and takes precedence',()=>{const role=dashboardRole({...identity,roles:[...identity.roles,'tct-dev-exco']});expect(dashboardAllowed(role,'read-published')).toBe(true);expect(dashboardAllowed(role,'read-draft')).toBe(false);expect(workflowActionAllowed(role,'upload')).toBe(false);expect(dashboardRole({...identity,isExternal:true})).toBe('none')});
});
