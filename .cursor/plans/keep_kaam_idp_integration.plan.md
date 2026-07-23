---
name: Keep Kaam IdP Integration
overview:
  Phase 1 integrates Keep Kaam as the identity source for ATS staff users only. Login requires the user in Keep Kaam
  and a pre-provisioned Staff row in ATS; no auto-create on sign-in. Failures return user not found.
todos:
  - id: keep-kaam-api-key
    content: Implement environment-based API key authentication in Keep Kaam
    status: pending
  - id: create-staff-models
    content: Create new staff app with Staff and Role models
    status: pending
  - id: keep-calm-client
    content: Build Keep Kaam user client (Google login + optional user API via API key)
    status: pending
  - id: staff-auth-service
    content: Implement staff authentication service logic
    status: pending
  - id: staff-api-endpoints
    content: Create staff API endpoints (login, me, refresh, logout)
    status: pending
  - id: staff-jwt-auth
    content: Implement custom JWT authentication for staff
    status: pending
  - id: staff-permissions
    content: Build role-based permission system for staff
    status: pending
  - id: staff-admin
    content: Create Django admin interface for staff management
    status: pending
  - id: frontend-staff-auth
    content: Update frontend with Keep Kaam authentication flow
    status: pending
  - id: tests
    content: Write comprehensive tests for staff authentication
    status: pending
  - id: documentation
    content: Update API documentation and deployment guides
    status: pending
isProject: false
---

# Keep Kaam as Identity Provider for ATS Staff (Users Only)

## Scope — this phase

**In scope**

- Staff identity from Keep Kaam `users` only
- Login: ATS forwards Google access token → `POST /api/v1/users/login/google/`
- **Keep Kaam must recognize the employee** (pre-provisioned in Keep Kaam). If not → login fails with a clear **user not found** (or equivalent) error; ATS does not proceed.
- **ATS does not create `Staff` on login.** ATS looks up an existing local `Staff` row (by `keep_kaam_user_id` from the Keep Kaam response). If no row → **user not found**; no session.
- `Staff` rows are created only via ATS admin (or a separate provisioning flow), not at sign-in.
- Local `Staff` keyed by `keep_kaam_user_id` + cached email/name (updated on successful login when row exists)
- ATS JWT session (cookies), roles/permissions in ATS
- Env-based API key (`API_KEY_ATS` / `KEEP_KAAM_API_KEY`) for **user** calls only:
  - `GET /api/v1/users/{id}/` (optional; refresh minimal user fields from Keep Kaam via API key or JWT)
- Candidates: unchanged (ATS Google OAuth + `User` table)

**Out of scope (defer)**

- Job Card, leaves, projects, assets, reimbursements, or any non-`users` Keep Kaam API
- Webhooks, nightly HR sync jobs, mirroring full Keep Kaam profile in ATS
- Multiple service API keys or DB-backed key management

## Current State

### ATS Authentication

- Single `User` model for both staff and candidates
- Google OAuth with separate client IDs for staff/candidate portals
- JWT with HTTP-only cookies and `active_jti` single-session enforcement
- Staff pre-provisioned via admin, candidates self-register
- Roles managed via Django Groups
- Domain restriction: cogentlabs.co for staff

### Keep Kaam Authentication

- `User` model representing employees with rich HR data
- Google OAuth at `/api/v1/users/login/google/`
- JWT tokens (non-HTTP-only)
- HR pre-provisioning required
- Role-based permissions

## Architecture Overview

### Authentication Flows

**Two distinct authentication mechanisms:**

1. **User Login Flow (Pass-through)**: Staff authenticates via Keep Kaam's Google OAuth
2. **Service-to-Service Flow (API Key)**: ATS calls Keep Kaam **user** APIs only (not Job Card or other modules)

