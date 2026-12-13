import { z } from 'zod';
import { GateMasterSchema } from '../../../../NestJS_Backend/src/modules/gate/gate-project.schemas';
import { Centres } from './gate-reference';
export const MASTER_KEY='master:configuration';
export const MasterData=z.strictObject({master:GateMasterSchema,centres:Centres});
export type MasterData=z.infer<typeof MasterData>;
export const MasterWrite=MasterData.extend({revision:z.number().int().nonnegative()});
export type MasterWrite=z.infer<typeof MasterWrite>;
export function inactiveRoutes(data:MasterData,active:readonly string[]){return data.master.routes.filter(r=>!active.includes(r.staffId));}
