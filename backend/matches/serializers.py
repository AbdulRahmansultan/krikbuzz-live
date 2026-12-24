
from rest_framework import serializers
from .models import Team, Match, Innings, BallDelivery


class TeamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Team
        fields = [
            'id',
            'name',
            'short_name',
            'country',
            'logo',
        ]


class MatchSerializer(serializers.ModelSerializer):
    home_team = TeamSerializer(read_only=True)
    away_team = TeamSerializer(read_only=True)

    class Meta:
        model = Match
        fields = [
            'id',
            'title',
            'home_team',
            'away_team',
            'format',
            'status',
            'venue',
            'start_time',
        ]


class InningsSerializer(serializers.ModelSerializer):
    batting_team = TeamSerializer(read_only=True)
    bowling_team = TeamSerializer(read_only=True)
    overs_display = serializers.ReadOnlyField()
    run_rate = serializers.ReadOnlyField()

    class Meta:
        model = Innings
        fields = [
            'id',
            'match',
            'batting_team',
            'bowling_team',
            'innings_number',
            'total_runs',
            'total_wickets',
            'legal_balls',
            'overs_display',
            'run_rate',
            'status',
        ]


class BallDeliverySerializer(serializers.ModelSerializer):
    total_runs = serializers.ReadOnlyField()

    class Meta:
        model = BallDelivery
        fields = [
            'id',
            'match',
            'innings',
            'seq',
            'batter_name',
            'bowler_name',
            'over_number',
            'batter_runs',
            'extras',
            'extra_type',
            'total_runs',
            'is_legal',
            'is_wicket',
            'wicket_type',
            'commentary',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']
