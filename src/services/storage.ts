/**
 * VELOX — Helper de persistência em localStorage.
 *
 * Lê e grava JSON com "seed" automático: quando a chave ainda não existe (ou
 * está corrompida), o valor inicial é gerado a partir dos dados de mockData,
 * gravado no storage e devolvido.
 *
 * Se o localStorage estiver indisponível (modo privado restrito, SSR etc.), os
 * dados passam a viver apenas em memória, mantendo a aplicação funcional.
 */

export const STORAGE_PREFIX = 'velox:';

/**
 * Versão do formato dos dados persistidos. Ao alterar o mockData ou o formato
 * das entidades, incremente este valor para descartar dados antigos do navegador.
 */
const STORAGE_VERSION = '1';
const STORAGE_VERSION_KEY = `${STORAGE_PREFIX}storageVersion`;

/**
 * Chaves do localStorage da aplicação.
 *
 * `session` é a sessão do CLIENTE. A sessão do administrador usa uma chave própria
 * (`${STORAGE_PREFIX}admin-session`, definida no authService), de modo que as duas
 * são independentes. Como todas começam com STORAGE_PREFIX, `clearAppStorage()`
 * limpa as duas.
 */
export const STORAGE_KEYS = {
  products: `${STORAGE_PREFIX}products`,
  categories: `${STORAGE_PREFIX}categories`,
  banners: `${STORAGE_PREFIX}banners`,
  coupons: `${STORAGE_PREFIX}coupons`,
  reviews: `${STORAGE_PREFIX}reviews`,
  orders: `${STORAGE_PREFIX}orders`,
  users: `${STORAGE_PREFIX}users`,
  addresses: `${STORAGE_PREFIX}addresses`,
  credentials: `${STORAGE_PREFIX}credentials`,
  session: `${STORAGE_PREFIX}session`,
  cart: `${STORAGE_PREFIX}cart`,
  cartCoupon: `${STORAGE_PREFIX}cartCoupon`,
} as const;

/* --------------------------------------------------------------------------
   Acesso de baixo nível (localStorage com fallback em memória)
   -------------------------------------------------------------------------- */

const memoryStorage = new Map<string, string>();

function detectLocalStorage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }

    const probeKey = `${STORAGE_PREFIX}probe`;
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * `true` enquanto o localStorage é usado de verdade. Passa a `false` se ele não
 * existir ou se a migração de versão falhar (ver `ensureStorageVersion`).
 */
let useLocalStorage = detectLocalStorage();

/**
 * Resultado de uma leitura bruta. Diferencia "a chave não existe" (`value: null`)
 * de "não foi possível ler" (`ok: false`), para nunca sobrescrever com o seed um
 * dado que pode existir, mas não pôde ser lido agora.
 */
type RawRead = { ok: true; value: string | null } | { ok: false };

function rawGetItem(key: string): RawRead {
  if (!useLocalStorage) {
    return { ok: true, value: memoryStorage.get(key) ?? null };
  }

  try {
    return { ok: true, value: window.localStorage.getItem(key) };
  } catch {
    return { ok: false };
  }
}

function rawSetItem(key: string, value: string): void {
  if (!useLocalStorage) {
    memoryStorage.set(key, value);
    return;
  }

  try {
    window.localStorage.setItem(key, value);
  } catch {
    throw new Error(
      'Não foi possível salvar os dados no navegador (armazenamento cheio ou bloqueado).',
    );
  }
}

function rawRemoveItem(key: string): void {
  if (!useLocalStorage) {
    memoryStorage.delete(key);
    return;
  }

  try {
    window.localStorage.removeItem(key);
  } catch {
    throw new Error('Não foi possível remover os dados do navegador.');
  }
}

function rawKeys(): string[] {
  if (!useLocalStorage) {
    return Array.from(memoryStorage.keys());
  }

  const keys: string[] = [];

  try {
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);

      if (key !== null) {
        keys.push(key);
      }
    }
  } catch {
    return keys;
  }

  return keys;
}

/* --------------------------------------------------------------------------
   Serialização
   -------------------------------------------------------------------------- */

