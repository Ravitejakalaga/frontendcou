from fastapi import FastAPI, HTTPException, Depends, Response, Cookie, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from supabase import create_client, Client
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict
import os
from dotenv import load_dotenv
import datetime
import jwt
import bcrypt
from datetime import datetime, timedelta
import httpx
import secrets

# Load environment variables
load_dotenv()

# JWT Settings
JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key")  # Change in production
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Cookie settings
COOKIE_NAME = "session"
COOKIE_SECURE = os.getenv("ENVIRONMENT", "development") != "development"  # Secure in all envs except development
COOKIE_SAMESITE = "lax"  # Use lax for better security while allowing OAuth flows
COOKIE_DOMAIN = os.getenv("COOKIE_DOMAIN", None)  # Set in production
COOKIE_PATH = "/"
COOKIE_HTTPONLY = True

# GitHub OAuth settings
GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET")
GITHUB_REDIRECT_URI = os.getenv("GITHUB_REDIRECT_URI", "http://localhost:3000/auth/callback/github")

# Add Facebook OAuth settings
FACEBOOK_APP_ID = os.getenv("NEXT_PUBLIC_FACEBOOK_APP_ID")
FACEBOOK_APP_SECRET = os.getenv("FACEBOOK_APP_SECRET")

# Initialize FastAPI app
app = FastAPI(
    title="Theai.cloud API",
    description="API for Theai.cloud onboarding system",
    version="1.0.0"
)

# CORS configuration
origins = [
    "http://localhost:3000",
    "http://localhost:8000",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8000",
    "https://theai.cloud",
    "https://*.theai.cloud",
    os.getenv("FRONTEND_URL", "http://localhost:3000")  # Add configured frontend URL
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["Set-Cookie"],
    max_age=3600
)

# Add middleware to handle preflight requests and cookies
@app.middleware("http")
async def add_cors_and_cookie_headers(request, call_next):
    response = await call_next(request)
    origin = request.headers.get("Origin")
    
    if origin:  # Only process CORS headers if Origin is present
        if origin in origins:
            response.headers["Access-Control-Allow-Origin"] = origin
        else:
            # Check for wildcard matches
            for allowed_origin in origins:
                if allowed_origin.startswith("https://*.") and origin.startswith(allowed_origin.replace("*.", "")):
                    response.headers["Access-Control-Allow-Origin"] = origin
                    break
        
        response.headers["Access-Control-Allow-Credentials"] = "true"
        
        if request.method == "OPTIONS":
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS, PATCH"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Requested-With"
            response.headers["Access-Control-Expose-Headers"] = "Set-Cookie"
            response.headers["Access-Control-Max-Age"] = "3600"
    
    return response

# Initialize Supabase client
if not os.getenv("SUPABASE_URL") or not os.getenv("SUPABASE_SERVICE_KEY"):
    raise ValueError("Missing required environment variables: SUPABASE_URL or SUPABASE_SERVICE_KEY")

try:
    supabase: Client = create_client(
        os.getenv("SUPABASE_URL"),
        os.getenv("SUPABASE_SERVICE_KEY")
    )
except Exception as e:
    raise ValueError(f"Failed to initialize Supabase client: {str(e)}")

# Add password_hash column if it doesn't exist
try:
    supabase.rpc('add_password_hash_column').execute()
except Exception as e:
    print(f"Note: Password hash column might already exist: {str(e)}")

# Models
class LearnerPreference(BaseModel):
    user_id: str  # This will now be provider_user_id from login_users
    category: str
    years_experience: str
    role_name: str
    purpose: str
    coding_preference: str

class LearnerTargetRole(BaseModel):
    learner_preference_id: str
    target_role: str
    is_guided_path: bool
    selected_skills: List[str]

class InstructorPreference(BaseModel):
    user_id: str  # This will now be provider_user_id from login_users
    category: str
    years_experience: str
    role_name: str
    teaching_mode: str
    expertise_type: str

class InstructorTargetRole(BaseModel):
    instructor_preference_id: str
    role_type: Dict[str, str]
    selected_skills: List[str]

class InstructorInterests(BaseModel):
    instructor_preference_id: str
    interests: List[str]

