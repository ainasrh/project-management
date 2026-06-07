from fastapi import Query
from pydantic import BaseModel


class PaginationParams(BaseModel):
    page: int
    size: int


def get_pagination(
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=100),
):
    return PaginationParams(
        page=page,
        size=size
    )