# IT Asset Lifecycle Management System

A full-stack web application designed to manage and track IT assets throughout their lifecycle — from registration and employee assignment to return, maintenance, and retirement.

Built using **React, Spring Boot, and PostgreSQL**, the system provides centralized asset tracking, employee management, maintenance monitoring, and lifecycle history.

---

## 1. Project Overview

Organizations manage multiple IT assets such as laptops, desktops, monitors, keyboards, and other equipment. Tracking their availability, assignment, condition, and maintenance manually can lead to operational difficulties.

The IT Asset Lifecycle Management System simplifies this process by providing a centralized platform to:

- Register and manage IT assets.
- Maintain employee information.
- Assign assets to employees.
- Record asset returns and their conditions.
- Automatically generate maintenance records when assets are returned in poor condition.
- Track maintenance progress and repair costs.
- Retire assets that are no longer required.
- Monitor asset activities through event history.
- View operational statistics through an interactive dashboard.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Backend | Java 21, Spring Boot |
| Database | PostgreSQL |
| ORM | Spring Data JPA, Hibernate |
| API Communication | REST API, Axios |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| Development Tools | IntelliJ IDEA, VS Code |
| Version Control | Git, GitHub |

## 3. System Architecture

The application follows a three-tier architecture consisting of the presentation layer, application layer, and database layer.

```mermaid
flowchart TB
    U[User / Administrator]

    subgraph FRONTEND["Presentation Layer - React"]
        UI[React Application]
        DASH[Dashboard]
        ASSET[Asset Management]
        EMP[Employee Management]
        ASSIGN[Assignment Management]
        MAINT[Maintenance Management]
        HISTORY[Asset History]
    end

    subgraph BACKEND["Application Layer - Spring Boot"]
        API[REST API Controllers]
        SERVICE[Business Logic Services]
        REPO[Spring Data JPA Repositories]
    end

    DB[(PostgreSQL Database)]

    U --> UI
    UI --> DASH
    UI --> ASSET
    UI --> EMP
    UI --> ASSIGN
    UI --> MAINT
    UI --> HISTORY

    UI <-->|HTTP / JSON| API
    API --> SERVICE
    SERVICE --> REPO
    REPO <-->|JPA / Hibernate| DB
```

### Architecture Components

**Presentation Layer**
- Provides the user interface using React.
- Displays dashboard statistics and visual reports.
- Handles asset, employee, assignment, and maintenance operations.
- Communicates with the backend through Axios.

**Application Layer**
- Built using Spring Boot.
- Exposes RESTful API endpoints.
- Handles business rules and validation.
- Manages asset lifecycle transitions.
- Uses service classes to process application logic.
- Uses Spring Data JPA for database operations.

**Database Layer**
- PostgreSQL stores application data.
- Maintains relationships between assets, employees, assignments, and maintenance records.
- Stores asset lifecycle events for historical tracking.

## 4. System Data Flow

The application follows a request-response data flow between React, Spring Boot, and PostgreSQL.

```mermaid
flowchart TD
    A[User performs an action] --> B[React Frontend]
    B --> C[Axios API Request]
    C --> D[Spring Boot Controller]
    D --> E[Service Layer]
    E --> F[Business Rule Validation]
    F --> G[Repository Layer]
    G --> H[(PostgreSQL Database)]
    H --> I[Repository Response]
    I --> J[Service Response / DTO]
    J --> K[REST API JSON Response]
    K --> L[React UI Update]
```

### Example: Asset Assignment Data Flow

1. The user selects an available asset and an active employee.
2. React sends an assignment request to the backend.
3. The Assignment Controller receives the request.
4. The Assignment Service validates asset availability and employee status.
5. The Assignment Repository saves the assignment.
6. The asset status changes to `ASSIGNED`.
7. An asset event is recorded.
8. The backend returns the response.
9. React refreshes the assignment and asset information.

## 5. Database Design

The application uses five primary database tables.

### Entity Relationship Diagram

```mermaid
erDiagram
    ASSETS ||--o{ ASSIGNMENTS : has
    EMPLOYEES ||--o{ ASSIGNMENTS : receives
    ASSETS ||--o{ MAINTENANCE_RECORDS : requires
    ASSETS ||--o{ ASSET_EVENTS : generates
    EMPLOYEES o|--o{ ASSET_EVENTS : associated_with

    ASSETS {
        BIGINT id PK
        VARCHAR asset_code UK
        VARCHAR asset_name
        VARCHAR category
        VARCHAR brand
        VARCHAR model
        VARCHAR serial_number
        DATE purchase_date
        DECIMAL purchase_cost
        VARCHAR status
        VARCHAR asset_condition
        TEXT notes
    }

    EMPLOYEES {
        BIGINT id PK
        VARCHAR employee_code UK
        VARCHAR name
        VARCHAR email UK
        VARCHAR department
        VARCHAR designation
        BOOLEAN is_active
    }

    ASSIGNMENTS {
        BIGINT id PK
        BIGINT asset_id FK
        BIGINT employee_id FK
        DATE assigned_date
        DATE returned_date
        VARCHAR return_condition
        TEXT notes
    }

    MAINTENANCE_RECORDS {
        BIGINT id PK
        BIGINT asset_id FK
        TEXT issue_description
        DATE reported_date
        VARCHAR repair_status
        DECIMAL repair_cost
        DATE completed_date
        TEXT remarks
    }

    ASSET_EVENTS {
        BIGINT id PK
        BIGINT asset_id FK
        BIGINT employee_id FK
        VARCHAR event_type
        VARCHAR previous_status
        VARCHAR new_status
        TEXT description
        TIMESTAMP created_at
    }
```

