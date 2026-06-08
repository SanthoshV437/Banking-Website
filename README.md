# Banking Website - Project Deployment

## How to run the project
This project uses Docker to manage the frontend, backend, and database.

1. **Prerequisites:**
   - Install [Docker Desktop](https://www.docker.com/products/docker-desktop/).
   - Ensure Docker is running on your machine.

2. **Deployment Steps:**
   - Clone this repository: `git clone https://github.com/SanthoshV437/Banking-Website.git`
   - Navigate to the project folder: `cd Banking-Website`
   - Start the application containers:
     ```bash
     docker-compose up -d --build
     ```

3. **Accessing the Application:**
   - Frontend: `http://localhost:8080`
   - Backend API: `http://localhost:5000`
   - MongoDB: `localhost:27017`
