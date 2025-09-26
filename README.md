<<<<<<< HEAD
# Land Property Application

A React Native mobile application for browsing and managing real estate properties, with a Spring Boot backend.

## Features

- **Property Browsing**: View all properties with filtering by type (apartment, house, land, room, villa)
- **Property Details**: Detailed view of individual properties with images, information, and **owner contact details**
- **Property Management**: Add new properties with images
- **User Authentication**: Login and registration system
- **Real-time Updates**: Properties are fetched from the database in real-time
- **Owner Information**: Display property owner name, phone number, and email address

## Project Structure

```
Land/
├── android/                 # Android native code
├── screens/                 # React Native screens
│   ├── PropertyScreen.tsx   # Main property listing screen
│   ├── AllPropertyScreen.tsx # All properties view
│   ├── PropertyDetailsScreen.tsx # Property details view with owner info
│   └── AddProperty.tsx      # Add new property screen
├── assets/                  # Images and static assets
└── land/                    # Spring Boot backend
    ├── src/main/java/
    │   └── com/rv/land/
    │       ├── controller/  # REST API controllers
    │       ├── model/       # JPA entities
    │       ├── service/     # Business logic
    │       └── repository/  # Data access layer
    └── src/main/resources/
        ├── application.properties # Database configuration
        └── static/uploads/  # Property images
```

## Backend Setup

### Prerequisites
- Java 17 or higher
- MySQL 8.0
- Maven

### Database Setup
1. Create a MySQL database named `land_app`
2. Run the SQL scripts in the `backend/` directory:
   ```sql
   -- Create tables
   source backend/create_tables.sql
   
   -- Insert sample data
   source backend/sample_data.sql
   ```

### Backend Configuration
1. Update `land/src/main/resources/application.properties` with your database credentials
2. Start the Spring Boot application:
   ```bash
   cd land
   mvn spring-boot:run
   ```

The backend will be available at `http://localhost:8080`

## Frontend Setup

### Prerequisites
- Node.js 16 or higher
- React Native CLI
- Android Studio (for Android development)

### Installation
1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the Metro bundler:
   ```bash
   npx react-native start
   ```

3. Run on Android:
   ```bash
   npx react-native run-android
   ```

## API Endpoints

### Properties
- `GET /api/properties` - Get all properties
- `GET /api/properties/{id}` - Get property details by ID (includes owner information)
- `GET /api/properties/type/{propertyType}` - Get properties by type
- `POST /api/properties/upload` - Add new property with image
- `GET /api/properties/images/{filename}` - Get property image

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

## Usage

1. **Browse Properties**: Navigate to the Property screen to see all available properties
2. **Filter by Type**: Use the category buttons to filter properties by type
3. **View Details**: Tap on any property to see detailed information including **owner contact details**
4. **See All**: Use the "See All" button to view all properties in a dedicated screen
5. **Add Property**: Use the "+" button to add new properties
6. **Contact Owner**: View owner name, phone number, and email in the property details screen

## Property Types

- **All**: Shows all properties
- **Lands**: Land plots for sale
- **Apartments**: Apartment units
- **Houses**: Single-family houses
- **Rooms**: Individual rooms for rent
- **Villa**: Luxury villas

## Database Schema

### Properties Table
- `id`: Primary key
- `name`: Property name
- `property_type`: Type of property (apartment, house, land, room, villa)
- `description`: Property description
- `price`: Property price
- `location`: Property location
- `area`: Property area
- `bedrooms`: Number of bedrooms (nullable)
- `bathrooms`: Number of bathrooms (nullable)
- `image_url`: Path to property image
- `latitude`: GPS latitude (nullable)
- `longitude`: GPS longitude (nullable)
- `owner_id`: Foreign key to users table
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### Users Table
- `id`: Primary key
- `name`: User's full name
- `phone`: Contact phone number
- `email`: Email address
- `password_hash`: Hashed password
- `profile_image_url`: Profile picture URL
- `provider`: Authentication provider (LOCAL, GOOGLE, FACEBOOK)
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

## New Features

### Property Owner Information Display
The PropertyDetailsScreen now displays comprehensive owner information:
- **Owner Name**: Full name of the property owner
- **Phone Number**: Contact phone number for direct communication
- **Email Address**: Email address for written inquiries
- **Styled Owner Card**: Beautiful UI component highlighting owner information

### Enhanced API
- New endpoint `GET /api/properties/{id}` returns complete property details including owner information
- Owner data is automatically fetched when viewing property details
- Proper error handling for missing owner information

## Troubleshooting

### Common Issues

1. **Backend Connection Error**: Ensure MySQL is running and the database credentials are correct
2. **Image Loading Issues**: Check that the uploads directory exists and has proper permissions
3. **Navigation Errors**: Verify that all screens are properly registered in App.tsx
4. **Owner Information Not Displaying**: Ensure the property has a valid owner_id and the user exists in the database

### Debug Mode
- Backend: Check console logs for detailed error messages
- Frontend: Use React Native Debugger or console.log statements
- API Testing: Use the provided `test_api.js` script to verify endpoints

## Testing

### API Testing
Run the test script to verify all endpoints:
```bash
node test_api.js
```

### Manual Testing
1. Start the backend server
2. Run the React Native app
3. Navigate to Property screen
4. Tap "See All" to view all properties
5. Tap on a property to view details
6. Verify owner information is displayed correctly

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License. 
=======
# React_Native_Mobile_App_Frontend-Land-
A cross-platform mobile application built with React Native (frontend) and Spring Boot (backend). The app provides features for managing land-related activities, including property listings, user authentication, and data storage with a secure and scalable backend.
>>>>>>> f1472b441a0199f18363351a16fbb7918ce3a794
