import {FLOW_METHODS,executeFlow} from '../engineering/modules/flow/methods.js';
import {renderMethodForm} from './method-form.js';
export const renderFlow=(root,ctx,methodId)=>renderMethodForm(root,{ctx,methodId,methods:FLOW_METHODS,execute:executeFlow,prefix:'flow',title:'Stromingscalculator',group:'Stromings',button:'Bereken stroming'});
