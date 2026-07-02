from langchain_openai import OpenAIEmbeddings

from app.config import settings


def get_embeddings() -> OpenAIEmbeddings:
    return OpenAIEmbeddings(
        model=settings.embedding_model,
        api_key=settings.llm_api_key,
        base_url=settings.llm_base_url,
        # 百炼兼容模式要求 input 为字符串，不能传 token id 列表
        check_embedding_ctx_length=False,
    )
