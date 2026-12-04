import {HEAT_METHODS,executeHeat} from '../engineering/modules/heat/methods.js';
import {renderMethodForm} from './method-form.js';
export const renderHeat=(root,ctx,methodId)=>renderMethodForm(root,{ctx,methodId,methods:HEAT_METHODS,execute:executeHeat,prefix:'heat',title:'Warmtecalculator',group:'Warmte',button:'Bereken warmteoverdracht'});
