// Test script to verify API endpoints
const fetch = require('node-fetch');

const BASE_URL = 'http://192.168.8.126:8080/api';

async function testAPI() {
  console.log('Testing Property API endpoints...\n');

  try {
    // Test 1: Get all properties
    console.log('1. Testing GET /api/properties');
    const allPropertiesResponse = await fetch(`${BASE_URL}/properties`);
    if (allPropertiesResponse.ok) {
      const allProperties = await allPropertiesResponse.json();
      console.log(`✅ Success: Found ${allProperties.length} properties`);
      console.log('Sample property:', allProperties[0]);
    } else {
      console.log('❌ Failed to get all properties');
    }

    // Test 2: Get property by ID
    console.log('\n2. Testing GET /api/properties/1');
    const propertyResponse = await fetch(`${BASE_URL}/properties/1`);
    if (propertyResponse.ok) {
      const property = await propertyResponse.json();
      console.log('✅ Success: Property details retrieved');
      console.log('Property name:', property.name);
      console.log('Owner name:', property.owner?.name);
      console.log('Owner phone:', property.owner?.phone);
      console.log('Owner email:', property.owner?.email);
    } else {
      console.log('❌ Failed to get property by ID');
    }

    // Test 3: Get properties by type
    console.log('\n3. Testing GET /api/properties/type/apartment');
    const apartmentResponse = await fetch(`${BASE_URL}/properties/type/apartment`);
    if (apartmentResponse.ok) {
      const apartments = await apartmentResponse.json();
      console.log(`✅ Success: Found ${apartments.length} apartments`);
    } else {
      console.log('❌ Failed to get apartments by type');
    }

  } catch (error) {
    console.error('❌ Error testing API:', error.message);
  }
}

// Run the test
testAPI(); 