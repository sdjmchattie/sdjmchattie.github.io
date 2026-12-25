---
date: 2026-06-13
title: "Building Modern APIs with FastAPI and Python"
description: |-
  FastAPI has become the standard for building backend APIs in Python.
  This post covers the essential concepts, setting up endpoints, and handling authentication.
  We will build a simple Books API to see how it all fits together.
slug: building-apis-with-fastapi
image: /images/posts/2026/06-13-building-apis-with-fastapi.jpg
tags:
  - Python
  - APIs
---

{{< tldr >}}
[FastAPI](https://fastapi.tiangolo.com/) leverages [Python](https://www.python.org/) type hints and [Pydantic](https://docs.pydantic.dev/) to deliver high-performance, asynchronous REST APIs with automatic OpenAPI documentation.
It eliminates boilerplate validation while ensuring robust error handling across your microservices.

- **Type-driven validation:** Use Pydantic schemas to validate request payloads and serialise responses automatically.
- **Asynchronous throughput:** Use `async def` endpoints for non-blocking I/O operations and database queries.
- **Automatic documentation:** Benefit from interactive [Swagger UI](https://swagger.io/tools/swagger-ui/) (`/docs`) and ReDoc endpoints generated without extra code.
- **Dependency injection:** Modularise authentication, database sessions, and configuration using `Depends()`.
{{< /tldr >}}

If you're starting a new [Python](https://www.python.org/) backend project today, you're almost certainly going to use [FastAPI](https://fastapi.tiangolo.com/).
It has rapidly displaced older frameworks to become the industry standard for API development.
The reasons are simple: it's fast, it embraces modern Python type hints, and it does a lot of the heavy lifting for you.

When you use FastAPI, you get automatic validation, interactive documentation, and excellent performance right out of the box.
But how do you actually structure a real application?
I'll walk through building a simple Books API to see how it all fits together, from basic endpoints to authentication.

## Core Concepts to Think About

Before writing any code, it's worth understanding the design philosophy behind FastAPI.
It relies heavily on [Pydantic](https://docs.pydantic.dev/), which means your data models are the source of truth.
You define your data structures using standard Python types, and FastAPI handles the validation and parsing automatically.

You also need to think about asynchronous execution.
FastAPI is built on [ASGI](https://asgi.readthedocs.io/) (Asynchronous Server Gateway Interface), which means it can handle high concurrency gracefully.
If your API makes database calls or talks to other services, you should be using `async def` for your endpoints.
If an endpoint performs blocking I/O (such as calling a synchronous database driver or reading files from disk), a standard `def` is better because FastAPI automatically runs it in a separate thread pool so it doesn't stall the event loop.
For pure-Python CPU-bound work, Python's [Global Interpreter Lock (GIL)](https://docs.python.org/3/glossary.html#term-global-interpreter-lock) prevents threads from running Python bytecode in parallel, so you should offload heavy computation to a process pool or a background worker queue instead.

## Setting Up Your First Endpoints

Start by building a basic API to manage a collection of books.
First, you'll need to install FastAPI and an ASGI server like [Uvicorn](https://www.uvicorn.org/).
Instead of using [`pip`](https://pip.pypa.io/) directly, you'll use [`uv`](https://docs.astral.sh/uv/), an extremely fast Python package and project manager.

```bash
uv pip install "fastapi[standard]" uvicorn
```

Now you can create your main application file, typically called `main.py`.
You'll define a Pydantic model for your book and create some basic routes.

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Books API")

class Book(BaseModel):
    id: int
    title: str
    author: str
    year: int

# In-memory database for our example
db = [
    Book(id=1, title="1984", author="George Orwell", year=1949),
    Book(id=2, title="Dune", author="Frank Herbert", year=1965)
]

@app.get("/books", response_model=list[Book])
async def get_books():
    """Retrieve all books from the database."""
    return db

@app.post("/books", response_model=Book, status_code=201)
async def create_book(book: Book):
    """Add a new book to the collection."""
    db.append(book)
    return book
```

In this code, you've defined your `Book` schema and created a `GET` endpoint to list books and a `POST` endpoint to add one.
Notice how `response_model` tells FastAPI exactly what data shape to return.
This powers the automatic documentation and ensures you don't leak sensitive fields.

## Adding Authentication

Security is a critical part of any backend service.
FastAPI has extensive support for complex authentication schemes like [OAuth2](https://datatracker.ietf.org/doc/html/rfc6749) with [JWT](https://datatracker.ietf.org/doc/html/rfc7519) (JSON Web Tokens).
Because OAuth2 is so popular, the [official documentation](https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/) covers it in great detail, showing how to handle password hashing and token generation.
However, for some services, a full OAuth2 flow can be overkill.

### Implementing API key headers

You can implement a simpler approach using API keys passed via headers.
FastAPI's dependency injection system lets you enforce this security check on specific endpoints.

```python
import secrets
from fastapi import Security, Depends
from fastapi.security import APIKeyHeader

API_KEY = "super-secret-key-123"
api_key_header = APIKeyHeader(name="X-API-Key")

async def verify_api_key(api_key: str = Security(api_key_header)):
    """Dependency to verify the API key."""
    if not secrets.compare_digest(
        api_key.encode("utf-8"),
        API_KEY.encode("utf-8"),
    ):
        raise HTTPException(status_code=403, detail="Could not validate credentials")
    return api_key

@app.delete("/books/{book_id}")
async def delete_book(book_id: int, key: str = Depends(verify_api_key)):
    """Delete a book, requiring a valid API key."""
    for i, book in enumerate(db):
        if book.id == book_id:
            del db[i]
            return {"message": "Book deleted successfully"}

    raise HTTPException(status_code=404, detail="Book not found")
```

By adding `Depends(verify_api_key)` to your `delete_book` endpoint, you've secured it.
FastAPI automatically extracts the `X-API-Key` header from the request and passes it to your verification function.

Using [`secrets.compare_digest()`](https://docs.python.org/3/library/secrets.html#secrets.compare_digest) performs a constant-time comparison instead of `!=`, helping protect against timing attacks that could leak characters of the key.
Encoding both strings to UTF-8 bytes prevents `secrets.compare_digest()` from raising a `TypeError` if an incoming header contains non-ASCII characters.
If the key is missing or incorrect, the API returns a 403 Forbidden error before the endpoint code even runs.

## Running the API Locally

To test this out, you need to start the development server.
FastAPI recently introduced a handy CLI tool, or you can use Uvicorn directly.

```bash
fastapi dev main.py
```

This will spin up a local server with auto-reload enabled, usually at `http://127.0.0.1:8000`.
The best part of FastAPI is what happens when you visit `http://127.0.0.1:8000/docs`.
You'll see a fully interactive [Swagger UI](https://swagger.io/tools/swagger-ui/) where you can test your endpoints, view your Pydantic schemas, and even input your API key to test the secured delete route.

## Wrapping Up

FastAPI strikes a brilliant balance between developer ergonomics and raw performance.
By leaning on Python's type hints and Pydantic, it eliminates entire classes of bugs related to data validation and parsing.
Whether you're building a simple microservice or a complex backend, the pattern of defining clear schemas and injecting dependencies keeps your code clean and maintainable.

Happy coding!
