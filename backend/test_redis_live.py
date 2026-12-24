
import asyncio
import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from channels.layers import get_channel_layer


async def main():
    channel_layer = get_channel_layer()

    channel_name = await channel_layer.new_channel("redis_test")

    await channel_layer.group_add(
        "match_1",
        channel_name
    )

    await channel_layer.group_send(
        "match_1",
        {
            "type": "ball_update",
            "seq": 999,
            "runs": 10,
            "wickets": 0,
            "overs": 1,
            "commentary": "Direct Redis live test"
        }
    )

    message = await channel_layer.receive(channel_name)

    print("REDIS MESSAGE:", message)

    await channel_layer.group_discard(
        "match_1",
        channel_name
    )


asyncio.run(main())
