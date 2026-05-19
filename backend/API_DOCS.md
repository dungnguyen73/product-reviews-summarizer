# Backend API Documentation

This document provides a comprehensive overview of the REST API endpoints available in the backend, including request and response formats, types, and standard behaviors.

## Base URL
All endpoints are prefixed with `/api`. For example, running locally, the base URL would be `http://localhost:<PORT>/api`.

---

## Standard Response Envelopes

The API always returns JSON responses wrapped in a standard envelope. This structure ensures a predictable way for clients to parse results and handle errors.

### Success Response (`2xx`)

```typescript
type ApiSuccessResponse<T> = {
  success: true; // Always true for successful requests
  data: T;       // The actual payload
}
```

### Error Response (`4xx`, `5xx`)

```typescript
type ApiErrorResponse = {
  success: false;     // Always false for errors
  error: string;      // A human-readable error message
  details?: unknown;  // Optional validation errors or extra details
}
```

---

## Common Data Types

### Pagination

For endpoints that return lists, pagination parameters can be supplied via query string.

**Query Parameters:**
| Parameter | Type   | Default | Description                   |
| :-------- | :----- | :------ | :---------------------------- |
| `limit`   | number | `20`    | Maximum items to return (1-100) |
| `offset`  | number | `0`     | Number of items to skip       |

### Models

#### `Product`
```typescript
{
  id: string;
  name: string;
  description: string | null;
  price: string | number; // Decimal format
}
```

#### `Review`
```typescript
{
  id: string;
  author: string | null;
  rating: number | null; // 1 to 5
  content: string;
  summary: string | null;
  createdAt: string; // ISO 8601 DateTime
  updatedAt: string; // ISO 8601 DateTime
  productId: string;
}
```

#### `Summary`
```typescript
{
  id: number;
  productId: string;
  content: string;
  generatedAt: string; // ISO 8601 DateTime
  expiresAt: string;   // ISO 8601 DateTime
}
```

---

## Endpoints

### 1. Health

#### `GET /health`
Checks the health and uptime of the API.

* **Response:**
  ```json
  {
    "success": true,
    "data": {
      "status": "ok",
      "timestamp": "2026-05-19T12:00:00.000Z"
    }
  }
  ```

---

### 2. Products

#### `GET /products`
Retrieves a paginated list of products.

* **Query Parameters:** `limit`, `offset` (Pagination)
* **Response:**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "cuid123...",
        "name": "Sample Product",
        "description": "Product description",
        "price": "99.99"
      }
    ]
  }
  ```

#### `GET /products/:id`
Retrieves details of a specific product by its ID.

* **Path Parameters:**
  * `id` (string): The ID of the product.
* **Response:** `ApiSuccessResponse<Product>`
* **Errors:**
  * `404 Not Found`: If the product does not exist.

---

### 3. Reviews

#### `GET /products/:productId/reviews`
Retrieves a paginated list of reviews for a specific product.

* **Path Parameters:**
  * `productId` (string): The ID of the product.
* **Query Parameters:** `limit`, `offset` (Pagination)
* **Response:** `ApiSuccessResponse<Review[]>`

#### `POST /products/:productId/reviews`
Creates a new review for a specific product.

* **Path Parameters:**
  * `productId` (string): The ID of the product.
* **Request Body:**
  ```json
  {
    "author": "John Doe",         // Optional (max 255 chars)
    "rating": 5,                  // Optional (integer 1-5)
    "content": "Great product!"   // Required
  }
  ```
* **Response:** `ApiSuccessResponse<Review>` (The newly created review)
* **Errors:**
  * `400 Bad Request`: Validation errors (e.g., missing content, invalid rating).
  * `404 Not Found`: If the product does not exist.

#### `GET /reviews/:id`
Retrieves a specific review by its ID.

* **Path Parameters:**
  * `id` (string): The ID of the review.
* **Response:** `ApiSuccessResponse<Review>`
* **Errors:**
  * `404 Not Found`: If the review does not exist.

---

### 4. Summaries (AI Integration)

#### `GET /products/:productId/summary`
Retrieves the most recent, non-expired AI-generated summary of reviews for a specific product.

* **Path Parameters:**
  * `productId` (string): The ID of the product.
* **Response:** `ApiSuccessResponse<Summary>`
* **Errors:**
  * `404 Not Found`: If no summary exists, or if the existing summary has expired.

#### `POST /products/:productId/reviews/summarize`
Triggers the generation of a new AI summary for the reviews of a specific product.

* **Path Parameters:**
  * `productId` (string): The ID of the product.
* **Response:** `ApiSuccessResponse<Summary>` (The newly generated summary)
* **Errors:**
  * `404 Not Found`: If the product does not exist or has no reviews to summarize.
