from django.db import models

# Create your models here.

class Team(models.Model):

    name = models.CharField(max_length=100)

    short_name = models.CharField(
        max_length=10,
        unique=True
    )

    country = models.CharField(max_length=100)

    logo = models.URLField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return self.short_name
class Match(models.Model):

    FORMAT_CHOICES = [
        ('T20', 'T20'),
        ('ODI', 'ODI'),
        ('TEST', 'Test'),
    ]

    STATUS_CHOICES = [
        ('upcoming', 'Upcoming'),
        ('live', 'Live'),
        ('completed', 'Completed'),
    ]

    title = models.CharField(max_length=200)

    home_team = models.ForeignKey(
        Team,
        on_delete=models.PROTECT,
        related_name='home_matches'
    )

    away_team = models.ForeignKey(
        Team,
        on_delete=models.PROTECT,
        related_name='away_matches'
    )

    format = models.CharField(
        max_length=10,
        choices=FORMAT_CHOICES
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='upcoming'
    )

    venue = models.CharField(max_length=200)

    start_time = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Innings(models.Model):

    STATUS_CHOICES = [
        ('not_started', 'Not Started'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
    ]

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name='innings'
    )

    batting_team = models.ForeignKey(
        Team,
        on_delete=models.PROTECT,
        related_name='batting_innings'
    )

    bowling_team = models.ForeignKey(
        Team,
        on_delete=models.PROTECT,
        related_name='bowling_innings'
    )

    innings_number = models.PositiveSmallIntegerField()

    total_runs = models.PositiveIntegerField(default=0)

    total_wickets = models.PositiveSmallIntegerField(default=0)

    legal_balls = models.PositiveIntegerField(default=0)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='not_started'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['innings_number']
        constraints = [
            models.UniqueConstraint(
                fields=['match', 'innings_number'],
                name='unique_innings_per_match'
            )
        ]

    @property
    def overs_display(self):
        return f"{self.legal_balls // 6}.{self.legal_balls % 6}"

    @property
    def run_rate(self):
        if self.legal_balls == 0:
            return 0.0

        return round(
            self.total_runs / (self.legal_balls / 6),
            2
        )

    def __str__(self):
        return f"{self.match.title} - Innings {self.innings_number}"

class BallDelivery(models.Model):

    EXTRA_TYPE_CHOICES = [
        ('none', 'None'),
        ('wide', 'Wide'),
        ('no_ball', 'No Ball'),
        ('bye', 'Bye'),
        ('leg_bye', 'Leg Bye'),
        ('penalty', 'Penalty'),
    ]

    WICKET_TYPE_CHOICES = [
        ('bowled', 'Bowled'),
        ('caught', 'Caught'),
        ('lbw', 'LBW'),
        ('run_out', 'Ran Out'),
        ('stumped', 'Stumped'),
        ('hit_wicket', 'Hit Wicket'),
        ('other', 'Other'),
    ]

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name='balls'
    )

    innings = models.ForeignKey(
        Innings,
        on_delete=models.CASCADE,
        related_name='balls'
    )

    #Unique delivery sequence across the entire match

    seq = models.PositiveIntegerField()

    batter_name = models.CharField(max_length=100, blank=True)
    bowler_name = models.CharField(max_length=100, blank=True)

    over_number = models.PositiveIntegerField()

    batter_runs = models.PositiveSmallIntegerField(default=0)
    extras = models.PositiveSmallIntegerField(default=0)


    extra_type = models.CharField(
        max_length=20,
        choices=EXTRA_TYPE_CHOICES,
        default='none'
    )

    is_legal = models.BooleanField(default=True)

    is_wicket = models.BooleanField(default=False)


    wicket_type = models.CharField(
        max_length=20,
        choices=WICKET_TYPE_CHOICES,
        blank=True
    )

    commentary = models.TextField(blank=True)
    ai_commentary = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def total_runs(self):
        return self.batter_runs + self.extras

    class Meta:
        ordering = ['seq']

        constraints = [
            models.UniqueConstraint(
                fields=['match', 'seq'],
                name = 'unique_ball_seqyence_per_match'
            )
        ]

        indexes = [
            models.Index(
                fields=['match', 'seq'],
                name = 'match_ball_seq_idx'
            )
        ]

    def __str__(self):
        return f"{self.match.title} - Ball{self.seq}"