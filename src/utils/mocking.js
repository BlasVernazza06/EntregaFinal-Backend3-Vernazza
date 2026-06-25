import { faker } from '@faker-js/faker';
import { createHash } from './index.js';

export const generateMockUsers = async (count) => {
    const users = [];
    const passwordHash = await createHash('coder123');
    for (let i = 0; i < count; i++) {
        const first_name = faker.person.firstName();
        const last_name = faker.person.lastName();
        const email = faker.internet.email({ firstName: first_name, lastName: last_name });
        const role = faker.helpers.arrayElement(['user', 'admin']);
        
        users.push({
            first_name,
            last_name,
            email,
            password: passwordHash,
            role,
            pets: []
        });
    }
    return users;
};

export const generateMockPets = (count) => {
    const pets = [];
    const species = ['dog', 'cat', 'rabbit', 'bird', 'hamster'];
    for (let i = 0; i < count; i++) {
        pets.push({
            name: faker.person.firstName(), // Use standard person firstName for pet names or animal name
            specie: faker.helpers.arrayElement(species),
            birthDate: faker.date.birthdate({ min: 1, max: 15, mode: 'age' }),
            adopted: false,
            owner: null,
            image: faker.image.url()
        });
    }
    return pets;
};
