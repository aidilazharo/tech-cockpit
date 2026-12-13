import {useQuery} from '@tanstack/react-query'
import {api} from '../../lib/api'
import type {Context} from './tct-reporting.schemas'
import type {PublishedDashboard} from '../../../../NestJS_Backend/src/modules/tct/published-dashboard'
export function usePublishedReporting(context:Context,userId:string,enabled=true){
 return useQuery({queryKey:['tct','published',userId,context],enabled,queryFn:()=>api<PublishedDashboard>('/api/v1/dev/tct/commentary/published?'+new URLSearchParams(context))})
}
