export const config = {
  "id": "nesto",
  "name": "Nesto",
  "accent": "#72e3b1",
  "description": "A personal finance workspace for tracking cash flow and savings in rupees.",
  "listTitle": "Transactions",
  "action": "Add transaction",
  "titleField": "name",
  "fields": [
    {
      "key": "name",
      "label": "Description"
    },
    {
      "key": "amount",
      "label": "Amount (₹)",
      "type": "number"
    },
    {
      "key": "type",
      "label": "Type",
      "options": [
        "Expense",
        "Income",
        "Savings"
      ]
    },
    {
      "key": "bucket",
      "label": "Bucket",
      "options": [
        "Essentials",
        "Lifestyle",
        "Salary",
        "Goals"
      ]
    }
  ],
  "seed": [
    {
      "name": "Monthly salary",
      "amount": 48000,
      "type": "Income",
      "bucket": "Salary"
    },
    {
      "name": "Rent",
      "amount": 12000,
      "type": "Expense",
      "bucket": "Essentials"
    },
    {
      "name": "Emergency fund",
      "amount": 6000,
      "type": "Savings",
      "bucket": "Goals"
    }
  ],
  "metrics": [
    {
      "label": "Income ₹",
      "sumMatch": [
        "amount",
        "type",
        "Income"
      ],
      "prefix": "₹"
    },
    {
      "label": "Expenses ₹",
      "sumMatch": [
        "amount",
        "type",
        "Expense"
      ],
      "prefix": "₹"
    },
    {
      "label": "Saved ₹",
      "sumMatch": [
        "amount",
        "type",
        "Savings"
      ],
      "prefix": "₹"
    }
  ]
};
