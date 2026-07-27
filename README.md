# PreEntrega1-Backend3-Vernazza - Final Delivery (Dockerization & Testing)

This project is a pet adoption API configured with Express, Mongoose, Swagger documentation, and automated tests. It is fully Dockerized for quick deployment and execution.

## Docker Image on Docker Hub

The public Docker image for this project is available on Docker Hub:
👉 **[Docker Hub Repository](https://hub.docker.com/r/blasvernazza06/preentrega1-backend3-vernazza)**

---

## 🚀 How to Run the Project with Docker

Follow these instructions to run the application using Docker.

### 1. Pull the Image from Docker Hub
You can pull the official pre-built image directly from Docker Hub:
```bash
docker pull blasvernazza06/preentrega1-backend3-vernazza:latest
```

### 2. Run the Container
Run the pulled image, mapping port `8080` and passing your MongoDB connection string as an environment variable:
```bash
docker run -d \
  -p 8080:8080 \
  --name adopme-app \
  -e MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.mongodb.net/adopme" \
  blasvernazza06/preentrega1-backend3-vernazza:latest
```

---

## 🛠️ Local Development & Manual Build

If you wish to build the Docker image locally or run the project in development mode:

### Building the Docker Image Locally
Run this command from the root directory (where the `Dockerfile` is located):
```bash
docker build -t blasvernazza06/preentrega1-backend3-vernazza .
```

### Running the Local Docker Image
```bash
docker run -d \
  -p 8080:8080 \
  --name adopme-app-local \
  -e MONGODB_URI="mongodb://localhost:27017/adopme" \
  blasvernazza06/preentrega1-backend3-vernazza
```

---

## 📖 Features

### 1. Swagger API Documentation
When the server is running, the API documentation (including the newly documented **Users** module) is accessible at:
🔗 **[http://localhost:8080/api-docs](http://localhost:8080/api-docs)**

### 2. Functional Testing
We have created automated functional tests for all endpoints of `adoption.router.js` (`GET /api/adoptions`, `GET /api/adoptions/:aid`, and `POST /api/adoptions/:uid/:pid`).

To run the test suite locally (uses an autonomous in-memory MongoDB server):
```bash
npm test
```
