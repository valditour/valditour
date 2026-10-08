import Favorites from '../../features/favorites/favorites';import {dataset} from '../../repositories/content';
export const metadata={title:'Mis favoritos'};
export default function Page(){return <Favorites data={dataset}/>;}
