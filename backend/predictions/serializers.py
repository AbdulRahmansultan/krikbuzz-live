
from rest_framework import serializers

from .models import Prediction


class PredictionSerializer(serializers.ModelSerializer):

    class Meta:
        model = Prediction

        fields = [
            'id',
            'match',
            'innings',
            'over_number',
            'bucket',
            'points',
            'is_scored',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'match',
            'points',
            'is_scored',
            'created_at',
        ]

    def validate_over_number(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Over number must be at least 1."
            )

        return value

    def validate(self, data):
        innings = data.get('innings')

        if innings and innings.match_id != self.context['match'].id:
            raise serializers.ValidationError(
                "This innings does not belong to the selected match."
            )

        return data