### Database Tables

#### 1. Assets

Stores information about registered IT equipment.

| Column | Description |
|---|---|
| id | Primary key |
| asset_code | Unique asset identifier |
| asset_name | Name of the asset |
| category | Asset category |
| brand | Manufacturer |
| model | Asset model |
| serial_number | Unique serial number |
| purchase_date | Purchase date |
| purchase_cost | Purchase price |
| status | Current lifecycle status |
| asset_condition | Current asset condition |
| notes | Additional information |

#### 2. Employees

Stores employee information and their active/inactive status.

| Column | Description |
|---|---|
| id | Primary key |
| employee_code | Unique employee identifier |
| name | Employee name |
| email | Employee email |
| department | Department |
| designation | Job designation |
| is_active | Employee active status |

#### 3. Assignments

Tracks asset allocation and return information.

| Column | Description |
|---|---|
| id | Primary key |
| asset_id | Foreign key referencing assets |
| employee_id | Foreign key referencing employees |
| assigned_date | Assignment date |
| returned_date | Return date |
| return_condition | Condition recorded during return |
| notes | Assignment remarks |

#### 4. Maintenance Records

Tracks repair and maintenance activities.

| Column | Description |
|---|---|
| id | Primary key |
| asset_id | Foreign key referencing assets |
| issue_description | Reported issue |
| reported_date | Maintenance reporting date |
| repair_status | Current repair status |
| repair_cost | Repair expenditure |
| completed_date | Maintenance completion date |
| remarks | Maintenance remarks |

#### 5. Asset Events

Maintains a historical record of asset lifecycle activities.

| Column | Description |
|---|---|
| id | Primary key |
| asset_id | Foreign key referencing assets |
| employee_id | Associated employee, when applicable |
| event_type | Type of lifecycle event |
| previous_status | Previous asset status |
| new_status | Updated asset status |
| description | Event description |
| created_at | Event timestamp |

## 6. Asset Lifecycle Workflow

The system manages the following asset statuses:

| Status | Description |
|---|---|
| AVAILABLE | Asset is available for allocation |
| ASSIGNED | Asset is allocated to an employee |
| RETURNED | Asset has been returned |
| IN_REPAIR | Asset is undergoing maintenance |
| RETIRED | Asset is permanently removed from active use |

### Lifecycle Flow

```mermaid
flowchart TD
    A[Asset Created] --> B[AVAILABLE]
    B --> C[ASSIGNED]
    C --> D[Asset Returned]
    D --> E{Return Condition}
    E -->|GOOD / FAIR| F[AVAILABLE]
    E -->|POOR| G[IN_REPAIR]
    G --> H[Automatic Maintenance Record]
    H --> I[PENDING]
    I --> J[IN_PROGRESS]
    J --> K[COMPLETED]
    K --> F
    F --> L{Retire Asset?}
    L -->|Yes| M[RETIRED]
    L -->|No| C
```

### Automatic Maintenance Workflow

When an employee returns an asset with `POOR` condition:

1. The assignment is marked as returned.
2. The asset status changes to `IN_REPAIR`.
3. The system automatically checks for an existing active maintenance record.
4. If no active maintenance record exists, a new maintenance record is created with `PENDING` status.
5. The maintenance activity is recorded in asset history.
6. Maintenance can progress through `PENDING`, `IN_PROGRESS`, and `COMPLETED`.
7. After completion, the asset status changes to `AVAILABLE`.

This workflow avoids manually creating maintenance records after poor-condition returns and prevents duplicate active maintenance records.

## 7. Main Application Modules

### Dashboard
- Total assets and asset availability.
- Assigned, under-maintenance, and retired asset statistics.
- Employee statistics.
- Active assignments and maintenance counts.
- Completed maintenance statistics.
- Charts and recent activity.

### Asset Management
- Add, view, update, and retire assets.
- Search and filter assets.
- View asset details and lifecycle status.
- Switch between table and grid views.

### Employee Management
- Register and update employees.
- Search and filter employee records.
- Activate or deactivate employees.
- View employee information.