class InstructorComplete(BaseModel):
    instructor_preference_id: str
    interests: List[str]
    chat_message: str

# Auth Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    username: Optional[str] = None
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    username: Optional[str]
    full_name: Optional[str]
    avatar_url: Optional[str]
    provider: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class GitHubAuthRequest(BaseModel):
    redirect_uri: str
    state: str

class GitHubCallbackRequest(BaseModel):
    code: str
    access_token: Optional[str] = None
    userData: Optional[dict] = None

    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            dict: lambda v: v
        }

# Auth Helper Functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

async def get_current_user(session: Optional[str] = Cookie(None)):
    if not session:
        raise HTTPException(
            status_code=401, 
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"}
        )
    try:
        payload = jwt.decode(session, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(
                status_code=401, 
                detail="Invalid authentication token",
                headers={"WWW-Authenticate": "Bearer"}
            )
        return email
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401, 
            detail="Token has expired",
            headers={"WWW-Authenticate": "Bearer"}
        )
    except jwt.JWTError:
        raise HTTPException(
            status_code=401, 
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"}
        )

# Helper function to verify user exists
async def verify_user_exists(user_id: str) -> bool:
    try:
        print(f"Verifying user existence for ID: {user_id}")
        result = supabase.table("login_users").select("provider_user_id").eq("provider_user_id", user_id).execute()
        print(f"User verification result: {result.data}")
        return bool(result.data)
    except Exception as e:
        print(f"Error verifying user: {str(e)}")
        print(f"Error details: {e.__class__.__name__}")
        return False

# Student/Learner Routes
@app.post("/api/students/profile")
async def create_student_profile(profile: LearnerPreference):
    try:
        print(f"Creating/updating student profile for user: {profile.user_id}")
        
        # Verify user exists in login_users
        if not await verify_user_exists(profile.user_id):
            print(f"User not found in login_users table: {profile.user_id}")
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )
            
        existing = supabase.table("learners_preferences").select("id").eq("user_id", profile.user_id).execute()
        
        if existing.data:
            print(f"Updating existing profile: {existing.data[0]['id']}")
            data = supabase.table("learners_preferences").update(profile.dict()).eq("user_id", profile.user_id).execute()
        else:
            print("Creating new profile")
            data = supabase.table("learners_preferences").insert(profile.dict()).execute()
        
        if not data.data:
            raise HTTPException(
                status_code=500,
                detail="Database operation completed but no data was returned"
            )
        
        print(f"Profile saved successfully: {data.data[0]}")
        return data.data[0]
    except Exception as e:
        print(f"Error in create_student_profile: {str(e)}")
        print(f"Error details: {e.__class__.__name__}")
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=400,
            detail=f"Failed to save student profile: {str(e)}"
        )

@app.post("/api/students/{profile_id}/target-role")
async def create_student_target_role(profile_id: str, target_role: LearnerTargetRole):
    try:
        print(f"Creating target role for profile: {profile_id}")
        data = supabase.table("learners_target_roles").insert({
            **target_role.dict(),
            "learner_preference_id": profile_id
        }).execute()
        
        if not data.data:
            raise HTTPException(
                status_code=500,
                detail="Database operation completed but no data was returned"
            )
        
        print(f"Target role saved successfully: {data.data[0]}")
        return data.data[0]
    except Exception as e:
        print(f"Error in create_student_target_role: {str(e)}")
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=400,
            detail=f"Failed to save target role: {str(e)}"
        )

# Instructor Routes
@app.post("/api/instructors/profile")
async def create_instructor_profile(profile: InstructorPreference):
    try:
        print(f"Creating/updating instructor profile for user: {profile.user_id}")
        existing = supabase.table("instructors_preferences").select("id").eq("user_id", profile.user_id).execute()
        
        if existing.data:
            print(f"Updating existing profile: {existing.data[0]['id']}")
            data = supabase.table("instructors_preferences").update(profile.dict()).eq("user_id", profile.user_id).execute()
        else:
            print("Creating new profile")
            data = supabase.table("instructors_preferences").insert(profile.dict()).execute()
        
        if not data.data:
            raise HTTPException(
                status_code=500,
                detail="Database operation completed but no data was returned"
            )
        
        print(f"Profile saved successfully: {data.data[0]}")
        return data.data[0]
    except Exception as e:
        print(f"Error in create_instructor_profile: {str(e)}")
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=400,
            detail=f"Failed to save instructor profile: {str(e)}"
        )

