"""
Design Patterns Module

Distinguished engineering patterns for the backend.
"""

from .circuit_breaker import CircuitBreaker, CircuitState, CircuitBreakerOpenError

__all__ = [
    'CircuitBreaker',
    'CircuitState',
    'CircuitBreakerOpenError',
]
