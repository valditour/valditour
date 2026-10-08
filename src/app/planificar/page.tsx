import Planner from '../../features/routes/planner';import {dataset,routes} from '../../repositories/content';
export const metadata={title:'Elige tu paseo'};
export default function Page(){return <Planner data={dataset} routes={routes()}/>;}