@app.post("/api/instructors/{profile_id}/target-role")
async def create_instructor_target_role(profile_id: str, target_role: InstructorTargetRole):
    try:
        print(f"Creating target role for profile: {profile_id}")
        data = supabase.table("instructors_target_roles").insert({
            **target_role.dict(),
            "instructor_preference_id": profile_id
        }).execute()
        
        if not data.data:
            raise HTTPException(
                status_code=500,
                detail="Database operation completed but no data was returned"
            )
        
        print(f"Target role saved successfully: {data.data[0]}")
        return data.data[0]
    except Exception as e:
        print(f"Error in create_instructor_target_role: {str(e)}")
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=400,
            detail=f"Failed to save target role: {str(e)}"
        )

@app.patch("/api/instructors/target-role/{profile_id}")
async def update_instructor_target_role(profile_id: str, updates: Dict):
    try:
        print(f"Updating target role for profile: {profile_id}")
        print(f"Updates: {updates}")
        
        if "interests" in updates or "chat_message" in updates:
            # Update preferences table
            data = supabase.table("instructors_preferences").update(updates).eq("id", profile_id).execute()
        else:
            # Update target roles table
            data = supabase.table("instructors_target_roles").update(updates).eq("instructor_preference_id", profile_id).execute()
        
        if not data.data:
            raise HTTPException(
                status_code=500,
                detail="Database operation completed but no data was returned"
            )
        
        print(f"Target role updated successfully: {data.data[0]}")
        return data.data[0]
    except Exception as e:
        print(f"Error in update_instructor_target_role: {str(e)}")
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=400,
            detail=f"Failed to update target role: {str(e)}"
        )

# User Routes
@app.get("/api/users/{numeric_id}/uuid")
async def get_user_uuid(numeric_id: str):
    try:
        # Query the auth.users table to get the UUID
        data = supabase.rpc(
            'get_user_uuid',
            {'user_numeric_id': numeric_id}
        ).execute()
        
        if not data.data:
            raise HTTPException(
                status_code=404,
                detail=f"User with ID {numeric_id} not found"
            )
        
        return {"uuid": data.data[0]['id']}
    except Exception as e:
        print(f"Error getting user UUID: {str(e)}")
        raise HTTPException(
            status_code=400,
            detail=f"Failed to get user UUID: {str(e)}"
        )