```mermaid
flowchart TB
    subgraph ATS[ATS System]
        StaffUI[Staff Portal]
        CandUI[Candidate Portal]
        ATSAPI[ATS API]
        StaffModel[Staff Model]
        CandModel[User Model - Candidates]
        KCClient[Keep Kaam Client]
    end

    subgraph KeepKaam[Keep Kaam System]
        KCAPI[Keep Kaam API]
        KCUser[User - Employees]
        APIKeyAuth[API Key Auth]
        GoogleAuth[Google OAuth]
    end

    StaffUI -->|1. Google OAuth| KeepKaam
    GoogleAuth -->|2. JWT + user data| StaffUI
    StaffUI -->|3. Verify + get user| ATSAPI
    ATSAPI -->|4. Lookup Staff only| StaffModel
    StaffModel -.->|keep_kaam_user_id| KCUser
    ATSAPI -->|5. ATS JWT session| StaffUI

    ATSAPI -->|API Key| KCClient
    KCClient -->|GET user| APIKeyAuth
    APIKeyAuth --> KCUser

    CandUI -->|Direct Google OAuth| ATSAPI
    ATSAPI --> CandModel
```

### Staff login rules (this phase)

```mermaid
sequenceDiagram
    participant UI as Staff UI
    participant ATS as ATS API
    participant KK as Keep Kaam

    UI->>ATS: POST auth/google access_token
    ATS->>KK: login/google
    alt Not in Keep Kaam
        KK-->>ATS: 4xx user not found
        ATS-->>UI: 401 user not found
    else Keep Kaam OK
        KK-->>ATS: user id email names
        ATS->>ATS: Staff.objects.get keep_kaam_user_id
        alt No Staff row in ATS
            ATS-->>UI: 404 user not found
        else Staff exists and active
            ATS->>ATS: optional sync email/name
            ATS-->>UI: 200 + ATS session cookies
        end
    end
```

### Login failure responses

| Failure | Source | ATS response (example) |
|---------|--------|-------------------------|
| Not pre-provisioned in Keep Kaam | Keep Kaam | `401` — user not found |
| No matching `Staff` in ATS | ATS DB | `404` — user not found |
| `Staff.status != active` | ATS | `403` — account inactive |

### Authentication comparison

| Purpose | Method | When Used | Credentials |
|---------|--------|-----------|-------------|
| **Staff Login** | Pass-through Google token | Every staff sign-in | User's Google OAuth token |
| **Refresh user fields** | API Key or JWT | Optional; sync email/name from Keep Kaam | `X-API-Key` or Keep Kaam JWT |

## Implementation Plan

### Phase 0: Keep Kaam API Key Authentication

**Repository**: `/Users/app/Desktop/keep-kaam-backend`

Add simple environment-based API key authentication so ATS can call **Keep Kaam user endpoints** (not other apps).

#### API Key Authentication Class

**File**: `keep_kaam/core/authentication.py` (new file)

```python
from rest_framework import authentication
from rest_framework import exceptions
from django.conf import settings

class APIKeyAuthentication(authentication.BaseAuthentication):
    """
    Simple API Key authentication for service-to-service calls
    Validates against API_KEY_ATS from environment
    Header: X-API-Key: <api_key>
    """
    keyword = 'X-API-Key'
    
    def authenticate(self, request):
        api_key = request.META.get('HTTP_X_API_KEY')
        
        if not api_key:
            return None
        
        # Check against environment variable
        expected_key = getattr(settings, 'API_KEY_ATS', None)
        
        if not expected_key:
            raise exceptions.AuthenticationFailed('API key authentication not configured')
        
        if api_key != expected_key:
            raise exceptions.AuthenticationFailed('Invalid API key')
        
        # Return None for user (service authentication)
        # Return True as auth token to indicate API key auth
        return (None, True)
    
    def authenticate_header(self, request):
        return self.keyword
```

#### Service Permission Classes

**File**: `keep_kaam/core/permissions.py` (add to existing)

```python
from rest_framework.permissions import BasePermission

class IsServiceAPIKey(BasePermission):
    """
    Permission class that allows only API key authenticated requests
    """
    def has_permission(self, request, view):
        # Check if authenticated via API key (auth will be True)
        return request.auth is True

class IsAuthenticatedOrAPIKey(BasePermission):
    """
    Allow either JWT authenticated users or API key authentication
    """
    def has_permission(self, request, view):
        # JWT auth: request.user exists and is authenticated
        # API key auth: request.auth is True
        return (request.user and request.user.is_authenticated) or request.auth is True
```

