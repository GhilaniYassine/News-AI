import pytest
from django.test import RequestFactory
from rest_framework.test import APIClient

from .models import CustomUser
from .permissions import IsVIP


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def register_payload():
    return {
        'email': 'newuser@example.com',
        'first_name': 'New',
        'last_name': 'User',
        'password': 'S0meStrongPass!',
        'password2': 'S0meStrongPass!',
    }


@pytest.mark.django_db
class TestRegister:
    def test_register_creates_user_with_email_as_username(self, api_client, register_payload):
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 201
        assert response.data['email'] == 'newuser@example.com'
        assert response.data['role'] == 'visitor'
        assert response.data['is_vip'] is False

        user = CustomUser.objects.get(email='newuser@example.com')
        assert user.username == 'newuser@example.com'
        assert user.check_password('S0meStrongPass!')

    def test_register_duplicate_email_rejected(self, api_client, register_payload):
        api_client.post('/api/auth/register/', register_payload, format='json')
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 400
        assert 'email' in response.data

    def test_register_password_mismatch_rejected(self, api_client, register_payload):
        register_payload['password2'] = 'SomethingElse!'
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 400
        assert 'password2' in response.data

    def test_register_weak_password_rejected(self, api_client, register_payload):
        register_payload['password'] = 'password'
        register_payload['password2'] = 'password'
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 400

    def test_register_stores_preferred_categories(self, api_client, register_payload):
        register_payload['preferred_categories'] = ['Tech', 'Science']
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 201
        assert response.data['preferred_categories'] == ['Tech', 'Science']

    def test_register_defaults_preferred_categories_to_empty(self, api_client, register_payload):
        response = api_client.post('/api/auth/register/', register_payload, format='json')
        assert response.data['preferred_categories'] == []

    def test_register_rejects_unknown_category(self, api_client, register_payload):
        register_payload['preferred_categories'] = ['NotARealCategory']
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 400
        assert 'preferred_categories' in response.data

    def test_register_normalizes_email_case(self, api_client, register_payload):
        register_payload['email'] = 'MixedCase@Example.com'
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 201
        assert response.data['email'] == 'mixedcase@example.com'
        assert CustomUser.objects.get(pk=response.data['id']).username == 'mixedcase@example.com'

    def test_register_rejects_email_over_150_chars(self, api_client, register_payload):
        # username = email, and AbstractUser.username caps at 150 chars even
        # though EmailField allows up to 254 - without validation this used
        # to crash with a raw 500 at the DB layer instead of a clean 400.
        register_payload['email'] = f'{"a" * 145}@x.com'  # 154 chars total
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 400
        assert 'email' in response.data

    def test_register_password_similar_to_email_rejected(self, api_client, register_payload):
        register_payload['email'] = 'similarpass@example.com'
        register_payload['password'] = 'similarpass'
        register_payload['password2'] = 'similarpass'
        response = api_client.post('/api/auth/register/', register_payload, format='json')

        assert response.status_code == 400
        assert 'similar' in str(response.data).lower()