/** Converte para JSON com mensagens de erro claras (referência circular, undefined etc.). */
function serialize(value: unknown): string {
  let json: string | undefined;

  try {
    json = JSON.stringify(value);
  } catch {
    throw new Error(
      'Não foi possível converter os dados para JSON (referência circular ou valor não suportado).',
    );
  }

  if (json === undefined) {
    throw new Error('Não foi possível converter os dados para JSON (undefined, função ou símbolo).');
  }

  return json;
}

/* --------------------------------------------------------------------------
   API pública
   -------------------------------------------------------------------------- */

/** Cria uma cópia profunda de um valor serializável em JSON. */
export function cloneData<T>(value: T): T {
  return JSON.parse(serialize(value)) as T;
}

/**
 * Lê um valor JSON do storage. Se a chave não existir (ou estiver corrompida),
 * executa `seed`, grava o resultado e o devolve.
 *
 * Se a leitura FALHAR (erro do localStorage), o seed é devolvido apenas para esta
 * chamada e NÃO é gravado, para não sobrescrever dados que possam estar salvos.
 */
export function readStorage<T>(key: string, seed: () => T): T {
  const read = rawGetItem(key);

  if (read.ok && read.value !== null) {
    try {
      return JSON.parse(read.value) as T;
    } catch {
      // JSON corrompido: ignora o valor salvo e recria a partir do seed.
    }
  }

  const seeded = cloneData(seed());

  if (read.ok) {
    writeStorage(key, seeded);
  }

  return seeded;
}

/** Grava um valor como JSON no storage. */
export function writeStorage<T>(key: string, value: T): void {
  rawSetItem(key, serialize(value));
}

/** Remove uma chave do storage. */
export function removeStorage(key: string): void {
  rawRemoveItem(key);
}

/**
 * Remove todas as chaves da aplicação (prefixo "velox:") do storage, inclusive as
 * sessões de cliente e de administrador. A chave de versão é preservada: apagá-la
 * faria a próxima carga da página limpar de novo os dados criados depois deste reset.
 *
 * Tenta remover todas as chaves mesmo que alguma falhe; se alguma falhar, lança
 * erro ao final.
 */
export function clearAppStorage(): void {
  let hasFailure = false;

  rawKeys()
    .filter((key) => key.startsWith(STORAGE_PREFIX) && key !== STORAGE_VERSION_KEY)
    .forEach((key) => {
      try {
        rawRemoveItem(key);
      } catch {
        hasFailure = true;
      }
    });

  if (hasFailure) {
    throw new Error('Não foi possível remover os dados do navegador.');
  }
}

/** Gera o próximo id numérico de uma coleção (equivalente a AUTO_INCREMENT). */
export function generateNextId<T extends { id: number }>(items: T[]): number {
  return items.reduce((highest, item) => Math.max(highest, item.id), 0) + 1;
}

/* --------------------------------------------------------------------------
   Controle de versão do storage
   -------------------------------------------------------------------------- */

/**
 * Descarta os dados salvos por uma versão anterior do formato. A versão só é
 * marcada como atual DEPOIS de a limpeza terminar. Se não for possível verificar
 * a versão ou limpar os dados antigos, o localStorage não é usado nesta sessão
 * (a aplicação segue em memória com os seeds), em vez de ler dados incompatíveis
 * ou de quebrar a carga do app. Nada é apagado nem marcado, então a migração é
 * tentada de novo na próxima carga.
 */
function ensureStorageVersion(): void {
  try {
    const stored = rawGetItem(STORAGE_VERSION_KEY);

    if (!stored.ok) {
      throw new Error('Não foi possível ler a versão do storage.');
    }

    if (stored.value === STORAGE_VERSION) {
      return;
    }

    clearAppStorage();
    rawSetItem(STORAGE_VERSION_KEY, STORAGE_VERSION);
  } catch {
    if (useLocalStorage) {
      useLocalStorage = false;
      console.warn(
        '[VELOX] Não foi possível atualizar o armazenamento do navegador; os dados ficarão apenas em memória nesta sessão.',
      );
    }
  }
}

ensureStorageVersion();