import re

def build_legal_prompt(contexts, query):
    """
    Builds a dynamic prompt from top-K retrieved case contexts and user query.
    Promotes natural, contextual, citation-rich response without rigid formatting.
    """
    context_str = "\n\n".join([
        f"### {case['case_title']} ({case['year']})\nExcerpt:\n{case['text']}\nSource: {case['file_name']}"
        for case in contexts
    ])

    return f"""You are a knowledgeable Indian legal assistant.

You will be provided with legal case excerpts and a user question. Use the context to provide a well-reasoned and accurate legal response.

Context:
{context_str}

User Question: "{query}"

Instructions:
- Respond clearly and naturally.
- DO NOT follow a rigid structure like "Case Details / Legal Analysis / Conclusion".
- Use references and legal citations (e.g., AIR, IPC sections, case names) when appropriate.
- If it's a follow-up question, maintain continuity with prior discussion.
- Always ensure relevance to Indian legal system.
"""


def format_chat_response(text):
    """
    Format the raw LLM response to improve readability with markdown-like headers and bold references.
    """
    # Replace common headers for cleaner display (if present)
    text = text.replace("**Case Details**", "\n### Case Details")
    text = text.replace("**Legal Analysis**", "\n### Legal Analysis")
    text = text.replace("**Conclusion**", "\n### Conclusion")
    text = text.replace("**References**", "\n### References")

    # Bold common legal citations
    text = re.sub(r'(AIR \d{4} SC \d+)', r'[**\1**]', text)
    text = re.sub(r'(Section \d+ of [\w\s]+ Act)', r'[**\1**]', text)

    return text
