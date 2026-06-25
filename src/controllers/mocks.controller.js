import { generateMockUsers, generateMockPets } from "../utils/mocking.js";
import { usersService, petsService } from "../services/index.js";

const getMockingPets = async (req, res) => {
    try {
        const pets = generateMockPets(50);
        res.send({ status: "success", payload: pets });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
};

const getMockingUsers = async (req, res) => {
    try {
        const users = await generateMockUsers(50);
        res.send({ status: "success", payload: users });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
};

const generateData = async (req, res) => {
    try {
        const usersCount = parseInt(req.body.users || req.query.users || 0, 10);
        const petsCount = parseInt(req.body.pets || req.query.pets || 0, 10);

        if (isNaN(usersCount) || isNaN(petsCount) || usersCount < 0 || petsCount < 0) {
            return res.status(400).send({ status: "error", error: "Invalid numeric parameters for users and/or pets" });
        }

        const mockUsers = await generateMockUsers(usersCount);
        const mockPets = generateMockPets(petsCount);

        const createdUsers = [];
        for (const user of mockUsers) {
            const result = await usersService.create(user);
            createdUsers.push(result);
        }

        const createdPets = [];
        for (const pet of mockPets) {
            const result = await petsService.create(pet);
            createdPets.push(result);
        }

        res.send({
            status: "success",
            message: `Successfully generated and inserted ${usersCount} users and ${petsCount} pets.`,
            payload: {
                users: createdUsers,
                pets: createdPets
            }
        });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
};

export default {
    getMockingPets,
    getMockingUsers,
    generateData
};
