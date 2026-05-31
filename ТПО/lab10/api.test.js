const axios = require("axios");
const BASE_URL = "https://jsonplaceholder.typicode.com";

describe("API Testing Laboratory", () => {


  // 1. GET AVAILABLE METHODS


  test("Get users list", async () => {
    const response = await axios.get(`${BASE_URL}/users`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.data)).toBe(true);
  });


  // 2. POSITIVE TEST CASES


  test("Create user with valid data", async () => {
    const response = await axios.post(`${BASE_URL}/users`, {
      name: "Ivan Ivanov",
      email: "ivan@test.com"
    });

    expect(response.status).toBe(201);
    expect(response.data.name).toBe("Ivan Ivanov");
  });

  test("Read existing user", async () => {
    const response = await axios.get(`${BASE_URL}/users/1`);

    expect(response.status).toBe(200);
    expect(response.data.id).toBe(1);
  });

  test("Update user", async () => {
    const response = await axios.put(`${BASE_URL}/users/1`, {
      name: "Updated User"
    });

    expect(response.status).toBe(200);
    expect(response.data.name).toBe("Updated User");
  });

  test("Delete user", async () => {
    const response = await axios.delete(`${BASE_URL}/users/1`);

    expect(response.status).toBe(200);
  });


  // 3. NEGATIVE TEST CASES


  test("Request non-existing endpoint", async () => {
    try {
      await axios.get(`${BASE_URL}/unknown`);
    } catch (error) {
      expect(error.response.status).toBe(404);
    }
  });

  test("Request non-existing user", async () => {
    try {
      await axios.get(`${BASE_URL}/users/999999`);
    } catch (error) {
      expect(error.response.status).toBe(404);
    }
  });

  test("Invalid request body", async () => {
    try {
      await axios.post(`${BASE_URL}/users`, {
        name: 12345
      });
    } catch (error) {
      expect(error.response.status).toBe(400);
    }
  });


  // 4. HEADERS TESTING


  test("Request with custom headers", async () => {
    const response = await axios.get(`${BASE_URL}/users`, {
      headers: {
        Authorization: "Bearer fakeToken"
      }
    });

    expect(response.status).toBe(200);
  });

  test("Request without content-type", async () => {
    const response = await axios.post(
      `${BASE_URL}/users`,
      {
        name: "Test"
      },
      {
        headers: {}
      }
    );

    expect(response.status).toBe(201);
  });


  // 5. ERROR HANDLING


  test("Empty request body", async () => {
    try {
      await axios.post(`${BASE_URL}/users`, {});
    } catch (error) {
      expect(error.response.status).toBe(400);
    }
  });

  test("Incorrect data type", async () => {
    try {
      await axios.post(`${BASE_URL}/users`, {
        id: "not-a-number"
      });
    } catch (error) {
      expect(error.response.status).toBe(400);
    }
  });


  // 6. ACCESS TESTING


  test("Access protected endpoint without token", async () => {
    try {
      await axios.get(`${BASE_URL}/admin`);
    } catch (error) {
      expect([401, 403, 404]).toContain(error.response.status);
    }
  });


  // 7. VALIDATION TESTING


  test("Too long string validation", async () => {
    const longString = "A".repeat(1000);

    try {
      await axios.post(`${BASE_URL}/users`, {
        name: longString
      });
    } catch (error) {
      expect(error.response.status).toBe(400);
    }
  });

  test("Missing required field", async () => {
    try {
      await axios.post(`${BASE_URL}/users`, {
        email: "test@test.com"
      });
    } catch (error) {
      expect(error.response.status).toBe(400);
    }
  });

  test("Number out of range", async () => {
    try {
      await axios.post(`${BASE_URL}/users`, {
        age: -999
      });
    } catch (error) {
      expect(error.response.status).toBe(400);
    }
  });


  // 8. PAGINATION TESTING


  test("Pagination returns correct number", async () => {
    const response = await axios.get(
      `${BASE_URL}/posts?_page=1&_limit=5`
    );

    expect(response.status).toBe(200);
    expect(response.data.length).toBe(5);
  });

  test("Pagination out of range", async () => {
    const response = await axios.get(
      `${BASE_URL}/posts?_page=999&_limit=5`
    );

    expect(response.status).toBe(200);
    expect(response.data.length).toBe(0);
  });

});