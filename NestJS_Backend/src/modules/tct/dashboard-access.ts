import type {Principal} from '../access/principal.js';
import {syntheticReportingIdentityAllowed} from './domain/synthetic-reporting-access.js';
export type DashboardRole='admin'|'editor'|'exco'|'none';
export type DashboardAction='read-published'|'read-draft'|'edit-narrative'|'upload'|'manual-entry'|'govern';
type Identity={username:string;isExternal:boolean;isSystemAdmin:boolean;authMethod:string;roles:readonly string[]};
export function principalDashboardIdentity(principal:Principal):Identity{return {username:principal.user.username,isExternal:principal.user.isExternal,isSystemAdmin:principal.isSystemAdmin,authMethod:principal.auth.method,roles:principal.grants.filter(g=>g.scope.scopeType==='global'&&g.scope.scopeId===null).map(g=>g.roleCode)}}
export function dashboardRole(identity:Identity):DashboardRole{
 if(syntheticReportingIdentityAllowed(identity))return 'admin';
 if(identity.isExternal||identity.isSystemAdmin||identity.authMethod!=='session'||!/^tct-dev-[a-z0-9-]+$/.test(identity.username))return 'none';
 if(identity.roles.includes('tct-dev-exco'))return 'exco';
 return identity.roles.includes('tct-dev-dashboard-editor')?'editor':'none';
}
export function dashboardAllowed(role:DashboardRole,action:DashboardAction):boolean{
 if(role==='admin')return ['read-published','read-draft','edit-narrative','upload','manual-entry','govern'].includes(action);
 if(role==='editor')return ['read-published','read-draft','edit-narrative','upload','manual-entry'].includes(action);
 return role==='exco'&&action==='read-published';
}
export function workflowActionAllowed(role:DashboardRole,action:unknown):boolean{
 if(action==='upload')return dashboardAllowed(role,'upload');
 if(action==='manual')return dashboardAllowed(role,'manual-entry');
 return typeof action==='string'&&['threshold','pmo','pmo-local','summary-enable','generate','review-summary','publish-summary'].includes(action)&&dashboardAllowed(role,'govern');
}
