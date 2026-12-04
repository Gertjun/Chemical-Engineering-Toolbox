import {EQUIPMENT_METHODS,executeEquipment} from '../engineering/modules/equipment/methods.js';
import {renderMethodForm} from './method-form.js';
export const renderEquipment=root=>renderMethodForm(root,{methods:EQUIPMENT_METHODS,execute:executeEquipment,prefix:'equipment',title:'Apparatuurcalculator',group:'Apparatuur',button:'Bereken apparatuur'});
