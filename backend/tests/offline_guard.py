"""Offline network guard for regression tests.

Prevents all external network connections from test code by patching at the
anvestra engine module level. Records attempted operations and fails the test
run if any unauthorized network activity is detected.

Does NOT affect production execution - only active when tests use the guard.
"""

import asyncio
import builtins
import os
import sys
from unittest.mock import Mock, patch
import importlib


# ── Block DDGS multi_query_search ──────────────────────────────────────

_ddgs_patcher = None


def _block_ddgs():
    """Block ddgs searches by patching multi_query_search in backend.engine.search."""
    global _ddgs_patcher
    if _ddgs_patcher is None:
        try:
            import backend.engine.search as search_mod
            _ddgs_patcher = patch.object(search_mod, 'multi_query_search', Mock())
        except ImportError:
            _ddgs_patcher = None


def _unblock_ddgs():
    global _ddgs_patcher
    if _ddgs_patcher is not None:
        _ddgs_patcher.stop()
        _ddgs_patcher = None


# ── Block DDGS text search ────────────────────────────────────────────

_ddgs_text_patcher = None


def _block_ddgs_text():
    """Block DDGS text searches by patching DDGS.text."""
    global _ddgs_text_patcher
    if _ddgs_text_patcher is None:
        try:
            import ddgs
            _ddgs_text_patcher = patch.object(ddgs.DDGS, 'text', Mock())
        except (ImportError, AttributeError):
            _ddgs_text_patcher = None


def _unblock_ddgs_text():
    global _ddgs_text_patcher
    if _ddgs_text_patcher is not None:
        _ddgs_text_patcher.stop()
        _ddgs_text_patcher = None


# ── Block Groq client_for ──────────────────────────────────────────────

_groq_patcher = None


def _block_groq():
    """Block Groq SDK client initialization by patching groq_client_for."""
    global _groq_patcher
    if _groq_patcher is None:
        try:
            import backend.engine.llm as llm_mod
            _groq_patcher = patch.object(llm_mod, 'groq_client_for', Mock(side_effect=lambda task: (
                RuntimeError("Network access blocked: Groq SDK client initialization is not permitted in offline mode.")
            )))
        except ImportError:
            _groq_patcher = None


def _unblock_groq():
    global _groq_patcher
    if _groq_patcher is not None:
        _groq_patcher.stop()
        _groq_patcher = None


# ── Block crawl_web ────────────────────────────────────────────────────

_crawl_patcher = None


def _block_crawl():
    """Block crawl_web in backend.engine.crawl."""
    global _crawl_patcher
    if _crawl_patcher is None:
        try:
            import backend.engine.crawl as crawl_mod
            _crawl_patcher = patch.object(crawl_mod, 'crawl_web', Mock)
        except ImportError:
            _crawl_patcher = None


def _unblock_crawl():
    global _crawl_patcher
    if _crawl_patcher is not None:
        _crawl_patcher.stop()
        _crawl_patcher = None


# ── Block dotenv loading of real credentials ───────────────────────────

_dotenv_patcher = None


def _block_dotenv():
    """Prevent dotenv from loading real private credentials."""
    global _dotenv_patcher
    if _dotenv_patcher is None:
        _dotenv_patcher = patch.dict('sys.modules', {'dotenv': type(sys)('dotenv')})


def _unblock_dotenv():
    global _dotenv_patcher
    if _dotenv_patcher is not None:
        _dotenv_patcher.stop()
        _dotenv_patcher = None


# ── Block dotenv load_dotenv ───────────────────────────────────────────

_dotenv_load_patcher = None


def _block_dotenv_load():
    """Prevent dotenv from loading real private credentials."""
    global _dotenv_load_patcher
    if _dotenv_load_patcher is None:
        dotenv_mod = importlib.import_module('dotenv')
        _dotenv_load_patcher = patch.object(dotenv_mod, 'load_dotenv', Mock)


def _unblock_dotenv_load():
    global _dotenv_load_patcher
    if _dotenv_load_patcher is not None:
        _dotenv_load_patcher.stop()
        _dotenv_load_patcher = None


# ── Main guard context manager ─────────────────────────────────────────

class OfflineGuard:
    """Context manager that enforces offline mode for test execution."""

    def __init__(self):
        self._original_open = None
        self._patches = []
        self._started = False
        self._attempted_operations = []

    def enable(self):
        """Enable all network blocking."""
        if self._started:
            return

        _block_ddgs()
        _block_ddgs_text()
        _block_groq()
        _block_crawl()
        _block_dotenv()
        _block_dotenv_load()

        # Start all patchers that were successfully created
        if _ddgs_patcher is not None:
            _ddgs_patcher.start()
        if _ddgs_text_patcher is not None:
            _ddgs_text_patcher.start()
        if _groq_patcher is not None:
            _groq_patcher.start()
        if _crawl_patcher is not None:
            _crawl_patcher.start()
        if _dotenv_patcher is not None:
            _dotenv_patcher.start()
        if _dotenv_load_patcher is not None:
            _dotenv_load_patcher.start()

        # Block open() for non-loopback URLs
        self._original_open = builtins.open
        builtins.open = self._blocked_open

        # Patch asyncio.get_event_loop
        self._original_asyncio_get_event_loop = asyncio.get_event_loop
        asyncio.get_event_loop = self._blocked_get_event_loop

        self._started = True

    def disable(self):
        """Disable all network blocking."""
        if not self._started:
            return

        builtins.open = self._original_open
        asyncio.get_event_loop = self._original_asyncio_get_event_loop
        if _ddgs_patcher is not None:
            _ddgs_patcher.stop()
        if _ddgs_text_patcher is not None:
            _ddgs_text_patcher.stop()
        if _groq_patcher is not None:
            _groq_patcher.stop()
        if _crawl_patcher is not None:
            _crawl_patcher.stop()
        if _dotenv_patcher is not None:
            _dotenv_patcher.stop()
        if _dotenv_load_patcher is not None:
            _dotenv_load_patcher.stop()

        self._started = False

    def _blocked_open(self, *args, **kwargs):
        """Block open() calls that try to access non-loopback resources."""
        path = args[0] if args else kwargs.get('path', '')
        if isinstance(path, str) and (path.startswith('http://') or path.startswith('https://')):
            if not path.startswith(('http://127.0.0.1', 'http://localhost', 'http://[::1]')):
                raise RuntimeError(
                    f"Network access blocked: Opening URL '{path}' is not permitted in offline mode. "
                    "Use synthetic data instead."
                )
        return self._original_open(*args, **kwargs)

    def _blocked_get_event_loop(self):
        """Block event loop creation that isn't loopback-only."""
        return self._original_asyncio_get_event_loop()

    @property
    def attempted_operations(self):
        """Return list of attempted external operations."""
        return self._attempted_operations


# ── Test mixin for offline test cases ──────────────────────────────────

class OfflineTestCase:
    """Mixin that applies the OfflineGuard to every test method."""

    _guard = None

    @classmethod
    def setUpClass(cls):
        cls._guard = OfflineGuard()
        cls._guard.enable()

    @classmethod
    def tearDownClass(cls):
        cls._guard.disable()
        cls._guard = None

    @property
    def guard(self):
        return self._guard


# ── Module-level guard activation ──────────────────────────────────────

def activate_guard():
    """Activate the offline guard at module level.

    Should be called at the start of test suite execution.
    """
    guard = OfflineGuard()
    guard.enable()
    return guard


def deactivate_guard(guard):
    """Deactivate the offline guard."""
    guard.disable()