#### User Endpoints with API Key Support

**File**: `keep_kaam/users/api/v1/views.py` (update `UserRetrieveUpdateAPIView`)

Allow **GET** `/api/v1/users/{id}/` with JWT (HR) or `X-API-Key` (ATS service). PATCH/PUT remain JWT + HR/admin only.

```python
from keep_kaam.core.authentication import APIKeyAuthentication
from keep_kaam.core.permissions import IsAuthenticatedOrAPIKey
from rest_framework_simplejwt.authentication import JWTAuthentication

class UserRetrieveUpdateAPIView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_authenticators(self):
        if self.request.method == "GET":
            return [JWTAuthentication(), APIKeyAuthentication()]
        return super().get_authenticators()

    def get_permissions(self):
        if self.request.method == "GET":
            return [IsAuthenticatedOrAPIKey()]
        return [IsAuthenticated(), IsHROrAdmin()]

    def get_queryset(self):
        return User.objects.select_related("reporting_manager")
```

#### Environment Configuration

**File**: `keep_kaam/config/settings/base.py` (update)

```python
from decouple import config

# API Key for ATS service authentication
API_KEY_ATS = config('API_KEY_ATS', default=None)
```

**File**: `keep_kaam/.env` (add)

```bash
# Generate with: python -c "import secrets; print(secrets.token_urlsafe(48))"
API_KEY_ATS=your_generated_secret_key_here_64_chars_minimum
```

#### Setup Steps for Keep Kaam

