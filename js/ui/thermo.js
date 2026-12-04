import {THERMO_METHODS,executeThermo} from '../engineering/modules/thermo/methods.js';
import {renderMethodForm} from './method-form.js';
export const renderThermo=(root,ctx)=>renderMethodForm(root,{ctx,methods:THERMO_METHODS,execute:executeThermo,prefix:'thermo',title:'Thermodynamicacalculator',group:'Thermo',button:'Bereken thermodynamica'});
