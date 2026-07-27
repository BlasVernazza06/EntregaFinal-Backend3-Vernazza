import request from 'supertest';
import { expect } from 'chai';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

describe('Adoptions Functional Tests', () => {
    let mongoServer;
    let app;
    let server;
    let userModel;
    let petModel;
    let adoptionModel;

    let testUser;
    let testPet;
    let createdAdoptionId;

    before(async function() {
        // Extend timeout for memory server download and startup
        this.timeout(60000);

        // Start MongoMemoryServer
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        process.env.MONGODB_URI = uri;

        // Dynamically import the app and models to ensure they use the correct MONGODB_URI env variable
        const appModule = await import('../src/app.js');
        app = appModule.app;
        server = appModule.server;

        userModel = (await import('../src/dao/models/User.js')).default;
        petModel = (await import('../src/dao/models/Pet.js')).default;
        adoptionModel = (await import('../src/dao/models/Adoption.js')).default;

        // Ensure database connection is open
        if (mongoose.connection.readyState === 0) {
            await new Promise(resolve => mongoose.connection.on('open', resolve));
        }

        await userModel.deleteMany({});
        await petModel.deleteMany({});
        await adoptionModel.deleteMany({});

        // Create a test user
        testUser = await userModel.create({
            first_name: 'Test',
            last_name: 'User',
            email: 'testuser@example.com',
            password: 'hashedpassword',
            role: 'user',
            pets: []
        });

        // Create a test pet
        testPet = await petModel.create({
            name: 'Testy',
            specie: 'dog',
            birthDate: new Date(),
            adopted: false
        });
    });

    after(async () => {
        // Clean collections and close mongoose
        if (mongoose.connection.readyState !== 0) {
            await userModel.deleteMany({});
            await petModel.deleteMany({});
            await adoptionModel.deleteMany({});
            await mongoose.connection.close();
        }
        if (server) {
            await new Promise(resolve => server.close(resolve));
        }
        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    describe('GET /api/adoptions', () => {
        it('should retrieve all adoptions', async () => {
            const res = await request(app)
                .get('/api/adoptions')
                .expect(200);

            expect(res.body).to.have.property('status', 'success');
            expect(res.body.payload).to.be.an('array');
        });
    });

    describe('POST /api/adoptions/:uid/:pid', () => {
        it('should fail to create adoption if user does not exist', async () => {
            const fakeUid = new mongoose.Types.ObjectId().toString();
            const res = await request(app)
                .post(`/api/adoptions/${fakeUid}/${testPet._id}`)
                .expect(404);

            expect(res.body).to.have.property('status', 'error');
            expect(res.body.error).to.equal('user Not found');
        });

        it('should fail to create adoption if pet does not exist', async () => {
            const fakePid = new mongoose.Types.ObjectId().toString();
            const res = await request(app)
                .post(`/api/adoptions/${testUser._id}/${fakePid}`)
                .expect(404);

            expect(res.body).to.have.property('status', 'error');
            expect(res.body.error).to.equal('Pet not found');
        });

        it('should successfully create an adoption', async () => {
            const res = await request(app)
                .post(`/api/adoptions/${testUser._id}/${testPet._id}`)
                .expect(200);

            expect(res.body).to.have.property('status', 'success');
            expect(res.body.message).to.equal('Pet adopted');

            // Verify db updates
            const updatedUser = await userModel.findById(testUser._id);
            expect(updatedUser.pets.some(p => p._id.toString() === testPet._id.toString())).to.be.true;

            const updatedPet = await petModel.findById(testPet._id);
            expect(updatedPet.adopted).to.be.true;
            expect(updatedPet.owner.toString()).to.equal(testUser._id.toString());

            const adoptions = await adoptionModel.find({ owner: testUser._id, pet: testPet._id });
            expect(adoptions).to.have.lengthOf(1);
            createdAdoptionId = adoptions[0]._id.toString();
        });

        it('should fail if pet is already adopted', async () => {
            const res = await request(app)
                .post(`/api/adoptions/${testUser._id}/${testPet._id}`)
                .expect(400);

            expect(res.body).to.have.property('status', 'error');
            expect(res.body.error).to.equal('Pet is already adopted');
        });
    });

    describe('GET /api/adoptions/:aid', () => {
        it('should return 404 for non-existent adoption ID', async () => {
            const fakeAid = new mongoose.Types.ObjectId().toString();
            const res = await request(app)
                .get(`/api/adoptions/${fakeAid}`)
                .expect(404);

            expect(res.body).to.have.property('status', 'error');
            expect(res.body.error).to.equal('Adoption not found');
        });

        it('should retrieve adoption details by valid ID', async () => {
            const res = await request(app)
                .get(`/api/adoptions/${createdAdoptionId}`)
                .expect(200);

            expect(res.body).to.have.property('status', 'success');
            expect(res.body.payload).to.have.property('_id', createdAdoptionId);
            expect(res.body.payload.owner.toString()).to.equal(testUser._id.toString());
            expect(res.body.payload.pet.toString()).to.equal(testPet._id.toString());
        });
    });
});
