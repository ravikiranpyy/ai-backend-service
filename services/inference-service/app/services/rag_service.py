import os
import httpx
import logging
from openai import OpenAI
from typing import List, Dict, Any, Optional
from shared.schemas import SearchResult, QAResponse
from shared.logging_config import setup_logging

# Modular logging setup
logger = setup_logging(__name__)

INGESTION_SERVICE_URL = os.getenv("INGESTION_SERVICE_URL", "http://ingestion-service:8001")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GROQ_BASE_URL = "https://api.groq.com/openai/v1"

# The client can work with Groq by just changing the base_url
if OPENAI_API_KEY and OPENAI_API_KEY.startswith("gsk_"):
    client = OpenAI(api_key=OPENAI_API_KEY, base_url=GROQ_BASE_URL)
    MODEL_NAME = "llama-3.3-70b-versatile"
else:
    client = OpenAI(api_key=OPENAI_API_KEY)
    MODEL_NAME = "gpt-4o-mini"

class RAGService:
    async def retrieve_documents(self, question: str) -> List[SearchResult]:
        """
        Step 1: Retrieval - Fetch relevant documents from the ingestion service.
        """
        logger.info(f"Retrieving documents for question: {question}")
        try:
            async with httpx.AsyncClient(timeout=10.0) as http_client:
                response = await http_client.get(
                    f"{INGESTION_SERVICE_URL}/search",
                    params={"query": question, "top_k": 3}
                )
                response.raise_for_status()
                return [SearchResult(**item) for item in response.json()]
        except httpx.HTTPError as e:
            logger.error(f"Error connecting to ingestion service: {e}")
            return []
        except Exception as e:
            logger.error(f"Unexpected error during retrieval: {e}")
            return []

    async def _reason_and_generate(self, question: str, context: str) -> Dict[str, str]:
        """
        Step 2 & 3: Reasoning and Answer Generation.
        Uses a Chain-of-Thought approach to first reason about the context then answer.
        """
        prompt = f"""You are a highly capable AI assistant. 
Follow this multi-step process to answer the user's question:
1. REASONING: Analyze the provided context and determine how it relates to the question. Identify key facts or missing information.
2. ANSWER: Provide a concise and accurate answer based ONLY on the context. If the answer is not in the context, state that you don't know.

Context:
{context}

Question: {question}

Response Format:
REASONING: <your_reasoning>
ANSWER: <your_answer>
"""

        try:
            response = client.chat.completions.create(
                model=MODEL_NAME,
                messages=[
                    {"role": "system", "content": "You are a specialized RAG assistant that reasons before answering."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0
            )
            
            content = response.choices[0].message.content
            
            # Simple parsing of the structured response
            reasoning = "N/A"
            answer = content
            
            if "REASONING:" in content and "ANSWER:" in content:
                parts = content.split("ANSWER:")
                reasoning = parts[0].replace("REASONING:", "").strip()
                answer = parts[1].strip()
            
            return {"reasoning": reasoning, "answer": answer}
        except Exception as e:
            logger.error(f"LLM generation failed: {e}")
            raise

    async def process_qa(self, question: str) -> QAResponse:
        """
        Full Agentic Flow: Retrieval -> Reasoning -> Answer generation.
        """
        # Step 1: Retrieval
        documents = await self.retrieve_documents(question)
        
        if not documents:
            return QAResponse(
                answer="I'm sorry, I couldn't find any relevant documents to answer your question.",
                sources=[],
                reasoning="No relevant documents were found in the knowledge base."
            )

        # Prepare context
        context = "\n\n".join([f"Source {i+1}:\n{doc.text}" for i, doc in enumerate(documents)])
        
        try:
            # Step 2 & 3: Reasoning & Generation
            result = await self._reason_and_generate(question, context)
            
            return QAResponse(
                answer=result["answer"],
                sources=documents,
                reasoning=result["reasoning"]
            )
        except Exception as e:
            return QAResponse(
                answer="An error occurred while generating the answer. Please try again later.",
                sources=documents,
                reasoning=f"Failure during LLM processing: {str(e)}"
            )

rag_service = RAGService()
