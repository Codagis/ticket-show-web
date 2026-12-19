const TAMANHO_MINIMO_DO_SEGREDO = 32;
const TAMANHO_DO_IV = 12;

function paraBase64Url(bytes: Uint8Array): string {
  let binario = '';
  for (const byte of bytes) {
    binario += String.fromCharCode(byte);
  }
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function deBase64Url(texto: string): Uint8Array<ArrayBuffer> {
  const base64 = texto.replace(/-/g, '+').replace(/_/g, '/');
  const binario = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  return Uint8Array.from(binario, (letra) => letra.charCodeAt(0));
}

export function aleatorioBase64Url(tamanho: number): string {
  return paraBase64Url(crypto.getRandomValues(new Uint8Array(tamanho)));
}

export async function desafioPkce(verificador: string): Promise<string> {
  const resumo = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificador));
  return paraBase64Url(new Uint8Array(resumo));
}

export interface Cofre {
  selar(nome: string, valor: unknown): Promise<string>;
  abrir<T>(nome: string, selado: string): Promise<T | null>;
}

export function criarCofre(segredo: string): Cofre {
  let chave: Promise<CryptoKey> | null = null;

  function obterChave(): Promise<CryptoKey> {
    if (segredo.length < TAMANHO_MINIMO_DO_SEGREDO) {
      throw new Error(`Defina AUTH_SEGREDO com ${String(TAMANHO_MINIMO_DO_SEGREDO)} caracteres ou mais.`);
    }
    chave ??= crypto.subtle
      .digest('SHA-256', new TextEncoder().encode(segredo))
      .then((bruta) => crypto.subtle.importKey('raw', bruta, 'AES-GCM', false, ['encrypt', 'decrypt']));
    return chave;
  }

  return {
    async selar(nome, valor) {
      const iv = crypto.getRandomValues(new Uint8Array(TAMANHO_DO_IV));
      const cifrado = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(nome) },
        await obterChave(),
        new TextEncoder().encode(JSON.stringify(valor)),
      );
      const junto = new Uint8Array(TAMANHO_DO_IV + cifrado.byteLength);
      junto.set(iv);
      junto.set(new Uint8Array(cifrado), TAMANHO_DO_IV);
      return paraBase64Url(junto);
    },
    async abrir<T>(nome: string, selado: string): Promise<T | null> {
      try {
        const bytes = deBase64Url(selado);
        const aberto = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: bytes.slice(0, TAMANHO_DO_IV), additionalData: new TextEncoder().encode(nome) },
          await obterChave(),
          bytes.slice(TAMANHO_DO_IV),
        );
        return JSON.parse(new TextDecoder().decode(aberto)) as T;
      } catch {
        return null;
      }
    },
  };
}
