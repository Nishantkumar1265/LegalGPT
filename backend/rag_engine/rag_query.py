from rag_engine.retriever import LegalRetriever
from rag_engine.prompt_builder import build_legal_prompt, format_chat_response
from rag_engine.groq_client import generate_answer

# Paths to FAISS and metadata
FAISS_INDEX_PATH = "N:/LEGALGPT/backend/rag_engine/faiss_index.index"
METADATA_PATH = "N:/LEGALGPT/backend/rag_engine/metadata.json"
TOP_K = 10

# Load retriever
retriever = LegalRetriever(FAISS_INDEX_PATH, METADATA_PATH)

def answer_query(user_query, context=None):
    """
    Build a RAG prompt using FAISS retrieval and optional chat context,
    send it to the LLM (GROQ), and return the formatted response and sources.
    """
    try:
        # Step 1: Perform hybrid search to retrieve relevant documents
        results = retriever.hybrid_search(user_query, k=TOP_K)

        # Step 2: Build base RAG prompt using retrieved legal context
        prompt = build_legal_prompt(results, user_query)

        # Step 3: If context (chat history) exists, prepend it to the prompt
        if context:
            formatted_history = "\n".join(
                f"{msg.role.capitalize()}: {msg.content}" for msg in context
            )
            prompt = f"{formatted_history}\n\n{prompt}"

        # Step 4: Send full prompt to the LLM and get a response
        response = generate_answer(prompt)

        if response is None:
            return "⚠️ Error: No response generated from LLM", []

        # Step 5: Format output for chat display
        formatted = format_chat_response(response)
        return formatted, results

    except Exception as e:
        return f"⚠️ Error: {str(e)}", []
