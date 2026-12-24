import unittest
import engine as e


class Validation(unittest.TestCase):
    def test_limit(self):
        self.assertEqual(e.sweep([[10, 2], [11, 1]], 4, 10), (2, 10))
        self.assertEqual(e.sweep([[10, 2]], 1, 9), (0, None))
        with self.assertRaises(ValueError):
            e.sweep([], 0)

    def test_book(self):
        self.assertEqual(e.sweep([[10, 2], [13, 1]], 4), (3, 11))
        self.assertLess(e.sweep(e.tape(1)[0]["ask"], 100)[0], 100)

    def test_deadline_cost(self):
        self.assertEqual(e.shortfall(1, 10, 5, 101, 100, 103), 200)
        self.assertEqual(e.shortfall(-1, 10, 5, 99, 100, 97), 200)
        self.assertEqual(e.shortfall(1, 10, 0, 0, 100, 98), -200)
        with self.assertRaises(ValueError):
            e.shortfall(1, 10, 11, 99, 100, 100)

    def test_extension(self):
        books = [[[100, 10]]] * 4
        self.assertEqual(e.schedule(books, 40, 0), [10, 0, 0, 0])
        self.assertEqual(e.schedule(books, 40, 0.5), [10, 5, 5, 5])
        self.assertEqual(e.schedule(books, 40, 1), [10] * 4)