### Assignment Management
- Assign assets to active employees.
- Return assigned assets.
- Record asset return conditions.
- Prevent assignment of unavailable assets.
- View assignment history.

### Maintenance Management
- Automatically create maintenance records after poor-condition returns.
- Track pending, in-progress, and completed repairs.
- Update repair costs.
- View maintenance details.

### Asset History
- View chronological asset events.
- Track assignments, returns, maintenance, and retirement.
- Review previous and new asset statuses.

## 8. REST API Endpoints

Base URL:

```text
http://localhost:8080/api
```

### Asset APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/assets` | Create asset |
| GET | `/assets` | Get all assets |
| GET | `/assets/{id}` | Get asset by ID |
| PUT | `/assets/{id}` | Update asset |
| PUT | `/assets/{id}/retire` | Retire asset |

### Employee APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/employees` | Create employee |
| GET | `/employees` | Get all employees |
| GET | `/employees/{id}` | Get employee by ID |
| PUT | `/employees/{id}` | Update employee |
| PATCH | `/employees/{id}/status?isActive=true` | Update employee status |

### Assignment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/assignments/assign` | Assign an asset |
| PUT | `/assignments/{assignmentId}/return` | Return an asset |
| GET | `/assignments` | Get all assignments |
| GET | `/assignments/active` | Get active assignments |

### Maintenance APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/maintenance/{assetId}` | Create maintenance record |
| GET | `/maintenance` | Get all maintenance records |
| GET | `/maintenance/asset/{assetId}` | Get maintenance by asset |
| PUT | `/maintenance/{maintenanceId}/status` | Update maintenance status |
| PUT | `/maintenance/{maintenanceId}/cost` | Update repair cost |

### Asset History APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/asset-events` | Get all asset events |
| GET | `/asset-events/asset/{assetId}` | Get events for an asset |

### Dashboard API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Get dashboard statistics |

## 9. Business Rules and Validations

- Asset codes must be unique.
- Serial numbers must not be duplicated when provided.
- Employee codes and email addresses must be unique.
- Only active employees can receive assets.
- Only `AVAILABLE` or `RETURNED` assets can be assigned.
- An asset cannot have multiple active assignments.
- An asset cannot be assigned while under maintenance.
- An asset cannot be assigned after retirement.
- Returning an asset requires a return condition.
- Poor-condition returns trigger automatic maintenance creation.
- Duplicate active maintenance records are prevented.
- Completed maintenance changes the asset status to `AVAILABLE`.
- Retired assets cannot be assigned or maintained.

## 10. Installation and Setup

### Prerequisites

Install the following:

- Java 21
- Node.js and npm
- PostgreSQL
- IntelliJ IDEA or another Java IDE
- Git

### Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/it-asset-lifecycle-management.git

cd it-asset-lifecycle-management
```

### Backend Setup

Configure your PostgreSQL database and update:

`src/main/resources/application.properties`

Example local configuration:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/asset_management
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD

spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

server.port=8080
```

Run the backend:

```bash
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend runs at:

```text
http://localhost:8080
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

Configure the frontend API base URL in:

`frontend/src/services/api.js`

Example:

```javascript
baseURL: "http://localhost:8080/api"
```

## 11. Testing

The application has been tested through frontend workflows and API operations, including:

- Asset creation, updates, and retirement.
- Employee activation and deactivation.
- Asset assignment and return.
- Duplicate assignment prevention.
- Assignment restrictions for inactive employees.
- Automatic maintenance creation after poor-condition returns.
- Duplicate active maintenance prevention.
- Maintenance status and repair cost updates.
- Asset lifecycle history.
- Dashboard statistics.
- Search, filters, and table/grid views.

## 12. Security and Configuration

- Database credentials should be stored in environment variables or local configuration.
- Never commit passwords, API keys, or private connection strings.
- Keep local `.env` files out of version control.
- The current application does not implement login or authentication.

## 13. Future Enhancements

Potential improvements include:

- Role-based access control and authentication.
- Asset warranty and depreciation tracking.
- Maintenance notifications.
- Exportable asset reports.
- Advanced analytics.
- QR-code-based asset identification.
- Automated deployment pipeline.

## 14. Project Structure

```text
it-asset-lifecycle-management/
│
├── src/
│   ├── main/
│   │   ├── java/com/assetmanagement/lifecycle/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── enums/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── LifecycleApplication.java
│   │   │
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── lib/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── .gitignore
├── pom.xml
├── mvnw
├── mvnw.cmd
└── README.md
```

## 15. Author and Repository

**Project:** IT Asset Lifecycle Management System

**Backend:** Java 21, Spring Boot, Spring Data JPA

**Frontend:** React.js, Tailwind CSS

**Database:** PostgreSQL

**Repository:** https://github.com/YOUR_USERNAME/it-asset-lifecycle-management

---

*This project demonstrates full-stack application development, REST API design, relational database modeling, business logic implementation, and end-to-end asset lifecycle management.*