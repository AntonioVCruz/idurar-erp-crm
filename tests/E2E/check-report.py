"""Fail CI if testRigor does not report a complete passing smoke run."""

import sys
import xml.etree.ElementTree as ET


def verify_report(report_path, suite_id):
    report = ET.parse(report_path).getroot()
    suites = list(report.iter("testsuite"))
    if len(suites) != 1:
        raise SystemExit("Expected a single smoke suite in the JUnit report.")

    suite = suites[0]
    properties = suite.findall("./properties/properties")
    metadata = {prop.get("name"): prop.get("value") for prop in properties}
    if metadata.get("testSuiteId") != suite_id or not metadata.get("taskId"):
        raise SystemExit("The JUnit report must identify the configured suite and task.")

    cases = suite.findall("testcase")
    if suite.get("tests") != "3" or len(cases) != 3:
        raise SystemExit("Expected exactly three smoke cases in the JUnit report.")
    if any(suite.get(field, "0") != "0" for field in ("failures", "errors", "skipped")):
        raise SystemExit("The JUnit report contains failures, errors or skips.")
    for case in cases:
        if case.get("status") != "success" or any(
            result.tag in {"failure", "error", "skipped"} for result in case
        ):
            raise SystemExit("Every smoke case must have a passing result.")

    print(f"Three smoke cases passed in task {metadata['taskId']}.")


if __name__ == "__main__":
    verify_report(*sys.argv[1:])