# Auth Routes
@app.post("/api/auth/register")
async def register(user: UserCreate, response: Response):
    try:
        # Check if user exists
        existing_user = supabase.table("login_users").select("*").eq("email", user.email).execute()
        if existing_user.data:
            raise HTTPException(status_code=400, detail="Email already registered")

        # Hash password
        password_hash = get_password_hash(user.password)

        # Create user entry
        new_user = {
            "email": user.email,
            "provider": "email",  # email provider for regular signup
            "username": user.username or user.email.split('@')[0],
            "full_name": user.full_name,
            "avatar_url": user.avatar_url,
            "provider_user_id": f"email_{datetime.utcnow().timestamp()}",  # unique ID for email provider
            "password_hash": password_hash,  # store password hash
            "last_sign_in": datetime.utcnow().isoformat(),
            "provider_raw_data": {}
        }
        
        result = supabase.table("login_users").insert(new_user).execute()
        
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create user")
        
        # Create session
        access_token = create_access_token({
            "sub": user.email,
            "provider_user_id": new_user["provider_user_id"]
        })
        
        # Use helper function to set cookie
        set_auth_cookie(response, access_token)
        
        user_data = result.data[0]
        return {
            "message": "User created successfully",
            "user": {
                "id": user_data["id"],
                "email": user_data["email"],
                "username": user_data["username"],
                "full_name": user_data["full_name"],
                "avatar_url": user_data["avatar_url"],
                "provider": user_data["provider"]
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/login")
async def login(user_data: UserLogin, response: Response):
    try:
        # Get user
        result = supabase.table("login_users").select("*").eq("email", user_data.email).execute()
        if not result.data:
            raise HTTPException(status_code=400, detail="Incorrect email or password")
        
        user = result.data[0]
        
        # For email provider users, verify password
        if user["provider"] == "email":
            if not user.get("password_hash"):
                raise HTTPException(status_code=400, detail="Account requires social login")
            
            if not verify_password(user_data.password, user["password_hash"]):
                raise HTTPException(status_code=400, detail="Incorrect email or password")
        else:
            raise HTTPException(status_code=400, detail=f"Please login with {user['provider']}")
        
        # Update last sign in
        supabase.table("login_users").update({
            "last_sign_in": datetime.utcnow().isoformat()
        }).eq("id", user["id"]).execute()
        
        # Create session token
        access_token = create_access_token({
            "sub": user["email"],
            "provider_user_id": user["provider_user_id"]
        })
        
        # Use helper function to set cookie
        set_auth_cookie(response, access_token)
        
        return {
            "user": {
                "id": user["id"],
                "email": user["email"],
                "username": user["username"],
                "full_name": user["full_name"],
                "avatar_url": user["avatar_url"],
                "provider": user["provider"]
            }
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/logout")
async def logout(response: Response):
    clear_auth_cookie(response)
    return {"message": "Logged out successfully"}

@app.get("/api/auth/me")
async def get_me(current_user: str = Depends(get_current_user)):
    try:
        result = supabase.table("login_users").select("id,email,username,full_name,avatar_url,provider,provider_user_id").eq("email", current_user).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="User not found")
        return result.data[0]
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/github/authorize")
async def github_authorize(auth_request: GitHubAuthRequest):
    try:
        # Store state for verification (you might want to use Redis or another store in production)
        # For now, we'll rely on the client-side state storage
        
        auth_url = f"https://github.com/login/oauth/authorize"
        params = {
            "client_id": GITHUB_CLIENT_ID,
            "redirect_uri": auth_request.redirect_uri,
            "state": auth_request.state,
            "scope": "user:email"
        }
        
        # Construct the authorization URL
        url = f"{auth_url}?{'&'.join(f'{k}={v}' for k, v in params.items())}"
        
        return {"url": url}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/github/callback")
async def github_callback(callback_data: GitHubCallbackRequest, response: Response):
    try:
        if callback_data.userData:
            # Use provided user data
            github_user = callback_data.userData
            primary_email = github_user.get("email")
            
            print(f"Processing GitHub user data: {github_user}")
            
            if not primary_email:
                raise HTTPException(status_code=400, detail="No email provided in user data")
            
            # Check if user exists
            try:
                existing_user = supabase.table("login_users").select("*").eq("email", primary_email).execute()
                print(f"Existing user query result: {existing_user.data}")
            except Exception as e:
                print(f"Error querying existing user: {str(e)}")
                raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
            
            if existing_user.data:
                user = existing_user.data[0]
                if user["provider"] != "github":
                    raise HTTPException(status_code=400, detail=f"Email already registered with {user['provider']}")
                
                # Update last sign in and user data
                update_data = {
                    "last_sign_in": datetime.utcnow().isoformat(),
                    "provider_raw_data": github_user.get("provider_raw_data", {}),
                    "avatar_url": github_user.get("avatar_url"),
                    "username": github_user.get("username"),
                    "full_name": github_user.get("full_name")
                }
                
                try:
                    print(f"Updating existing user with data: {update_data}")
                    result = supabase.table("login_users").update(update_data).eq("id", user["id"]).execute()
                    if not result.data:
                        raise HTTPException(status_code=500, detail="Failed to update user - no data returned")
                    user = result.data[0]
                except Exception as e:
                    print(f"Error updating user: {str(e)}")
                    raise HTTPException(status_code=500, detail=f"Failed to update user: {str(e)}")
            else:
                # Create new user
                new_user = {
                    "email": primary_email,
                    "provider": "github",
                    "provider_user_id": str(github_user["provider_user_id"]),
                    "username": github_user["username"],
                    "full_name": github_user.get("full_name"),
                    "avatar_url": github_user["avatar_url"],
                    "last_sign_in": datetime.utcnow().isoformat(),
                    "created_at": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat(),
                    "provider_raw_data": github_user.get("provider_raw_data", {})
                }
                
                try:
                    print(f"Creating new user with data: {new_user}")
                    result = supabase.table("login_users").insert(new_user).execute()
                    if not result.data:
                        raise HTTPException(status_code=500, detail="Failed to create user - no data returned")
                    user = result.data[0]
                except Exception as e:
                    print(f"Error creating user: {str(e)}")
                    raise HTTPException(status_code=500, detail=f"Failed to create user: {str(e)}")
            
            # Create session token
            try:
                access_token = create_access_token({
                    "sub": user["email"],
                    "provider_user_id": user["provider_user_id"]
                })
            except Exception as e:
                print(f"Error creating access token: {str(e)}")
                raise HTTPException(status_code=500, detail=f"Failed to create session: {str(e)}")
            
            # Use helper function to set cookie
            set_auth_cookie(response, access_token)
            
            return {
                "user": {
                    "id": user["id"],
                    "email": user["email"],
                    "username": user["username"],
                    "full_name": user["full_name"],
                    "avatar_url": user["avatar_url"],
                    "provider": user["provider"]
                }
            }
        else:
            # Original GitHub OAuth flow
            # Exchange code for access token
            token_url = "https://github.com/login/oauth/access_token"
            async with httpx.AsyncClient() as client:
                token_response = await client.post(
                    token_url,
                    data={
                        "client_id": GITHUB_CLIENT_ID,
                        "client_secret": GITHUB_CLIENT_SECRET,
                        "code": callback_data.code,
                        "redirect_uri": GITHUB_REDIRECT_URI
                    },
                    headers={"Accept": "application/json"}
                )
                
                if token_response.status_code != 200:
                    raise HTTPException(status_code=400, detail="Failed to get access token")
                
                token_data = token_response.json()
                access_token = token_data.get("access_token")
                
                if not access_token:
                    raise HTTPException(status_code=400, detail="No access token received")
                
                # Get user data from GitHub
                user_response = await client.get(
                    "https://api.github.com/user",
                    headers={
                        "Authorization": f"token {access_token}",
                        "Accept": "application/json"
                    }
                )
                
                if user_response.status_code != 200:
                    raise HTTPException(status_code=400, detail="Failed to get user data")
                
                github_user = user_response.json()
                
                # Get user's email
                emails_response = await client.get(
                    "https://api.github.com/user/emails",
                    headers={
                        "Authorization": f"token {access_token}",
                        "Accept": "application/json"
                    }
                )
                
                if emails_response.status_code != 200:
                    raise HTTPException(status_code=400, detail="Failed to get user emails")
                
                emails = emails_response.json()
                primary_email = next((email["email"] for email in emails if email["primary"]), emails[0]["email"])
                
                # Check if user exists
                existing_user = supabase.table("login_users").select("*").eq("email", primary_email).execute()
                
                if existing_user.data:
                    user = existing_user.data[0]
                    if user["provider"] != "github":
                        raise HTTPException(status_code=400, detail=f"Email already registered with {user['provider']}")
                else:
                    # Create new user
                    new_user = {
                        "email": primary_email,
                        "provider": "github",
                        "provider_user_id": str(github_user["id"]),
                        "username": github_user["login"],
                        "full_name": github_user["name"],
                        "avatar_url": github_user["avatar_url"],
                        "last_sign_in": datetime.utcnow().isoformat(),
                        "provider_raw_data": github_user
                    }
                    
                    result = supabase.table("login_users").insert(new_user).execute()
                    user = result.data[0]
                
                # Create session token
                access_token = create_access_token({
                    "sub": user["email"],
                    "provider_user_id": user["provider_user_id"]
                })
                
                # Use helper function to set cookie
                set_auth_cookie(response, access_token)
                
                return {
                    "user": {
                        "id": user["id"],
                        "email": user["email"],
                        "username": user["username"],
                        "full_name": user["full_name"],
                        "avatar_url": user["avatar_url"],
                        "provider": user["provider"]
                    }
                }
                
    except Exception as e:
        print(f"GitHub callback error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/facebook/callback")
async def facebook_callback(request: Request, response: Response):
    try:
        body = await request.json()
        code = body.get('code')
        
        if not code:
            raise HTTPException(status_code=400, detail="No code provided")

        # Exchange code for access token
        token_url = "https://graph.facebook.com/v18.0/oauth/access_token"
        async with httpx.AsyncClient() as client:
            token_response = await client.get(
                token_url,
                params={
                    "client_id": FACEBOOK_APP_ID,
                    "client_secret": FACEBOOK_APP_SECRET,
                    "redirect_uri": f"{os.getenv('NEXT_PUBLIC_APP_URL')}/api/auth/facebook/callback",
                    "code": code
                }
            )
            
            if token_response.status_code != 200:
                raise HTTPException(status_code=400, detail="Failed to get access token")
            
            token_data = token_response.json()
            access_token = token_data.get("access_token")
            
            # Get user data from Facebook
            user_response = await client.get(
                "https://graph.facebook.com/me",
                params={
                    "fields": "id,name,email,picture",
                    "access_token": access_token
                }
            )
            
            if user_response.status_code != 200:
                raise HTTPException(status_code=400, detail="Failed to get user data")
            
            fb_user = user_response.json()
            
            # Check if user exists
            result = supabase.table("login_users").select("*").eq("provider", "facebook").eq("provider_user_id", fb_user["id"]).execute()
            
            if result.data:
                user = result.data[0]
                # Update existing user
                supabase.table("login_users").update({
                    "last_sign_in": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat(),
                }).eq("id", user["id"]).execute()
            else:
                # Create new user
                new_user = {
                    "email": fb_user.get("email"),
                    "provider": "facebook",
                    "provider_user_id": fb_user["id"],
                    "full_name": fb_user["name"],
                    "avatar_url": fb_user.get("picture", {}).get("data", {}).get("url"),
                    "provider_raw_data": fb_user,
                    "last_sign_in": datetime.utcnow().isoformat(),
                    "created_at": datetime.utcnow().isoformat(),
                    "updated_at": datetime.utcnow().isoformat(),
                }
                
                result = supabase.table("login_users").insert(new_user).execute()
                user = result.data[0]
            
            # Create session token
            access_token = create_access_token({
                "sub": user["email"],
                "provider_user_id": user["provider_user_id"]
            })
            
            # Set auth cookie
            set_auth_cookie(response, access_token)
            
            return {
                "user": {
                    "id": user["id"],
                    "email": user["email"],
                    "full_name": user["full_name"],
                    "avatar_url": user["avatar_url"],
                    "provider": user["provider"]
                }
            }
            
    except Exception as e:
        print(f"Facebook callback error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

def set_auth_cookie(response: Response, token: str):
    """Helper function to consistently set auth cookie"""
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=COOKIE_HTTPONLY,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        domain=COOKIE_DOMAIN,
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path=COOKIE_PATH
    )

def clear_auth_cookie(response: Response):
    """Helper function to consistently clear auth cookie"""
    response.delete_cookie(
        key=COOKIE_NAME,
        httponly=COOKIE_HTTPONLY,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        domain=COOKIE_DOMAIN,
        path=COOKIE_PATH
    )

@app.get("/health")
async def health_check():
    """Health check endpoint to verify backend is running and accessible"""
    return {"status": "ok", "message": "Backend is healthy"}

# Auth verification endpoint
@app.post("/api/auth/verify")
async def verify_user(request: Request):
    try:
        body = await request.json()
        user_id = body.get('user_id')
        
        if not user_id:
            raise HTTPException(
                status_code=400,
                detail="User ID is required"
            )
            
        # Check if user exists in login_users
        result = supabase.table("login_users").select("provider_user_id").eq("provider_user_id", user_id).execute()
        
        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )
            
        return {"status": "verified", "user_id": user_id}
    except Exception as e:
        print(f"Error in verify_user: {str(e)}")
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(
            status_code=400,
            detail=f"Failed to verify user: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 