// Nested drawers/dialogs can unmount together (Back, save, navigation).
const locks=new WeakMap();
export function lockDialogScroll(body){
  let lock=locks.get(body);
  if(!lock){lock={count:0,overflow:body.style.overflow};locks.set(body,lock);}
  lock.count++;body.style.overflow='hidden';
  let released=false;
  return ()=>{
    if(released)return;
    released=true;lock.count--;
    if(!lock.count){body.style.overflow=lock.overflow;locks.delete(body);}
  };
}
