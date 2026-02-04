import redis
import os
import json
import hashlib

# Redis Configuration
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = 6379

# Create Redis Client
redis_client = redis.Redis(
    host=REDIS_HOST,
    port=REDIS_PORT,
    decode_responses=True
)

# 24 Hours TTL
CACHE_TTL = 60 * 60 * 24  # 86400 seconds


def generate_cache_key(input_text: str) -> str:
    """
    Generate a SHA256 hash from normalized English text.
    This ensures multilingual deduplication.
    """
    return hashlib.sha256(input_text.encode("utf-8")).hexdigest()


def get_cached_result(key: str):
    """
    Retrieve cached result if exists.
    """
    try:
        cached = redis_client.get(key)
        if cached:
            print("CACHE HIT")
            return json.loads(cached)
        print("CACHE MISS")
        return None
    except Exception as e:
        print("Redis get error:", e)
        return None


def set_cached_result(key: str, value: dict):
    """
    Store result in Redis with 24-hour expiration.
    """
    try:
        redis_client.setex(
            key,
            CACHE_TTL,
            json.dumps(value)
        )
    except Exception as e:
        print("Redis set error:", e)