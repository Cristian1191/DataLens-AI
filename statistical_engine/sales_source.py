"""Read a server-selected sales source. All money fields are integer cents."""
import csv
import json
import os
import re
import sys
from itertools import islice
from pathlib import Path

FIELDS = ("month", "product", "region", "revenue", "cost")
LIMIT = 10000

def validate(rows):
    output = []
    for row in islice(rows, LIMIT + 1):
        if len(output) >= LIMIT:
            raise ValueError("row limit")
        month, product, region, revenue, cost = (row[k] for k in FIELDS)
        if not isinstance(month, str) or not re.fullmatch(r"2026-(0[1-9]|1[0-2])", month):
            raise ValueError("month")
        if not all(isinstance(label, str) and 0 < len(label.strip()) <= 80 for label in (product, region)):
            raise ValueError("dimension")
        if not all(re.fullmatch(r"[0-9]{1,10}", str(value)) for value in (revenue, cost)):
            raise ValueError("money")
        output.append(dict(zip(FIELDS, (month, product.strip(), region.strip(), int(revenue), int(cost)))))
    if not output:
        raise ValueError("no rows")
    return output

def load():
    source = os.environ["DATALENS_SOURCE"]
    if source == "sqlserver":
        import pyodbc
        with pyodbc.connect(os.environ["DATALENS_SQL_CONNECTION"], timeout=5, readonly=True) as db:
            db.timeout = 8
            cursor = db.execute("SELECT TOP (10001) [month], product, region, revenue, cost FROM dbo.DataLensSales")
            return validate(dict(zip(FIELDS, row)) for row in cursor)
    path = Path(os.environ["DATALENS_DATA_FILE"])
    if path.stat().st_size > 2_000_000:
        raise ValueError("file size")
    if source == "csv" and path.suffix.lower() == ".csv":
        with path.open(encoding="utf-8-sig", newline="") as stream:
            return validate(csv.DictReader(stream))
    if source == "excel" and path.suffix.lower() == ".xlsx":
        from zipfile import ZipFile
        with ZipFile(path) as archive:
            if sum(x.file_size for x in archive.infolist()) > 12_000_000:
                raise ValueError("archive size")
        from openpyxl import load_workbook
        book = load_workbook(path, read_only=True, data_only=True, keep_links=False)
        try:
            rows = book.active.values
            names = next(rows)
            return validate(dict(zip(names, row)) for row in rows)
        finally:
            book.close()
    raise ValueError("unknown source")

if __name__ == "__main__":
    try:
        print(json.dumps(load(), ensure_ascii=True))
    except Exception:
        sys.exit(1)
