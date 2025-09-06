# 🏥 Healthcare Backend API

## Project Overview

This project delivers a robust and secure backend system for a healthcare application, built with a modern Node.js, Express, and MongoDB (Mongoose) stack. It features JWT authentication for secure user management and provides comprehensive RESTful APIs for managing patient records, doctor information, and patient-doctor assignments.

Designed with scalability and security in mind, this API provides a solid foundation for any healthcare-related application, ensuring data integrity and efficient operations.

## ✨ Key Features

*   **User Authentication & Authorization**: Secure user registration and login using JWT (JSON Web Tokens) for stateless authentication. Includes user roles and protected routes.
*   **Patient Management**: Full CRUD (Create, Read, Update, Delete) operations for patient records, associated with the creating user.
*   **Doctor Management**: Comprehensive CRUD operations for doctor profiles, including specialization, qualifications, and hospital affiliations.
*   **Patient-Doctor Mapping**: API to assign doctors to patients, managing appointments and reasons for assignment.
*   **Robust Data Validation**: Utilizes `express-validator` for thorough input validation on all critical endpoints, ensuring data quality and preventing common vulnerabilities.
*   **Centralized Error Handling**: A custom error handling middleware provides consistent and informative error responses, improving API usability and debugging.
*   **Secure Configuration**: Leverages `dotenv` for managing sensitive environment variables (MongoDB URI, JWT Secret) outside of source control.
*   **Modular Project Structure**: Follows a clear and maintainable structure with dedicated folders for routes, controllers, models, and middleware.
*   **Soft Deletion**: Implements soft deletion for patient, doctor, and mapping records, preserving historical data while logically removing entries.
*   **Pagination, Search & Filtering**: Efficient data retrieval for patients and doctors with built-in pagination, full-text search, and filtering capabilities.

## 🛠️ Technologies Used

*   **Node.js**: Asynchronous event-driven JavaScript runtime.
*   **Express.js**: Fast, unopinionated, minimalist web framework for Node.js.
*   **MongoDB**: NoSQL database for flexible and scalable data storage.
*   **Mongoose**: MongoDB object data modeling (ODM) for Node.js, simplifying interactions with the database.
*   **JWT (jsonwebtoken)**: For secure, token-based authentication.
*   **bcryptjs**: For hashing passwords securely.
*   **express-validator**: Middleware for robust input data validation.
*   **dotenv**: To load environment variables from a `.env` file.
*   **cors**: Node.js package for providing a Connect/Express middleware that can be used to enable CORS with various options.
*   **Nodemon**: Development tool for automatic server restarts on file changes.

## 🚀 Getting Started

Follow these steps to set up and run the project locally.

### Prerequisites

*   Node.js (LTS version recommended)
*   MongoDB instance (local or cloud-hosted like MongoDB Atlas)
*   npm (Node Package Manager) or yarn

### Installation

1.  **Clone the repository:**
    ```bash
    git clone  https://github.com/Dharmendra2567/whatbytes_healthcare_backend.git
    cd healthcare-backend # or your project root if you named it differently
    cd backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

### Environment Variables

Create a `.env` file in the `backend` directory and add the following:

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/healthcare_db # Your MongoDB connection string
JWT_SECRET=a_very_secret_key_for_jwt_tokens # A strong, unique secret key
```

*   Replace `mongodb://localhost:27017/healthcare_db` with your actual MongoDB connection string.
*   Generate a strong, random string for `JWT_SECRET`.

### Running the Application

To start the server in development mode (with `nodemon` for automatic restarts):

```bash
cd backend
npm run dev
# or
yarn dev
```

The server will start on the `PORT` specified in your `.env` file (defaulting to `5000`).

### API Endpoints

Below is a summary of the available API endpoints. For detailed request/response examples, use Postman or similar API client.

**Base URL**: `http://localhost:5000/api` (or your configured port)

#### 1. Authentication

*   `POST /auth/register` - Register a new user.
*   `POST /auth/login` - Log in a user and receive a JWT token.
*   `GET /auth/profile` - Get authenticated user's profile.
*   `PUT /auth/profile` - Update authenticated user's profile.

#### 2. Patient Management (Requires Authentication)

*   `POST /patients` - Add a new patient.
*   `GET /patients` - Retrieve all patients created by the authenticated user.
*   `GET /patients/:id` - Get details of a specific patient.
*   `PUT /patients/:id` - Update patient details.
*   `DELETE /patients/:id` - Delete a patient record (soft delete).

#### 3. Doctor Management (Requires Authentication)

*   `POST /doctors` - Add a new doctor.
*   `GET /doctors` - Retrieve all doctors.
*   `GET /doctors/:id` - Get details of a specific doctor.
*   `PUT /doctors/:id` - Update doctor details.
*   `DELETE /doctors/:id` - Delete a doctor record (soft delete).

#### 4. Patient-Doctor Mapping (Requires Authentication)

*   `POST /mappings` - Assign a doctor to a patient.
*   `GET /mappings` - Retrieve all patient-doctor mappings created by the authenticated user.
*   `GET /mappings/:patientId` - Get all doctors assigned to a specific patient.
*   `PUT /mappings/:id` - Update a patient-doctor mapping.
*   `DELETE /mappings/:id` - Remove a doctor from a patient (soft delete).

## 🧪 Testing with Postman

1.  **Get a Token**: First, use the `/api/auth/register` or `/api/auth/login` endpoint to obtain a JWT token.
2.  **Add Authorization Header**: For all protected endpoints, add an `Authorization` header with the value `Bearer <YOUR_JWT_TOKEN>`.
3.  **Use JSON Body**: For `POST` and `PUT` requests, set the `Content-Type` header to `application/json` and provide a raw JSON body.

Refer to the API Endpoints section for specific request methods and URLs.

## 🤝 Contribution

Feel free to fork this repository and contribute! Please ensure your contributions adhere to the existing code style and include relevant tests.

## 📄 License

This project is licensed under the ISC License. See the `LICENSE` file for details.
