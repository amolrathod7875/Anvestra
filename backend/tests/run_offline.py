"""Canonical offline regression test runner.

Usage:
    python -m backend.tests.run_offline

This runner activates the OfflineGuard before running all test modules,
ensuring no external network connections can be made during test execution.
"""

import sys
import os

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

from backend.tests.offline_guard import activate_guard, deactivate_guard


def main():
    """Run the offline regression test suite."""
    # Activate the offline guard to prevent all external network connections
    guard = activate_guard()

    try:
        # Discover and run all test files
        import unittest
        import glob

        test_dir = os.path.join(os.path.dirname(__file__), '..', 'backend', 'tests')
        test_pattern = os.path.join(test_dir, 'test_*.py')
        test_files = sorted(glob.glob(test_pattern))

        # Filter out __init__.py and runner itself
        test_files = [f for f in test_files if os.path.basename(f) not in ('__init__.py', 'run_offline.py')]

        loader = unittest.TestLoader()
        suite = unittest.TestSuite()

        for test_file in test_files:
            # Extract module name from path
            rel_path = os.path.relpath(test_file, test_dir)
            module_name = rel_path.replace(os.sep, '.').rstrip('.py')

            try:
                module = __import__(f'backend.tests.{module_name}', fromlist=[''])
                # Add all test cases from this module
                for test_group in loader.loadTestsFromModule(module):
                    suite.addTest(test_group)
            except Exception as e:
                print(f"Warning: Could not load tests from {test_file}: {e}")
                continue

        if suite.countTestCases() == 0:
            print("No tests found. Check test file locations.")
            return 1

        print(f"Running {suite.countTestCases()} offline regression tests...")
        runner = unittest.TextTestRunner(verbosity=2)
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
