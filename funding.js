// Funding notes describe the same period as the primary issuer report.
export const funding = {
  DAR: {
    title: "Cash alone fell short of the bond payment. Credit was available.",
    body: "Darling had $116 million in unrestricted cash against $500 million in notes due April 15, 2027. It also reported $1.12 billion of available revolving credit and compliance with its financial covenants.",
    issue:
      "The cash gap was $384 million before future operations or borrowing. The available line exceeded that gap, but drawing it would replace one debt with another. Management had yet to choose how to pay the notes.",
    watch:
      "Did Darling commit to a refinancing? Check whether the credit line is still available and whether the cost of replacement debt has changed.",
    figures: [
      ["Unrestricted cash", 116],
      ["Notes due April 2027", 500],
      ["Available credit", 1120],
    ],
    section: "Debt and working capital disclosures",
    next: {
      date: "Aug 7, 2026",
      title: "The refinancing decision was still open.",
      body: "The July 4 balance sheet still classified the notes as long term. Management tied that classification to sufficient access to its revolving credit facility. The April 2027 maturity remained in place.",
      url: "https://www.sec.gov/Archives/edgar/data/916540/000091654026000023/dar-20260704.htm",
      label: "Debt classification in the next 10-Q",
    },
  },
  AAL: {
    title: "Nearly a third of available liquidity was undrawn credit.",
    body: "American reported $11.28 billion in available liquidity. Cash and short-term investments made up $7.77 billion. A further $3.51 billion would have to come from credit facilities.",
    issue:
      "Some debt agreements include collateral requirements. A drop in collateral values can require extra assets or repayment, so the distinction between cash and borrowing capacity is important.",
    watch:
      "Check whether unrestricted balances and borrowing capacity are holding up while fuel bills and debt payments come due.",
    figures: [
      ["Cash and short-term investments", 7770],
      ["Undrawn facilities", 3510],
      ["Restricted cash and investments", 709],
    ],
    section: "Liquidity and capital resources",
    detail:
      "The company excludes the $709 million of restricted balances from the $11.28 billion available total.",
  },
  NKE: {
    title: "Reported liquid assets exceeded the next portion of long-term debt.",
    body: "Nike had $6.90 billion in cash and equivalents and $1.47 billion in short-term investments. The current portion of long-term debt was $2.00 billion. Nike reported no outstanding draws on its committed credit facilities.",
    issue:
      "Current liabilities totaled $11.41 billion, including the debt. Payroll, suppliers and other obligations also use cash. Inventory and collections influence the amount the company can actually spend.",
    watch:
      "Track operating cash and short-term investments alongside debt payments. Has Nike started borrowing under its facilities?",
    figures: [
      ["Cash and equivalents", 6903],
      ["Short-term investments", 1465],
      ["Current portion of long-term debt", 2000],
    ],
    section: "Balance sheet and capital resources",
  },
  NVDA: {
    title: "The balance sheet showed no short-term debt.",
    body: "NVIDIA reported $29.09 billion in cash and equivalents plus $24.42 billion in marketable debt securities. It also held $44.22 billion in marketable stocks. Those holdings can lose value in a selloff.",
    issue:
      "Cash and marketable debt securities together came to $53.51 billion. Total current liabilities were $54.36 billion. Those bills come due over time, and the business also collects receivables. A simple subtraction would miss both effects.",
    watch:
      "Check whether incoming customer payments and operating cash keep pace with commitments before assuming stock investments must be sold.",
    figures: [
      ["Cash and equivalents", 29089],
      ["Marketable debt securities", 24423],
      ["Marketable stocks", 44219],
    ],
    section: "Condensed consolidated balance sheets",
  },
  AAPL: {
    title: "Apple held $62.4 billion in cash and current marketable securities.",
    body: "The June balance sheet showed $39.54 billion in cash and equivalents, plus $22.86 billion in current marketable securities. Commercial paper and the current portion of term debt totaled $13.00 billion.",
    issue:
      "The debt figure leaves out suppliers and other obligations. Apple reported $149.33 billion in total current liabilities. Collections, supplier terms and ongoing cash generation belong in any funding assessment.",
    watch:
      "Compare the next debt repayments with operating cash and cash spent on buybacks. Check whether short-term borrowing increased.",
    figures: [
      ["Cash and equivalents", 39544],
      ["Current marketable securities", 22855],
      ["Commercial paper and current term debt", 13004],
    ],
    section: "Consolidated balance sheets",
  },
  TSLA: {
    title: "Cash and short-term investments totaled $43.52 billion.",
    body: "Tesla reported $15.22 billion of cash and equivalents, plus $28.31 billion of short-term investments. The current portion of debt and finance leases came to $1.42 billion.",
    issue:
      "Tesla had $35.43 billion in total current liabilities, including those debt and lease payments. Future spending on plants and equipment can also draw on the same cash.",
    watch:
      "How much operating cash remains after capital spending? Check whether liquid assets are falling as projects move forward.",
    figures: [
      ["Cash and equivalents", 15219],
      ["Short-term investments", 28305],
      ["Current debt and finance leases", 1418],
    ],
    section: "Consolidated balance sheets",
  },
};
