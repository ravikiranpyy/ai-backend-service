# AI-Based RAG Microservices

This project demonstrates a production-oriented microservices architecture for a Retrieval-Augmented Generation (RAG) system.

## Architecture

The system is designed as a modular microservices architecture:

- **Gateway (Nginx)**: The single entry point (Port 80), routing traffic to services.
- **Ingestion Service**: Handles data persistence.
  - `app/api/routes.py`: Modular API endpoints.
  - `app/core/elasticsearch.py`: Infrastructure logic for Elasticsearch.
- **Inference Service**: Handles the RAG & Agentic logic.
  - `app/api/routes.py`: Modular API endpoints.
  - `app/services/rag_service.py`: The RAG pipeline and LLM integration.
- **Shared Library**:
  - `shared/schemas.py`: Pydantic models for data consistency.
  - `shared/logging_config.py`: Centralized, modular logging utility.

## Engineering Assumptions & Trade-offs

This project is built with a focus on "production thinking." Below are the key assumptions and the reasoning behind specific engineering trade-offs.

### 1. Architectural Assumptions
- **Microservices vs. Monolith**: We assumed a microservices architecture to demonstrate service decoupling. **Trade-off**: Increases operational complexity (Docker, networking) but allows independent scaling of the ingestion and inference logic.
- **Synchronous Ingestion**: For this demo, `/documents` indexes data synchronously. **Assumption**: In a high-volume production system, this would be an **Asynchronous/Event-driven** flow using a message broker (like RabbitMQ or Kafka) to ensure the API remains responsive during heavy load.
- **Statelessness**: All services are stateless. Any required state is persisted in Elasticsearch. This allows us to scale horizontally using a simple Load Balancer (Nginx).

### 2. Data & Retrieval Assumptions
- **Keyword-based Search**: We are using standard Elasticsearch `match` queries. **Assumption**: For many RAG use cases, BM25 (keyword) search is a strong baseline. In production, we would implement **Hybrid Search** (Keyword + Vector Embeddings) to improve retrieval recall.
- **Index Management**: The service initializes the index on startup. **Assumption**: In a real production pipeline, index migrations would be handled by a dedicated CI/CD tool or a migration script (like `elastic-migrations`) to avoid race conditions in multi-replica deployments.

### 3. LLM & Agentic Flow Assumptions
- **Chain-of-Thought (CoT)**: We assume that forcing the model to "reason" before "answering" leads to higher quality outputs and fewer hallucinations. **Trade-off**: This uses more tokens and increases latency per request.
- **Single-Turn QA**: The current agent handles single-turn questions. **Assumption**: Multi-turn conversation would require a "Memory Service" (e.g., Redis) to store and retrieve chat history, which was omitted to keep the scope focused on the RAG pipeline.
- **OpenAI Dependency**: We use OpenAI for reasoning. **Assumption**: The `rag_service.py` is modular; it could be swapped for an AWS Bedrock or Hugging Face implementation by changing only the `_reason_and_generate` method.

### 4. Security & Failure Handling
- **Edge Security**: We assume AuthN/AuthZ is handled by an API Gateway or a Service Mesh (like Istio/Kong). No API key validation is implemented in the service code itself.
- **Fail-Fast Policy**: If the retrieval service is unreachable, we fail fast with a 500 error rather than trying to answer without context, as that would lead to hallucinations.
- **Graceful Degradation**: If retrieval succeeds but finds no relevant documents, we return a structured 200 response explaining that no information was found, which is a better user experience than a generic error.

## How to Run

1.  Add your `OPENAI_API_KEY` to the `.env` file.
2.  Run with Docker Compose:
    ```bash
    docker-compose up --build
    ```

## Endpoints

- `POST /documents`: Ingest documents.
- `GET /search`: Search for documents.
- `POST /qa`: Ask questions over the ingested documents.

## Assumptions
- We use standard keyword search in Elasticsearch for this demo. In a full production system, we would likely implement **Hybrid Search** (BM25 + Dense Vector Embeddings).
- The "Reasoning" step is currently embedded in the LLM prompt. In a more complex agent, this would be a separate step that produces a "thought" before the "answer".
- Security (API keys, AuthN/AuthZ) is omitted for brevity but would be handled at the Gateway or via a sidecar in a real system.
