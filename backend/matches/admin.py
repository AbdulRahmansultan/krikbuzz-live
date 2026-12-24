from django.contrib import admin
from .models import Team, Match, Innings, BallDelivery
# Register your models here.


@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'short_name', 'country')
    search_fields = ('name', 'short_name')


@admin.register(Match)
class MatchAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'home_team',
        'away_team',
        'format',
        'status',
    )

    list_filter = ('format', 'status')
    search_fields = ('title', 'venue')


@admin.register(Innings)
class InningsAdmin(admin.ModelAdmin):

    list_display = (
        'match',
        'innings_number',
        'batting_team',
        'bowling_team',
        'total_runs',
        'total_wickets',
        'overs_display',
        'status',
    )

    list_filter = ('status', 'innings_number')

@admin.register(BallDelivery)

class BallDeliveryAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'match',
        'innings',
        'seq',
        'over_number',
        'batter_runs',
        'extras',
        'is_wicket',
        'created_at',
    )

    list_filter = ('match', 'innings', 'is_wicket', 'extra_type')
    search_fields = ('batter_name', 'bowler_name')
    ordering = ('seq',)