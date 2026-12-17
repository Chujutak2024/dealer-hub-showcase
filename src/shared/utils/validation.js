export function validarDocumento(tipo, numero) {
  const clean = String(numero || '').trim();
  if (!clean) return 'El número de documento no puede estar vacío.';
  const t = String(tipo || 'DNI').toUpperCase();
  if (t === 'DNI' && !/^\d{8}$/.test(clean)) return 'Usa 8 dígitos. Puede empezar con 0.';
  if (t === 'CE' && !/^[A-Za-z0-9]{8,12}$/.test(clean)) return 'El CE admite entre 8 y 12 caracteres alfanuméricos.';
  if (t === 'RUC' && !/^(10|20)\d{9}$/.test(clean)) return 'El RUC debe tener 11 dígitos y empezar con 10 o 20.';
  if (t === 'PASS' && !/^[A-Za-z0-9]{3,20}$/.test(clean)) return 'El pasaporte debe contener entre 3 y 20 caracteres.';
  return null;
}

export function validarCorreo(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : 'Usa un correo válido, como nombre@dominio.com.';
}
