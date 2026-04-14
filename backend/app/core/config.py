from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Shef-Burger API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    SECRET_KEY: str = "super_secret_key_change_in_production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    
    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./fastapi.db"
    
    # r_keeper Config
    RK_HOST: str = "https://185.10.20.30:13665/rk7api/v0/xmlinterface.xml"
    RK_LOGIN: str = "webapi"
    RK_PASSWORD: str = "pass123"
    RK_TABLE_IDENT: str = "1001"
    RK_PAY_TYPE_IDENT: str = "1"
    
    # Admin Credentials
    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD: str = "admin123"

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
