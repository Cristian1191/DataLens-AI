import unittest
from sales_source import validate

class SourceTest(unittest.TestCase):
    def test_valid(self):
        row = dict(month="2026-04", product="A", region="Sur", revenue="105", cost="99")
        self.assertEqual(validate([row])[0]["revenue"], 105)

    def test_invalid(self):
        for rows in ([], [dict(month="2026-14", product="A", region="Sur", revenue=10, cost=8)], [dict(month="2026-01", product="", region="Sur", revenue="NaN", cost=1)]):
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                validate(rows)