@pytest.mark.django_db
class TestLoginLogoutMe:
    def _create_user(self, email='login@example.com', password='S0meStrongPass!', role='visitor'):
        user = CustomUser.objects.create_user(
            username=email, email=email, password=password, role=role,
        )
        return user

    def test_login_success(self, api_client):
        self._create_user()
        response = api_client.post(
            '/api/auth/login/', {'email': 'login@example.com', 'password': 'S0meStrongPass!'}, format='json',
        )

        assert response.status_code == 200
        assert response.data['email'] == 'login@example.com'

    def test_login_wrong_password_rejected(self, api_client):
        self._create_user()
        response = api_client.post(
            '/api/auth/login/', {'email': 'login@example.com', 'password': 'wrong'}, format='json',
        )

        assert response.status_code == 401

    def test_me_requires_authentication(self, api_client):
        response = api_client.get('/api/auth/me/')
        assert response.status_code in (401, 403)

    def test_me_returns_current_user_after_login(self, api_client):
        self._create_user()
        api_client.post(
            '/api/auth/login/', {'email': 'login@example.com', 'password': 'S0meStrongPass!'}, format='json',
        )
        response = api_client.get('/api/auth/me/')

        assert response.status_code == 200
        assert response.data['email'] == 'login@example.com'

    def test_logout_clears_session(self, api_client):
        self._create_user()
        api_client.post(
            '/api/auth/login/', {'email': 'login@example.com', 'password': 'S0meStrongPass!'}, format='json',
        )
        logout_response = api_client.post('/api/auth/logout/')
        assert logout_response.status_code == 204

        me_response = api_client.get('/api/auth/me/')
        assert me_response.status_code in (401, 403)

    def test_remember_me_false_expires_at_browser_close(self, api_client):
        self._create_user()
        api_client.post(
            '/api/auth/login/',
            {'email': 'login@example.com', 'password': 'S0meStrongPass!', 'remember': False},
            format='json',
        )
        assert api_client.session.get_expire_at_browser_close() is True

    def test_remember_me_true_persists_session(self, api_client):
        self._create_user()
        api_client.post(
            '/api/auth/login/',
            {'email': 'login@example.com', 'password': 'S0meStrongPass!', 'remember': True},
            format='json',
        )
        assert api_client.session.get_expire_at_browser_close() is False
        assert api_client.session.get_expiry_age() == 30 * 24 * 60 * 60

    def test_login_case_insensitive_email(self, api_client, register_payload):
        # Regression: registration normalizes email to lowercase, so login
        # must too, or a user who registered as "John@x.com" (stored as
        # "john@x.com") couldn't log back in typing it differently.
        register_payload['email'] = 'CaseTest@Example.com'
        api_client.post('/api/auth/register/', register_payload, format='json')

        response = api_client.post(
            '/api/auth/login/',
            {'email': 'casetest@example.com', 'password': register_payload['password']},
            format='json',
        )
        assert response.status_code == 200


@pytest.mark.django_db
class TestCSRFView:
    def test_get_sets_csrf_cookie(self, api_client):
        response = api_client.get('/api/auth/csrf/')

        assert response.status_code == 200
        assert 'csrftoken' in response.cookies


@pytest.mark.django_db
class TestThrottling:
    def test_login_is_throttled_after_quota(self, api_client):
        for _ in range(10):
            response = api_client.post(
                '/api/auth/login/', {'email': 'nobody@example.com', 'password': 'wrong'}, format='json',
            )
            assert response.status_code == 401

        throttled = api_client.post(
            '/api/auth/login/', {'email': 'nobody@example.com', 'password': 'wrong'}, format='json',
        )
        assert throttled.status_code == 429


@pytest.mark.django_db
class TestUpdatePreferences:
    def _login(self, api_client, email='prefs@example.com', password='S0meStrongPass!'):
        CustomUser.objects.create_user(username=email, email=email, password=password)
        api_client.post('/api/auth/login/', {'email': email, 'password': password}, format='json')

    def test_patch_updates_preferred_categories(self, api_client):
        self._login(api_client)
        response = api_client.patch('/api/auth/me/', {'preferred_categories': ['World', 'Science']}, format='json')

        assert response.status_code == 200
        assert response.data['preferred_categories'] == ['World', 'Science']
        assert api_client.get('/api/auth/me/').data['preferred_categories'] == ['World', 'Science']

    def test_patch_rejects_invalid_category(self, api_client):
        self._login(api_client)
        response = api_client.patch('/api/auth/me/', {'preferred_categories': ['NotReal']}, format='json')

        assert response.status_code == 400

    def test_patch_requires_authentication(self, api_client):
        response = api_client.patch('/api/auth/me/', {'preferred_categories': ['Tech']}, format='json')
        assert response.status_code in (401, 403)


@pytest.mark.django_db
class TestIsVIPPermission:
    def test_visitor_denied(self):
        user = CustomUser.objects.create_user(username='v@example.com', email='v@example.com', role='visitor')
        request = RequestFactory().get('/')
        request.user = user

        assert IsVIP().has_permission(request, None) is False

    def test_vip_allowed(self):
        user = CustomUser.objects.create_user(username='vip@example.com', email='vip@example.com', role='vip')
        request = RequestFactory().get('/')
        request.user = user

        assert IsVIP().has_permission(request, None) is True

    def test_staff_allowed_regardless_of_role(self):
        user = CustomUser.objects.create_user(
            username='staff@example.com', email='staff@example.com', role='visitor', is_staff=True,
        )
        request = RequestFactory().get('/')
        request.user = user

        assert IsVIP().has_permission(request, None) is True

    def test_anonymous_denied(self):
        from django.contrib.auth.models import AnonymousUser

        request = RequestFactory().get('/')
        request.user = AnonymousUser()

        assert IsVIP().has_permission(request, None) is False
