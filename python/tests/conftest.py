import os

# Tests must not ask the hackathon server for a key (and register a team there).
os.environ.setdefault("LANGFUSE_GATEWAY_KEY", "test-key")
