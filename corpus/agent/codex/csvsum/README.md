Run with Python 3.9 or newer; no dependencies are required:

```sh
python monthly_spending.py transactions.csv
```

Input CSV must have `date,description,amount` headers (any column order).
Use ISO dates (`YYYY-MM-DD`) and decimal amounts with at most two decimal
places, without currency symbols or thousands separators. Quote descriptions
containing commas. All amounts should use the same currency.

```csv
date,description,amount
2025-01-01,Groceries,-42.30
2025-01-02,Salary,2000.00
2025-01-03,Coffee,-3.50
```

Output:

```csv
month,total_spending
2025-01,45.80
```

Negative amounts count as spending and are reported as positive totals.
Positive amounts, including refunds, are excluded. Months containing only
income show `0.00`. Months without transactions are omitted. Results are
sorted by year and month. Invalid input reports an error to stderr and exits
with status 1 without printing partial totals.

Run tests:

```sh
python -m unittest -v
```
