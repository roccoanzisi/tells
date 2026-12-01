import json
from datetime import date
from decimal import Decimal

import pytest

from expense_csv_parser import Expense, ExpenseCSVError, main, parse_expenses, summarize_expenses


def write_csv(tmp_path, text):
    path = tmp_path / 'expenses.csv'
    path.write_text(text, encoding='utf-8')
    return path


def test_parse_bom_quotes_whitespace_and_refunds(tmp_path):
    path = write_csv(tmp_path, '\ufeffdate, category,amount,description\n'
                     '2026-01-03, Comida ,12.30,"Café, pan"\n'
                     '2026-01-04,Comida,-2.10,Devolución\n')
    expenses = parse_expenses(path)
    assert expenses == [Expense(date(2026, 1, 3), 'Comida', Decimal('12.30'), 'Café, pan'),
                        Expense(date(2026, 1, 4), 'Comida', Decimal('-2.10'), 'Devolución')]
    assert summarize_expenses(expenses).total == Decimal('10.20')


def test_exact_totals_and_categories_from_generator():
    expenses = (Expense(date(2026, 1, 1), category, Decimal(amount))
                for category, amount in [('Viajes', '0.10'), ('Comida', '0.20'),
                                         ('Viajes', '-0.03')])
    result = summarize_expenses(expenses)
    assert result.count == 3
    assert result.total == Decimal('0.27')
    assert result.by_category == {'Comida': Decimal('0.20'), 'Viajes': Decimal('0.07')}
    assert list(result.by_category) == ['Comida', 'Viajes']


def test_totals_do_not_round_at_default_decimal_precision():
    values = ['999999999999999999999999999999.99', '0.02',
              '-999999999999999999999999999999.99']
    result = summarize_expenses(Expense(date.today(), 'A', Decimal(value)) for value in values)
    assert result.total == Decimal('0.02')
    assert result.by_category['A'] == Decimal('0.02')


def test_header_only_is_valid(tmp_path):
    result = summarize_expenses(parse_expenses(write_csv(tmp_path, 'date,category,amount\n')))
    assert result.count == 0
    assert result.total == 0
    assert result.by_category == {}


@pytest.mark.parametrize('text', ['', 'date,amount\n', 'date,category,amount,amount\n',
                                  'date,category,amount,\n'])
def test_invalid_headers(tmp_path, text):
    with pytest.raises(ExpenseCSVError):
        parse_expenses(write_csv(tmp_path, text))


@pytest.mark.parametrize('row', [
    '2026-02-30,Food,2', '20260101,Food,2', '2026-01-01, ,2',
    '2026-01-01,Food,NaN', '2026-01-01,Food,Infinity',
    '2026-01-01,Food,1_000', '2026-01-01,Food,1e3',
    '2026-01-01,Food,', '2026-01-01,Food', '2026-01-01,Food,2,extra',
])
def test_bad_row_has_line_number(tmp_path, row):
    path = write_csv(tmp_path, 'date,category,amount\n' + row + '\n')
    with pytest.raises(ExpenseCSVError, match='Línea 2:'):
        parse_expenses(path)


def test_malformed_quoted_csv(tmp_path):
    path = write_csv(tmp_path, 'date,category,amount\n2026-01-01,"Food,2\n')
    with pytest.raises(ExpenseCSVError, match='CSV inválido'):
        parse_expenses(path)


def test_extra_named_column_and_blank_lines(tmp_path):
    path = write_csv(tmp_path, 'date,category,amount,reference\n\n2026-01-01,A,2,abc\n')
    assert parse_expenses(path)[0].description == ''


def test_non_finite_programmatic_expense():
    with pytest.raises(ValueError, match='finitos'):
        summarize_expenses([Expense(date.today(), 'A', Decimal('NaN'))])


def test_cli_json(tmp_path, capsys):
    path = write_csv(tmp_path, 'date,category,amount\n2026-01-01,Café,1.10\n')
    assert main([str(path)]) == 0
    assert json.loads(capsys.readouterr().out) == {
        'count': 1, 'total': '1.10', 'by_category': {'Café': '1.10'}}


def test_cli_missing_file(tmp_path, capsys):
    with pytest.raises(SystemExit) as exc:
        main([str(tmp_path / 'missing.csv')])
    assert exc.value.code == 1
    assert 'Error:' in capsys.readouterr().err


def test_cli_unknown_encoding(tmp_path, capsys):
    path = write_csv(tmp_path, 'date,category,amount\n')
    with pytest.raises(SystemExit) as exc:
        main([str(path), '--encoding', 'nonexistent-encoding'])
    assert exc.value.code == 1
    assert 'Error:' in capsys.readouterr().err
