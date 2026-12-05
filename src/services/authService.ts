/**
 * VELOX — Serviço de autenticação e contas.
 *
 * Login/cadastro de cliente, login de administrador, dados cadastrais, senha,
 * endereços e bloqueio/desbloqueio de clientes (admin).
 *
 * Este arquivo é o ponto de entrada público: a implementação vive em
 * `./auth/*` (um arquivo por subdomínio) e tudo o que já era exportado daqui
 * continua sendo exportado com o mesmo nome e a mesma assinatura.
 *
 * Todos os métodos retornam Promise<T> e persistem no localStorage. Ao integrar
 * o back-end Node.js + MySQL, troque o corpo das funções por `fetch()`.
 *
 * ATENÇÃO: o hash de senha usado aqui é apenas um mock didático e NÃO é seguro.
 * No back-end real, use bcrypt/argon2 e tokens JWT.
 *
 * Credenciais iniciais (seed):
 * - Administrador: admin@velox.com.br / admin123
 * - Clientes do mockData: senha velox123
 */

export type {
  AddressInput,
  AuthSession,
  CustomerQuery,
  RegisterInput,
  UpdateProfileInput,
  UserCredential,
} from './auth/types';

export {
  getCurrentAdmin,
  getCurrentUser,
  loginAdmin,
  loginCustomer,
  logout,
  registerCustomer,
} from './auth/session';

export {
  changePassword,
  getUserById,
  getUserDisplayNames,
  getUsersByIds,
  updateProfile,
} from './auth/profile';

export {
  addAddress,
  deleteAddress,
  getAddressById,
  getAddressesByUser,
  setDefaultAddress,
  updateAddress,
} from './auth/addresses';

export {
  blockCustomer,
  deleteCustomer,
  getCustomers,
  unblockCustomer,
} from './auth/customers';