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
