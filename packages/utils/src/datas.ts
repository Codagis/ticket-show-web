import { ptBR } from 'date-fns/locale';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

export const FUSO_PADRAO = 'America/Sao_Paulo';

const PADROES = {
  data: 'dd/MM/yyyy',
  hora: 'HH:mm',
  diaMes: 'dd/MM',
  dataHora: "dd/MM/yyyy 'às' HH:mm",
  curto: "dd/MM · HH'h'mm",
  porExtenso: "EEEE, d 'de' MMMM 'de' yyyy · HH:mm",
} as const;

export type FormatoData = keyof typeof PADROES;

const DIAS_CURTOS = 'DomSegTerQuaQuiSexSáb';

const CAMPO_DATA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function instanteValido(instante: string | Date): Date {
  const data = new Date(instante);
  if (Number.isNaN(data.getTime())) {
    throw new RangeError('Data inválida.');
  }
  return data;
}

function primeiraMaiuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function formatarData(instante: string | Date, formato: FormatoData = 'dataHora', fuso = FUSO_PADRAO): string {
  const data = instanteValido(instante);
  const texto = formatInTimeZone(data, fuso, PADROES[formato], { locale: ptBR });
  if (formato === 'curto') {
    const dia = (Number(formatInTimeZone(data, fuso, 'i')) % 7) * 3;
    return `${DIAS_CURTOS.slice(dia, dia + 3)}, ${texto}`;
  }
  return primeiraMaiuscula(texto);
}

export function paraCampoDataHora(instante: string | Date, fuso = FUSO_PADRAO): string {
  return formatInTimeZone(instanteValido(instante), fuso, "yyyy-MM-dd'T'HH:mm");
}

export function deCampoDataHora(valor: string, fuso = FUSO_PADRAO): string {
  if (!CAMPO_DATA_HORA.test(valor)) {
    throw new RangeError('Data inválida.');
  }
  const instante = fromZonedTime(valor, fuso);
  if (Number.isNaN(instante.getTime()) || paraCampoDataHora(instante, fuso) !== valor) {
    throw new RangeError('Data inválida.');
  }
  return instante.toISOString();
}
