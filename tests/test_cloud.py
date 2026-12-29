import unittest
from cloud_ledger import Ledger
from fastapi import HTTPException
from topics import TopicIndex


class ContractTests(unittest.TestCase):
    def test_replay_and_tampering(self):
        events = []
        ledger = Ledger(events)
        ledger.execute("reserve", "case/1", 5000, destination="family@demo")
        ledger.execute("pay", "case/1", 5000, "confirmed")
        restored = Ledger(events)
        self.assertEqual(restored.execute("balance")["budget"], 495000)
        self.assertTrue(
            restored.execute("verify", "case/1", 5000, "confirmed")["valid"]
        )
        self.assertFalse(restored.execute("verify", "case/1", 5000, "edited")["valid"])
        self.assertFalse(
            restored.execute("verify", "case/1", 1000, "confirmed")["valid"]
        )

    def test_double_reservation_and_overspending(self):
        ledger = Ledger([])
        ledger.execute("reserve", "case/1", 3000, destination="family@demo")
        for key, amount in [("case/1", 3000), ("case/2", 500000)]:
            with self.assertRaises(HTTPException):
                ledger.execute("reserve", key, amount, destination="family@demo")
        self.assertEqual(ledger.execute("balance")["budget"], 497000)

    def test_bilingual_routing(self):
        index = TopicIndex({"Farm": "crop खेत फसल", "Shop": "shop दुकान"})
        self.assertEqual(index.classify("मेरी फसल"), "Farm")
        self.assertEqual(index.classify("Shop"), "Shop")
        self.assertEqual(index.classify(""), "General")
