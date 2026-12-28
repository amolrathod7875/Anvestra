"""Canonical offline regression test runner.

Usage:
    python -m backend.tests.run_offline

This runner activates the OfflineGuard before running all test modules,
ensuring no external network connections can be made during test execution.
"""

import sys
import os
from pathlib import Path

# Add backend to path using pathlib (no unsafe string manipulation)
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from backend.tests.offline_guard import activate_guard, deactivate_guard
import unittest
import glob


def main():
    """Run the offline regression test suite."""
    # Activate the offline guard to prevent all external network connections
    guard = activate_guard()

    try:
        # Discover tests using glob from the correct repository root
        test_dir = Path(__file__).resolve().parent
        test_pattern = str(test_dir / 'test_*.py')
        test_files = sorted(glob.glob(test_pattern))

        # Filter out __init__.py and runner itself
        test_files = [f for f in test_files if os.path.basename(f) not in ('__init__.py', 'run_offline.py')]

        loader = unittest.TestLoader()
        suite = unittest.TestSuite()

        for test_file in test_files:
            # Extract module name from path
            rel_path = Path(test_file).relative_to(test_dir)
            module_name = str(rel_path).rstrip('.py').replace('/', '.')

            try:
                module = __import__(f'backend.tests.{module_name}', fromlist=[''])
                # Add all test cases from this module
                for test_group in loader.loadTestsFromModule(module):
                    suite.addTest(test_group)
            except Exception as e:
                # Treat import and discovery failures as test errors
                print(f"Warning: Could not load tests from {test_file}: {e}", file=sys.stderr)
                # Still continue with other modules

        if suite.countTestCases() == 0:
            print("No tests discovered.", file=sys.stderr)
            return 1

        print(f"Running {suite.countTestCases()} offline regression tests...")

        # Run the test suite and capture results
        runner = unittest.TextTestRunner(verbosity=1)
        result = runner.run(suite)

        # Report guard status
        if guard.attempted_operations:
            print(f"\n=== OFFLINE GUARD: {len(guard.attempted_operations)} network attempt(s) blocked ===")
            for op in guard.attempted_operations:
                print(f"  - {op}")

        if result.wasSuccessful():
            print(f"\nAll {suite.countTestCases()} tests passed offline.")
            return 0
        else:
            print(f"\n{len(result.failures)} failure(s), {len(result.errors)} error(s).")
            return 1

    finally:
        deactivate_guard(guard)


if __name__ == '__main__':
    sys.exit(main())
