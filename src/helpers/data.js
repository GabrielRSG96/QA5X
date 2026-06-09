import { faker } from '@faker-js/faker';

const unique = () => `${Date.now()}${faker.string.alphanumeric(4)}`;

export function buildUser(overrides = {}) {
  const administrador = overrides.administrador ?? true;
  return {
    nome: faker.person.fullName(),
    email: `qa.${unique()}@qa.com`.toLowerCase(),
    password: 'teste123',
    administrador: administrador ? 'true' : 'false',
  };
}

export function buildProduct() {
  return {
    nome: `${faker.commerce.productName()} ${unique()}`,
    preco: faker.number.int({ min: 10, max: 5000 }),
    descricao: faker.commerce.productDescription().slice(0, 60),
    quantidade: faker.number.int({ min: 1, max: 500 }),
  };
}
