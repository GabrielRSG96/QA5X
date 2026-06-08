import { faker } from '@faker-js/faker';

/**
 * Test-data builders. Every entity gets a timestamp + random suffix so runs are
 * independent and re-runnable without colliding on ServeRest's uniqueness rules
 * (unique email for users, unique name for products).
 */

const unique = () => `${Date.now()}${faker.string.alphanumeric(4)}`;

/**
 * @param {{ administrador?: boolean }} [overrides]
 * @returns {{ nome: string, email: string, password: string, administrador: 'true' | 'false' }}
 */
export function buildUser(overrides = {}) {
  const administrador = overrides.administrador ?? true;
  return {
    nome: faker.person.fullName(),
    // ServeRest validates the email format and requires a "real-looking" domain.
    email: `qa.${unique()}@qa.com`.toLowerCase(),
    password: 'teste123',
    administrador: administrador ? 'true' : 'false',
  };
}

/**
 * @returns {{ nome: string, preco: number, descricao: string, quantidade: number }}
 */
export function buildProduct() {
  return {
    nome: `${faker.commerce.productName()} ${unique()}`,
    preco: faker.number.int({ min: 10, max: 5000 }),
    descricao: faker.commerce.productDescription().slice(0, 60),
    quantidade: faker.number.int({ min: 1, max: 500 }),
  };
}
