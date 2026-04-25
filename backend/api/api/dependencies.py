import os
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker

redis_client = None


class InMemoryDB:
    def __init__(self):
        self.alerts = []
        self.incidents = []
        self.resources = []
        self.users = []
        self._next_id = 1
    
    def add(self, item):
        item["id"] = self._next_id
        self._next_id += 1
        return item
    
    def get(self, collection, id):
        return next((item for item in collection if item.get("id") == id), None)
    
    def list(self, collection, **filters):
        results = collection
        for key, value in filters.items():
            if value:
                results = [r for r in results if r.get(key) == value]
        return results
    
    def update(self, collection, id, data):
        for item in collection:
            if item.get("id") == id:
                item.update(data)
                return item
        return None
    
    def delete(self, collection, id):
        for i, item in enumerate(collection):
            if item.get("id") == id:
                collection.pop(i)
                return True
        return False


db = InMemoryDB()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/users/auth/login")


async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        from jose import jwt
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except Exception:
        raise credentials_exception
    
    from api.models import User
    user_data = db.get(db.users, int(user_id))
    if not user_data:
        user_data = {"id": 1, "username": "admin", "role": "admin", "is_active": True}
        db.users.append(user_data)
    return type('User', (), user_data)()


async def get_current_active_user(current_user = Depends(get_current_user)):
    return current_user