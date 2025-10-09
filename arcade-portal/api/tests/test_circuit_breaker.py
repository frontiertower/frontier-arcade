"""
Circuit Breaker Pattern Tests
"""

import asyncio
import pytest
from unittest.mock import AsyncMock, Mock
from app.patterns.circuit_breaker import (
    CircuitBreaker,
    CircuitState,
    CircuitBreakerOpenError
)


class TestCircuitBreaker:
    """Test Circuit Breaker functionality"""

    @pytest.mark.asyncio
    async def test_successful_call(self):
        """Test successful function call through circuit breaker"""
        cb = CircuitBreaker()

        async def success_func():
            return "success"

        result = await cb.call(success_func)
        assert result == "success"
        assert cb.state == CircuitState.CLOSED

    @pytest.mark.asyncio
    async def test_failed_call(self):
        """Test failed function call"""
        cb = CircuitBreaker()

        async def fail_func():
            raise ValueError("Test error")

        with pytest.raises(ValueError):
            await cb.call(fail_func)

        assert cb.failure_count == 1

    @pytest.mark.asyncio
    async def test_circuit_opens_after_threshold(self):
        """Test circuit opens after failure threshold"""
        cb = CircuitBreaker(failure_threshold=3)

        async def fail_func():
            raise ValueError("Test error")

        # First 2 failures
        for _ in range(2):
            with pytest.raises(ValueError):
                await cb.call(fail_func)

        assert cb.state == CircuitState.CLOSED

        # 3rd failure should open circuit
        with pytest.raises(ValueError):
            await cb.call(fail_func)

        assert cb.state == CircuitState.OPEN

    @pytest.mark.asyncio
    async def test_circuit_open_rejects_calls(self):
        """Test open circuit rejects calls"""
        cb = CircuitBreaker(failure_threshold=1)

        async def fail_func():
            raise ValueError("Test error")

        # Trigger circuit open
        with pytest.raises(ValueError):
            await cb.call(fail_func)

        assert cb.state == CircuitState.OPEN

        # Subsequent call should be rejected
        with pytest.raises(CircuitBreakerOpenError):
            await cb.call(fail_func)

    @pytest.mark.asyncio
    async def test_half_open_state(self):
        """Test circuit transitions to half-open after timeout"""
        cb = CircuitBreaker(failure_threshold=1, timeout=0.1)

        async def fail_func():
            raise ValueError("Test error")

        # Open the circuit
        with pytest.raises(ValueError):
            await cb.call(fail_func)

        assert cb.state == CircuitState.OPEN

        # Wait for timeout
        await asyncio.sleep(0.15)

        async def success_func():
            return "success"

        # Should transition to half-open
        result = await cb.call(success_func)
        assert result == "success"
        assert cb.state == CircuitState.HALF_OPEN

    @pytest.mark.asyncio
    async def test_circuit_closes_after_success_threshold(self):
        """Test circuit closes after success threshold in half-open state"""
        cb = CircuitBreaker(failure_threshold=1, timeout=0.1, success_threshold=2)

        async def fail_func():
            raise ValueError("Test error")

        # Open the circuit
        with pytest.raises(ValueError):
            await cb.call(fail_func)

        await asyncio.sleep(0.15)

        async def success_func():
            return "success"

        # First success
        await cb.call(success_func)
        assert cb.state == CircuitState.HALF_OPEN

        # Second success should close circuit
        await cb.call(success_func)
        assert cb.state == CircuitState.CLOSED

    @pytest.mark.asyncio
    async def test_half_open_reopens_on_failure(self):
        """Test circuit reopens on failure in half-open state"""
        cb = CircuitBreaker(failure_threshold=1, timeout=0.1)

        async def fail_func():
            raise ValueError("Test error")

        # Open the circuit
        with pytest.raises(ValueError):
            await cb.call(fail_func)

        await asyncio.sleep(0.15)

        # Trigger half-open
        with pytest.raises(ValueError):
            await cb.call(fail_func)

        assert cb.state == CircuitState.OPEN

    def test_reset(self):
        """Test manual reset"""
        cb = CircuitBreaker()
        cb.failure_count = 5
        cb.state = CircuitState.OPEN

        cb.reset()

        assert cb.state == CircuitState.CLOSED
        assert cb.failure_count == 0

    def test_get_state(self):
        """Test get_state returns circuit breaker information"""
        cb = CircuitBreaker(failure_threshold=5, timeout=60)
        cb.failure_count = 2

        state = cb.get_state()

        assert state["state"] == CircuitState.CLOSED.value
        assert state["failure_count"] == 2
        assert state["config"]["failure_threshold"] == 5
        assert state["config"]["timeout"] == 60

    @pytest.mark.asyncio
    async def test_sync_function_call(self):
        """Test circuit breaker with synchronous function"""
        cb = CircuitBreaker()

        def sync_func():
            return "sync success"

        result = await cb.call(sync_func)
        assert result == "sync success"

    @pytest.mark.asyncio
    async def test_failure_count_resets_on_success(self):
        """Test failure count resets after successful call"""
        cb = CircuitBreaker()

        async def fail_func():
            raise ValueError("Test error")

        async def success_func():
            return "success"

        # Accumulate some failures
        for _ in range(2):
            with pytest.raises(ValueError):
                await cb.call(fail_func)

        assert cb.failure_count == 2

        # Successful call should reset count
        await cb.call(success_func)
        assert cb.failure_count == 0