1. Generate a secure API key:
   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```

2. Add to Keep Kaam `.env`:
   ```bash
   API_KEY_ATS=<generated_key>
   ```

3. Provide the same key to ATS team securely (for `KEEP_KAAM_API_KEY`)

4. Test API key authentication:
   ```bash
   curl -H "X-API-Key: <your_key>" \
        https://keep-kaam-api.example.com/api/v1/users/1/
   ```

### Phase 1: Database Schema Changes (ATS)

Create new `Staff` model separate from `User`:

**File**: `cogentats/staff/models.py` (new app)

```python
class Staff(models.Model):
    keep_kaam_user_id = models.IntegerField(unique=True, db_index=True)
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=150)
    last_name = models.CharField(max_length=150)

    ats_role = models.ForeignKey('Role', on_delete=models.PROTECT)
    status = models.CharField(
        max_length=20,
        choices=[('active', 'Active'), ('inactive', 'Inactive')],
        default='active'
    )

    active_jti = models.CharField(max_length=255, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'staff'
```

**File**: `cogentats/staff/models.py`

```python
class Role(models.Model):
    """ATS-specific roles for staff members"""
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    permissions = models.JSONField(default=dict)

    class Meta:
        db_table = 'roles'
```

**Migration strategy**:

- Create new `staff` app alongside `users`
- Run migrations to create new tables
- No data migration needed (fresh start per requirements)

### Phase 2: Keep Kaam User Client (ATS)

**File**: `cogentats/staff/integrations/keep_kaam_client.py`

Implement **only** user-related calls. Do not add Job Card or other Keep Kaam modules in this phase.

```python
import requests
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


class KeepKaamClient:
    """
    Keep Kaam integration — users only.

    1. Pass-through: Google token → login/google (required for staff sign-in)
    2. API key: GET user (optional helper; not required for MVP login)
    """

    def __init__(self):
        self.base_url = settings.KEEP_KAAM_API_URL
        self.api_key = settings.KEEP_KAAM_API_KEY
        self.timeout = 10

    def _get_api_key_headers(self) -> dict:
        """Get headers for API key authenticated requests"""
        return {
            'X-API-Key': self.api_key,
            'Content-Type': 'application/json'
        }

    def authenticate_with_google(self, access_token: str) -> dict:
        """
        Authenticate staff using Google token (pass-through to Keep Kaam)
        
        This is used during initial staff login flow.
        
        Args:
            access_token: Google OAuth access token from frontend
        
        Returns:
            {
                'access': keep_kaam_jwt_token,
                'refresh': keep_kaam_jwt_token,
                'user': {
                    'id': keep_kaam_user_id,
                    'email': email,
                    'first_name': first_name,
                    'last_name': last_name,
                    'role': keep_kaam_role
                }
            }
        
        Raises:
            requests.HTTPError: If authentication fails
        """
        try:
            response = requests.post(
                f"{self.base_url}/api/v1/users/login/google/",
                json={"access_token": access_token},
                timeout=self.timeout
            )
            response.raise_for_status()
            return response.json()
        except requests.Timeout:
            logger.error("Timeout while authenticating with Keep Kaam")
            raise
        except requests.HTTPError as e:
            logger.error(f"Keep Kaam authentication failed: {e.response.status_code}")
            raise

    def get_user(self, keep_kaam_user_id: int) -> dict:
        """
        Fetch Keep Kaam user record (API key). Use only fields needed in ATS (id, email, names).
        GET /api/v1/users/{id}/
        """
        try:
            response = requests.get(
                f"{self.base_url}/api/v1/users/{keep_kaam_user_id}/",
                headers=self._get_api_key_headers(),
                timeout=self.timeout,
            )
            response.raise_for_status()
            return response.json()
        except requests.Timeout:
            logger.error(f"Timeout fetching user {keep_kaam_user_id} from Keep Kaam")
            raise
        except requests.HTTPError as e:
            logger.error(
                f"Failed to fetch user {keep_kaam_user_id}: {e.response.status_code}"
            )
            raise
```

**MVP path**: `authenticate_with_google` only at login. Wire `get_user` when ATS needs field sync — not required for first ship.

**Configuration**:

Add to `config/settings/base.py`:

```python
# Keep Kaam Integration
KEEP_KAAM_API_URL = config('KEEP_KAAM_API_URL', default='http://localhost:8001')
KEEP_KAAM_API_KEY = config('KEEP_KAAM_API_KEY')  # Required, no default
```

Add to ATS `.env`:

```bash
# Keep Kaam Integration
KEEP_KAAM_API_URL=https://keep-kaam-api.example.com
KEEP_KAAM_API_KEY=same_value_as_keep_kaam_API_KEY_ATS
```

### Phase 3: ATS Staff Authentication Service

**File**: `cogentats/staff/services/staff_auth.py`

```python
from rest_framework.exceptions import NotFound, PermissionDenied

from cogentats.staff.integrations.keep_kaam_client import KeepKaamClient
from cogentats.staff.models import Staff

class StaffNotFoundInATS(NotFound):
    default_detail = "User not found."
    default_code = "user_not_found"


def authenticate_staff_via_keep_kaam(google_access_token: str) -> Staff:
    """
    1. Authenticate with Keep Kaam (users/login/google). If user not in Keep Kaam → propagate error.
    2. Load existing Staff by keep_kaam_user_id. Do not create.
    3. If no Staff row → StaffNotFoundInATS (user not found).
    4. Optionally refresh cached email/name from Keep Kaam payload.
    5. Enforce staff.status == active.
    """
    client = KeepKaamClient()

    kk_response = client.authenticate_with_google(google_access_token)
    kk_user = kk_response["user"]
    keep_kaam_user_id = kk_user["id"]

    try:
        staff = Staff.objects.select_related("ats_role").get(
            keep_kaam_user_id=keep_kaam_user_id
        )
    except Staff.DoesNotExist as exc:
        raise StaffNotFoundInATS() from exc

    staff.email = kk_user["email"]
    staff.first_name = kk_user.get("first_name", staff.first_name)
    staff.last_name = kk_user.get("last_name", staff.last_name)
    staff.save(update_fields=["email", "first_name", "last_name"])

    if staff.status != "active":
        raise PermissionDenied("Staff account is inactive.")

    return staff


def create_staff_session(staff: Staff) -> dict:
    """
    Create ATS JWT tokens for staff
    Returns: {'access': token, 'refresh': token}
    """
    from rest_framework_simplejwt.tokens import RefreshToken

    refresh = RefreshToken()
    refresh['staff_id'] = staff.id
    refresh['keep_kaam_user_id'] = staff.keep_kaam_user_id

    # Store active_jti for single session enforcement
    staff.active_jti = str(refresh.access_token.payload['jti'])
    staff.save(update_fields=['active_jti'])

    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }
