from django.contrib.auth import password_validation
from rest_framework import serializers

from .models import CustomUser


class UserSerializer(serializers.ModelSerializer):
    is_vip = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = ['id', 'email', 'first_name', 'last_name', 'role', 'is_vip', 'preferred_categories']
        read_only_fields = fields

    def get_is_vip(self, obj):
        return obj.is_vip()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    password2 = serializers.CharField(write_only=True, trim_whitespace=False)
    preferred_categories = serializers.ListField(
        child=serializers.CharField(), required=False, default=list,
    )

    class Meta:
        model = CustomUser
        fields = ['email', 'first_name', 'last_name', 'password', 'password2', 'preferred_categories']

    def validate_email(self, value):
        if CustomUser.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def validate_preferred_categories(self, value):
        from news.models import Category

        valid_categories = {choice.value for choice in Category}
        invalid = set(value) - valid_categories
        if invalid:
            raise serializers.ValidationError(f'Unknown categories: {", ".join(sorted(invalid))}')
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password2': 'Passwords do not match.'})
        password_validation.validate_password(attrs['password'])
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = CustomUser(username=validated_data['email'], **validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    remember = serializers.BooleanField(required=False, default=False)
