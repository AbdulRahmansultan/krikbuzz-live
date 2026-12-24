
import random
import time

from django.core.management.base import BaseCommand, CommandError

from matches.models import Match, Innings
from matches.services import record_ball


class Command(BaseCommand):
    help = "Automatically simulate cricket deliveries"

    def add_arguments(self, parser):
        parser.add_argument(
            '--match',
            type=int,
            required=True,
            help='Match ID'
        )

        parser.add_argument(
            '--innings',
            type=int,
            required=True,
            help='Innings ID'
        )

        parser.add_argument(
            '--interval',
            type=float,
            default=3,
            help='Seconds between deliveries'
        )

    def handle(self, *args, **options):
        match_id = options['match']
        innings_id = options['innings']
        interval = options['interval']

        if interval <= 0:
            raise CommandError('Interval must be greater than zero.')

        try:
            match = Match.objects.get(id=match_id)
            innings = Innings.objects.get(
                id=innings_id,
                match=match
            )
        except (Match.DoesNotExist, Innings.DoesNotExist):
            raise CommandError('Match or innings does not exist.')

        if innings.status != 'in_progress':
            raise CommandError('The innings is not in progress.')

        self.stdout.write(
            self.style.SUCCESS(
                f'Starting simulation for match {match_id}'
            )
        )

        batter = 'Virat Kohli'
        bowler = 'Pat Cummins'

        try:
            while True:
                innings.refresh_from_db()

                if innings.status != 'in_progress':
                    self.stdout.write('Innings has ended.')
                    break

                batter_runs = random.choices(
                    [0, 1, 2, 3, 4, 6],
                    weights=[30, 25, 15, 3, 20, 7]
                )[0]

                is_wide = random.random() < 0.05
                is_wicket = random.random() < 0.04

                extra_type = 'wide' if is_wide else 'none'
                extras = 1 if is_wide else 0

                if is_wide:
                    batter_runs = 0
                    is_wicket = False

                commentary = (
                    f'{batter_runs} runs scored!'
                    if not is_wicket
                    else f'WICKET! {batter} is out!'
                )

                ball = record_ball(
                    match_id=match_id,
                    innings_id=innings_id,
                    batter_runs=batter_runs,
                    extras=extras,
                    extra_type=extra_type,
                    is_wicket=is_wicket,
                    batter_name=batter,
                    bowler_name=bowler,
                    commentary=commentary
                )

                self.stdout.write(
                    self.style.SUCCESS(
                        f"Ball {ball.seq}: "
                        f"{ball.total_runs} runs | "
                        f"Wicket: {ball.is_wicket}"
                    )
                )

                time.sleep(interval)

        except KeyboardInterrupt:
            self.stdout.write(
                self.style.WARNING('Simulation stopped by user.')
            )