```

### Phase 4: API Endpoints for Staff Authentication

**File**: `cogentats/staff/api/v1/views.py`

```python
class StaffGoogleLoginView(APIView):
    """
    Staff login via Keep Calm's Google OAuth

    POST /api/v1/staff/auth/google/
    Body: {"access_token": "google_access_token"}
    """
    permission_classes = [AllowAny]

    def post(self, request):
        access_token = request.data.get('access_token')
        if not access_token:
            return Response(
                {'error': 'access_token required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            staff = authenticate_staff_via_keep_kaam(access_token)
            tokens = create_staff_session(staff)
            response = Response({"staff": StaffSerializer(staff).data})
            set_jwt_cookies(response, tokens["access"], tokens["refresh"])
            return response

        except StaffNotFoundInATS:
            return Response(
                {"error": "User not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        except requests.HTTPError:
            return Response(
                {"error": "User not found."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        except PermissionDenied as exc:
            return Response(
                {"error": str(exc.detail) if hasattr(exc, "detail") else str(exc)},
                status=status.HTTP_403_FORBIDDEN,
            )


class StaffMeView(APIView):
    """GET /api/v1/staff/auth/me/"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        staff = request.staff  # From custom auth
        return Response(StaffSerializer(staff).data)
```

**File**: `cogentats/staff/api/v1/urls.py`

```python
urlpatterns = [
    path('auth/google/', StaffGoogleLoginView.as_view(), name='staff-google-login'),
    path('auth/me/', StaffMeView.as_view(), name='staff-me'),
    path('auth/refresh/', StaffRefreshTokenView.as_view(), name='staff-refresh'),
    path('auth/logout/', StaffLogoutView.as_view(), name='staff-logout'),
]
```

Mount in `config/urls.py`:

```python
path('api/v1/staff/', include('cogentats.staff.api.v1.urls')),
```

### Phase 5: Custom JWT Authentication for Staff

**File**: `cogentats/staff/authentication.py`

```python
class StaffJWTAuthentication(JWTAuthentication):
    """
    JWT authentication that loads Staff instead of User
    Sets request.staff instead of request.user
    """

    def authenticate(self, request):
        # Get token from cookie or header
        token = request.COOKIES.get('access') or self.get_header_token(request)

        if not token:
            return None

        validated_token = self.get_validated_token(token)

        # Get staff_id from token
        staff_id = validated_token.get('staff_id')
        if not staff_id:
            raise AuthenticationFailed('Invalid token for staff')

        try:
            staff = Staff.objects.select_related('ats_role').get(
                id=staff_id,
                status='active'
            )
        except Staff.DoesNotExist:
            raise AuthenticationFailed('Staff not found or inactive')

        # Verify session (active_jti check)
        token_jti = validated_token.get('jti')
        if staff.active_jti != token_jti:
            raise AuthenticationFailed('Session expired or invalid')

        return (staff, validated_token)
```

**Update DRF settings** in `config/settings/base.py`:

```python
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'cogentats.staff.authentication.StaffJWTAuthentication',
        'cogentats.users.authentication.CandidateJWTAuthentication',  # For candidates
    ],
    ...
}
```

### Phase 6: Update Candidate Authentication

Rename/refactor existing authentication to be candidate-specific:

**File**: `cogentats/users/authentication.py` (update)

```python
class CandidateJWTAuthentication(JWTAuthentication):
    """JWT authentication for candidates (existing User model)"""
    # Keep existing CookieJWTAuthentication logic
    # Sets request.user for candidates
```

Keep candidate views/flows unchanged:

- [`cogentats/users/api/v1/views.py`](cogentats/users/api/v1/views.py) - `CandidateGoogleSocialLoginView`
- [`cogentats/users/services/candidate_auth.py`](cogentats/users/services/candidate_auth.py)
- Candidate frontend at [`career-frontend/`](career-frontend/)

### Phase 7: Role & Permission Management

**File**: `cogentats/staff/services/permissions.py`

```python
def get_staff_permissions(staff: Staff) -> set:
    """Get effective permissions for staff from their role"""
    return set(staff.ats_role.permissions.keys())

def staff_has_permission(staff: Staff, permission: str) -> bool:
    """Check if staff has specific permission"""
    return permission in get_staff_permissions(staff)
```

**File**: `cogentats/staff/permissions.py`

```python
class HasStaffPermission(BasePermission):
    """
    DRF permission class for checking staff permissions
    Usage: permission_classes = [HasStaffPermission]
    permission_required = 'can_view_candidates'
    """
    permission_required = None

    def has_permission(self, request, view):
        if not hasattr(request, 'staff'):
            return False

        permission = getattr(view, 'permission_required', self.permission_required)
        if not permission:
            return True  # No specific permission required

        return staff_has_permission(request.staff, permission)
```

### Phase 8: Admin Interface for Staff Management

**Provisioning:** HR creates the employee in Keep Kaam. ATS admin creates a `Staff` row **before** first login (set `keep_kaam_user_id` and `ats_role`). Login never inserts rows.

**File**: `cogentats/staff/admin.py`

```python
@admin.register(Staff)
class StaffAdmin(admin.ModelAdmin):
    list_display = ['email', 'first_name', 'last_name', 'ats_role', 'status', 'created_at']
    list_filter = ['status', 'ats_role', 'created_at']
    search_fields = ['email', 'first_name', 'last_name', 'keep_kaam_user_id']
    readonly_fields = ['keep_kaam_user_id', 'created_at', 'updated_at']

    fieldsets = [
        ('Keep Kaam identity', {
            'fields': ['keep_kaam_user_id', 'email', 'first_name', 'last_name']
        }),
        ('ATS Configuration', {
            'fields': ['ats_role', 'status']
        }),
        ('Metadata', {
            'fields': ['created_at', 'updated_at'],
            'classes': ['collapse']
        }),
    ]

@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ['name', 'description']
    search_fields = ['name']
```

### Phase 9: Frontend Staff Authentication Flow

**File**: `frontend/src/hooks/auth/useStaffKeepCalmSignIn.ts` (new)

```typescript
export const useStaffKeepCalmSignIn = () => {
	const { mutateAsync, isPending, error } = useMutation({
		mutationFn: async (googleAccessToken: string) => {
			// Step 1: Send Google token to ATS backend
			const response = await axiosInstance.post("/api/v1/staff/auth/google/", { access_token: googleAccessToken });
			return response.data;
		},
		onSuccess: () => {
			// Cookies are set by backend
			// Redirect to dashboard or refresh auth state
			queryClient.invalidateQueries({ queryKey: ["staff", "me"] });
		},
	});

	const signIn = useGoogleLogin({
		onSuccess: async tokenResponse => {
			await mutateAsync(tokenResponse.access_token);
		},
		onError: error => {
			console.error("Google sign-in failed:", error);
		},
	});

	return { signIn, isPending, error };
};
```

**File**: `frontend/src/components/auth/StaffLoginButton.tsx` (update)

```typescript
export const StaffLoginButton = () => {
  const { signIn, isPending } = useStaffKeepCalmSignIn();

  return (
    <button
      onClick={() => signIn()}
      disabled={isPending}
      className="google-sign-in-button"
    >
      {isPending ? 'Signing in...' : 'Continue with Google (via Keep Calm)'}
    </button>
  );
};
```

**File**: `frontend/src/data/staff/queries/useStaffMeQuery.ts` (new)

```typescript
export const useStaffMeQuery = () => {
	return useQuery({
		queryKey: ["staff", "me"],
		queryFn: async () => {
			const response = await axiosInstance.get("/api/v1/staff/auth/me/");
			return response.data;
		},
		staleTime: 5 * 60 * 1000, // 5 minutes
	});
};
```

**File**: `frontend/src/types/staff.types.ts` (new)

```typescript
export interface Staff {
	id: number;
	keepCalmUserId: number;
	email: string;
	firstName: string;
	lastName: string;
	atsRole: {
		id: number;
		name: string;
		permissions: Record<string, boolean>;
	};
	status: "active" | "inactive";
}
```

**Update**: [`frontend/src/context/AuthContext.tsx`](frontend/src/context/AuthContext.tsx)

- Replace `useMeQuery` with `useStaffMeQuery`
- Update types from `User` to `Staff`
- On login mutation error (`401` / `404` with `User not found.`), show that message in the staff login UI (no retry loop)

### Phase 10: Environment Configuration

**ATS `.env` additions**:

```bash
# Keep Kaam Integration
KEEP_KAAM_API_URL=https://keep-kaam-api.example.com
KEEP_KAAM_API_KEY=<api_key_from_keep_kaam_admin>
```

**Keep Kaam `.env` additions**:

```bash
# Generate with: python -c "import secrets; print(secrets.token_urlsafe(48))"
API_KEY_ATS=<generated_secure_key_minimum_64_characters>
```

**Keep Kaam Setup Steps**:

1. Generate a secure API key:
   ```bash
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```

2. Add `API_KEY_ATS` to Keep Kaam `.env` file

3. Provide the same key to ATS team securely (they will use it as `KEEP_KAAM_API_KEY`)

4. Test API key authentication:
   ```bash
   curl -H "X-API-Key: <your_key>" \
        https://keep-kaam-api.example.com/api/v1/users/1/
   ```

5. No migrations or admin setup needed!

### Phase 11: Testing & Validation

Create tests for:

1. **Keep Kaam user client** (`cogentats/staff/tests/test_keep_kaam_client.py`)
   - Mock Keep Calm API responses
   - Test authentication success/failure
   - Test timeout handling

2. **Staff Authentication Service** (`cogentats/staff/tests/test_staff_auth.py`)
   - Keep Kaam success + existing Staff → session OK; name/email updated
   - Keep Kaam success + no Staff row → `StaffNotFoundInATS` / 404 user not found
   - Keep Kaam failure → 401 user not found (no Staff created)
   - Inactive Staff → 403

3. **Staff API Views** (`cogentats/staff/tests/test_api.py`)
   - Test Google login endpoint
   - Test staff me endpoint
   - Test session management

4. **Frontend Integration** (manual testing)
   - Test complete login flow
   - Test session persistence
   - Test logout
   - Test session expiry

## Key Files to Create/Modify

### Keep Kaam Backend - New Files

- `keep_kaam/core/authentication.py` - Simple APIKeyAuthentication class (env-based)
- `keep_kaam/core/permissions.py` - Add IsServiceAPIKey, IsAuthenticatedOrAPIKey

### Keep Kaam Backend - Modified Files

- `keep_kaam/users/api/v1/views.py` - API key on `UserRetrieveUpdateAPIView` GET
- `keep_kaam/config/settings/base.py` - Add API_KEY_ATS setting
- `keep_kaam/.env` - Add API_KEY_ATS value

### ATS Backend - New Files

- `cogentats/staff/__init__.py`
- `cogentats/staff/models.py` - Staff and Role models
- `cogentats/staff/admin.py` - Django admin
- `cogentats/staff/integrations/keep_kaam_client.py` - Keep Kaam user client (login + optional user GET)
- `cogentats/staff/services/staff_auth.py` - Authentication logic
- `cogentats/staff/services/permissions.py` - Permission helpers
- `cogentats/staff/authentication.py` - Custom JWT auth
- `cogentats/staff/permissions.py` - DRF permissions
- `cogentats/staff/api/v1/views.py` - Staff API views
- `cogentats/staff/api/v1/serializers.py` - Staff serializers
- `cogentats/staff/api/v1/urls.py` - Staff API URLs

### ATS Backend - Modified Files

- `config/settings/base.py` - Add Keep Kaam config (URL + API key), update auth classes
- `config/urls.py` - Mount staff API
- `cogentats/users/authentication.py` - Rename to CandidateJWTAuthentication

### ATS Frontend - New Files

- `frontend/src/hooks/auth/useStaffKeepCalmSignIn.ts` - Updated to use Keep Kaam
- `frontend/src/data/staff/queries/useStaffMeQuery.ts`
- `frontend/src/types/staff.types.ts`

### ATS Frontend - Modified Files

- `frontend/src/context/AuthContext.tsx` - Use staff queries
- `frontend/src/components/auth/StaffLoginButton.tsx` - Update to new hook

## Migration Path

### Keep Kaam Deployment

1. Generate secure API key: `python -c "import secrets; print(secrets.token_urlsafe(48))"`
2. Add `API_KEY_ATS` to Keep Kaam `.env` file
3. Deploy API key authentication code (no migrations needed!)
4. Test API key with curl request
5. Provide API key to ATS team securely

### ATS Deployment

Since there are no existing staff users to migrate:

1. Deploy ATS backend changes:
   - Add `KEEP_KAAM_API_KEY` to environment
   - Run migrations to create `staff` and `roles` tables
   - Create default roles via Django admin or data migration
   - **Pre-create `Staff` records** for employees who should access ATS (`keep_kaam_user_id` + role)
2. Deploy ATS frontend changes
3. Test end-to-end staff login flow:
   - Staff member logs in with Google
   - Verify Keep Kaam authentication
   - Verify ATS session creation
   - Optional: test API key against `GET /users/{id}/` (user endpoints only)
4. Monitor logs for errors
5. Deprecate old staff authentication endpoints (keep for rollback period)
6. Remove old staff authentication code after successful transition

## Security Considerations

1. **Keep Kaam Communication**: Use HTTPS for all Keep Kaam API calls
2. **API Key Protection**: 
   - Never commit API key to version control (add to .gitignore)
   - Use environment variables exclusively
   - Generate strong keys (minimum 48 characters): `secrets.token_urlsafe(48)`
   - Rotate keys periodically (update both Keep Kaam and ATS .env files simultaneously)
   - Store securely in production (use secrets manager like AWS Secrets Manager, HashiCorp Vault)
3. **Token Validation**: Keep Kaam validates Google tokens during login; ATS trusts Keep Kaam's response
4. **Service Authentication**: API key only for internal service calls, never exposed to frontend or client
5. **Session Security**: ATS maintains HTTP-only cookies for its own sessions
6. **Single Session**: `active_jti` prevents multiple concurrent sessions per staff
7. **Staff Status**: Check staff `status=active` on every authenticated request
8. **Error Messages**: Don't leak sensitive info in authentication errors (generic "Invalid API key")
9. **Rate Limiting**: Consider rate limiting on Keep Kaam API key endpoints to prevent abuse
10. **Audit Logging**: Log service-to-service calls for security audits (log caller, endpoint, timestamp)

## Rollback Strategy

If issues occur:

1. Keep old `users.User` staff authentication code initially (mark deprecated)
2. Feature flag to switch between old/new staff auth
3. Database rollback: New `staff` table can be dropped without affecting `users`
4. Frontend rollback: Revert to old auth hooks

## Future Enhancements

- **Webhook from Keep Kaam to ATS**: Notify when employee status changes
- **Periodic sync job**: Batch update staff info from Keep Kaam nightly
- **Database-backed API keys**: If multiple services need access, upgrade to APIKey model with tracking
- **Automated key rotation**: Script to rotate API keys with zero-downtime (update Keep Kaam, then ATS)
- **Audit log**: Log all staff actions in ATS with Keep Kaam user ID
- **Role-based UI rendering**: Show/hide features based on permissions
- **Permission-based API guards**: Decorator for checking specific permissions
- **Keep Kaam SSO**: Extend to other company applications
- **Job Card / other Keep Kaam modules**: Separate integration after users are stable
- **Real-time verification**: Check staff status on sensitive operations
- **Enhanced error handling**: Retry logic with exponential backoff for Keep Kaam calls
- **API key monitoring**: Alert if API key is used from unexpected IP addresses
