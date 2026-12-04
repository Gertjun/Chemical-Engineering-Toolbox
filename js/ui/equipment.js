import {EQUIPMENT_METHODS,executeEquipment} from '../engineering/modules/equipment/methods.js';
import {renderMethodForm} from './method-form.js';
export const renderEquipment=(root,ctx,methodId)=>renderMethodForm(root,{ctx,methodId,methods:EQUIPMENT_METHODS,execute:executeEquipment,prefix:'equipment',title:'Apparatuurcalculator',group:'Apparatuur',button:'Bereken apparatuur'});
