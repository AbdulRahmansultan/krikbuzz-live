
import json
from urllib.parse import parse_qs

from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async

from .models import BallDelivery


class MatchConsumer(AsyncWebsocketConsumer):

    @database_sync_to_async
    def get_missed_balls(self, since):
        balls = (
            BallDelivery.objects
            .filter(match_id=self.match_id, seq__gt=since)
            .order_by('seq')
        )

        return [
            {
                'type': 'ball_replay',
                'id': ball.id,
                'seq': ball.seq,
                'innings': ball.innings_id,
                'over_number': ball.over_number,
                'batter_runs': ball.batter_runs,
                'extras': ball.extras,
                'total_runs': ball.total_runs,
                'is_wicket': ball.is_wicket,
                'commentary': ball.commentary,
                'ai_commentary': ball.ai_commentary,
            }
            for ball in balls
        ]

    async def connect(self):
        self.match_id = self.scope['url_route']['kwargs']['match_id']
        self.match_group_name = f'match_{self.match_id}'

        self.replaying = True
        self.pending_live = []

        query_string = self.scope['query_string'].decode()
        params = parse_qs(query_string)

        try:
            since = int(params.get('since', ['0'])[0])

            if since < 0:
                raise ValueError

        except (ValueError, TypeError):
            await self.close(code=4000)
            return

        self.last_sent_seq = since

        await self.channel_layer.group_add(
            self.match_group_name,
            self.channel_name
        )

        missed_balls = await self.get_missed_balls(since)

        await self.accept()

        # Replay missed balls in sequence order.
        for ball in missed_balls:
            await self.send(text_data=json.dumps(ball))

            self.last_sent_seq = max(
                self.last_sent_seq,
                ball['seq']
            )

        # Send buffered live events after replay.
        while self.pending_live:
            pending = sorted(
                self.pending_live,
                key=lambda item: item['seq']
            )

            self.pending_live = []

            for event in pending:
                if event['seq'] <= self.last_sent_seq:
                    continue

                await self.send_live_ball(event)

        self.replaying = False

        await self.send(text_data=json.dumps({
            'type': 'connection',
            'message': 'Connected to live match successfully.',
            'match_id': self.match_id
        }))

    async def disconnect(self, close_code):
        if hasattr(self, 'match_group_name'):
            await self.channel_layer.group_discard(
                self.match_group_name,
                self.channel_name
            )

    async def ball_update(self, event):
        if self.replaying:
            self.pending_live.append(event)
            return

        if event['seq'] <= self.last_sent_seq:
            return

        await self.send_live_ball(event)

    async def send_live_ball(self, event):
        await self.send(text_data=json.dumps({
            'type': 'ball',
            'seq': event['seq'],
            'runs': event['runs'],
            'wickets': event['wickets'],
            'overs': event['overs'],
            'commentary': event['commentary']
        }))

        self.last_sent_seq = event['seq']

    # Receive Gemini-generated commentary.
    async def ai_commentary_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'ai_commentary',
            'seq': event['seq'],
            'ai_commentary': event['ai_commentary']
        }))
