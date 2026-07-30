from django.contrib.auth import password_validation
from rest_framework import serializers

from .models import CustomUser


def _validate_categories(value):
    from news.models import Category

    valid_categories = {choice.value for choice in Category}
    invalid = set(value) - valid_categories
    if invalid:
        raise serializers.ValidationError(f'Unknown categories: {", ".join(sorted(invalid))}')
    return value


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
        # Normalize case so "John@x.com" and "john@x.com" are the same
        # account - login does a case-sensitive lookup, so without this a
        # user could register with one casing and be unable to log back in
        # with another.
        value = value.lower()
        if len(value) > 150:
            # username = email (see create()) and AbstractUser.username is
            # capped at 150 chars, tighter than EmailField's 254 - without
            # this check a long-but-valid email crashes at the DB layer
            # instead of failing validation cleanly.
            raise serializers.ValidationError('Email addresses longer than 150 characters are not supported.')
        if CustomUser.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def validate_preferred_categories(self, value):
        return _validate_categories(value)

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password2': 'Passwords do not match.'})
        # Pass an unsaved user with the submitted profile fields so
        # UserAttributeSimilarityValidator actually compares the password
        # against them, instead of silently no-op'ing.
        unsaved_user = CustomUser(
            email=attrs['email'], first_name=attrs.get('first_name', ''), last_name=attrs.get('last_name', ''),
        )
        password_validation.validate_password(attrs['password'], user=unsaved_user)
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        user = CustomUser(username=validated_data['email'], **validated_data)
        user.set_password(password)
        user.save()
        return user


class UpdatePreferencesSerializer(serializers.Serializer):
    preferred_categories = serializers.ListField(child=serializers.CharField())

    def validate_preferred_categories(self, value):
        return _validate_categories(value)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    remember = serializers.BooleanField(required=False, default=False)
