# Late Comer Management System

A full-stack application for tracking student late entries with:
- **Frontend**: Vanilla HTML/CSS/JS (TailwindCSS)
- **Backend**: Spring Boot (Java 17)
- **Database**: MySQL

## Quick Start

### Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.0+

### 1. Setup Database

```
sql
-- Run the schema file
mysql -u root -p < database/schema.sql
```

Or manually create the database:
```
sql
CREATE DATABASE late_comer_db;
```

Default login credentials:
- Username: `admin`
- Password: `password123`

### 2. Run Backend

```
bash
cd backend
mvn spring-boot:run
```

The backend will start at: `http://localhost:8080`

### 3. Run Frontend

Simply open `frontend/index.html` in a browser, or use a local server:

```
bash
# Using Python
cd frontend
python -m http.server 8000

# Then open http://localhost:8000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth | Authenticate user |
| GET | /api/entries | Get all entries |
| POST | /api/entries | Create new entry |

## Project Structure

```
late-comer-registor-backup/
├── backend/
│   ├── src/main/java/com/system/
│   │   ├── LateComerApp.java          # Main application
│   │   ├── Controller/
│   │   │   ├── AuthController.java    # Authentication
│   │   │   └── EntryController.java  # Entry management
│   │   ├── Model/
│   │   │   ├── Entry.java             # Entry entity
│   │   │   └── User.java              # User entity
│   │   ├── Repository/
│   │   │   ├── EntryRepository.java   # Entry data access
│   │   │   └── UserRepository.java     # User data access
│   │   └── Service/
│   │       ├── DatabaseConfig.java    # Database config
│   │       └── MySqlService.java      # Database operations
│   └── pom.xml
├── frontend/
│   ├── index.html                     # Main UI
│   ├── app.js                        # Alternative JS (with mock data)
│   └── style.css                     # Styles
├── database/
│   └── schema.sql                     # MySQL schema
└── README.md
```

## Features

- ✅ User authentication (login/logout)
- ✅ Record late entries with student details
- ✅ View all entries in a table
- ✅ Download daily report as CSV
- ✅ MySQL database storage
- ✅ RESTful API
- ✅ CORS enabled for frontend-backend communication

## Configuration

### Database Connection
Edit `backend/src/main/resources/application.properties`:
```
properties
spring.datasource.url=jdbc:mysql://localhost:3306/late_comer_db
spring.datasource.username=root
spring.datasource.password=your_password
```

Or use Java config in `DatabaseConfig.java`.

### Server Port
Default port is 8080. To change:
```
properties
server.port=9090
