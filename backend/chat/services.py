
import re
from django.core.cache import cache


# Basic MVP moderation rules.
# We can replace this with an AI moderation model later.
BLOCKED_WORDS = {
    "abusiveword1",
    "abusiveword2",
}


def moderate_message(message):
    words = re.findall(r"\b[\w']+\b", message.lower())

    if any(word in BLOCKED_WORDS for word in words):
        return False, "Your message was blocked by chat moderation."

    return True, None


def check_chat_rate_limit(user_id):
    key = f"chat_rate_limit:{user_id}"

    try:
        count = cache.get(key)

        if count is None:
            cache.set(key, 1, timeout=10)
            return True

        if count >= 5:
            return False

        cache.incr(key)
        return True

    except Exception:
        # Fail closed: don't allow unlimited messages if Redis fails.
        return False
