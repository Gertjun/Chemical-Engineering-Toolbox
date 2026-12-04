import {BALANCE_METHODS,executeBalance} from '../engineering/modules/balances/methods.js';
import {renderMethodForm} from './method-form.js';
export const renderBalances=(root,ctx,methodId)=>renderMethodForm(root,{ctx,methodId,methods:BALANCE_METHODS,execute:executeBalance,prefix:'balance',title:'Balanscalculator',group:'Balans',button:'Bereken balans'});
