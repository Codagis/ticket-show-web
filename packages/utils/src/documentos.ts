export function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

function digitoVerificador(digitos: string, pesos: readonly number[]): number {
  const soma = pesos.reduce((total, peso, indice) => total + Number(digitos[indice]) * peso, 0);
  const resto = soma % 11;
  if (resto < 2) {
    return 0;
  }
  return 11 - resto;
}

function repetido(digitos: string): boolean {
  return /^(\d)\1+$/.test(digitos);
}

const PESOS_CPF_1 = [10, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CPF_2 = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CNPJ_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CNPJ_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

export function validarCpf(valor: string): boolean {
  const digitos = somenteDigitos(valor);
  if (digitos.length !== 11 || repetido(digitos)) {
    return false;
  }
  return (
    digitoVerificador(digitos, PESOS_CPF_1) === Number(digitos[9]) &&
    digitoVerificador(digitos, PESOS_CPF_2) === Number(digitos[10])
  );
}

export function validarCnpj(valor: string): boolean {
  const digitos = somenteDigitos(valor);
  if (digitos.length !== 14 || repetido(digitos)) {
    return false;
  }
  return (
    digitoVerificador(digitos, PESOS_CNPJ_1) === Number(digitos[12]) &&
    digitoVerificador(digitos, PESOS_CNPJ_2) === Number(digitos[13])
  );
}

export function formatarCpf(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 11)
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}

export function formatarCnpj(valor: string): string {
  return somenteDigitos(valor)
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export function ocultarCpf(valor: string): string {
  const digitos = somenteDigitos(valor);
  if (digitos.length !== 11) {
    return '***.***.***-**';
  }
  return `***.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-**`;
}

export function validarTelefone(valor: string): boolean {
  const digitos = somenteDigitos(valor);
  if (!/^[1-9]{2}/.test(digitos)) {
    return false;
  }
  if (digitos.length === 11) {
    return digitos[2] === '9';
  }
  return digitos.length === 10 && /[2-5]/.test(digitos.charAt(2));
}

export function formatarTelefone(valor: string): string {
  const digitos = somenteDigitos(valor).slice(0, 11);
  if (digitos.length <= 2) {
    return digitos;
  }
  if (digitos.length <= 6) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  }
  const corte = digitos.length - 4;
  return `(${digitos.slice(0, 2)}) ${digitos.slice(2, corte)}-${digitos.slice(corte)}`;
}
