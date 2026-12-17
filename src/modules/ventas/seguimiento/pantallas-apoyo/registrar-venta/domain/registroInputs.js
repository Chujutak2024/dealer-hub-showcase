import {validarCliente} from '../../../../domain/ventaForm.js';
import {normalizarTelefonoMovil} from '../../../../../../shared/utils/formatters.js';

export const REGISTRO_INPUT_LIMITS=Object.freeze({numeroOrden:12,telefonoPortar:9,clienteTelefono:9,clienteNumeroDocumento:8});
export const REGISTRO_TEXT_LIMITS=Object.freeze({clienteNombre:200,direccionEntrega:300,referenciaEntrega:300,observaciones:2000});

export function normalizarEntradaRegistro(field,value){
  if(field==='clienteNombre')return String(value??'').toUpperCase();
  if(!REGISTRO_INPUT_LIMITS[field])return value;
  if(field==='telefonoPortar'||field==='clienteTelefono')return normalizarTelefonoMovil(value);
  return String(value??'').replace(/\D/g,'').slice(0,REGISTRO_INPUT_LIMITS[field]);
}

export function validarEntradaRegistro(field,value){
  if(field==='clienteCorreo')return validarCliente({clienteCorreo:String(value??'').trim()}).clienteCorreo??null;
  const text=String(value??'');
  if(field==='clienteTelefono'&&!text.trim())return null; // opcional: solo se valida si se escribe
  if(field==='numeroOrden'&&!/^\d{1,12}$/.test(text))return 'Ingresa hasta 12 números, sin letras ni símbolos.';
  if((field==='telefonoPortar'||field==='clienteTelefono')&&!/^9\d{8}$/.test(text))return 'Usa 9 números y empieza con 9.';
  if(field==='clienteNumeroDocumento'&&!/^\d{8}$/.test(text))return 'Usa 8 números. Puede empezar con 0.';
  return null;
}

/** Normalize clipboard text before the native maxLength can truncate +51 or spaces. */
export function pegarEntradaRegistro(field,current,pasted,start=0,end=String(current??'').length){
  const text=String(current??''),fragment=normalizarEntradaRegistro(field,pasted);
  if(!fragment)return {value:text,cursor:start};
  const value=normalizarEntradaRegistro(field,text.slice(0,start)+fragment+text.slice(end));
  return {value,cursor:Math.min(start+fragment.length,value.length)};
}
