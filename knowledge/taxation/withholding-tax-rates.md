---
topicId: MY-TAX-0025
title: "Withholding Tax Rates in Malaysia by Payment Type"
seoTitle: "Withholding Tax Rates Malaysia — Section, Rate, Form"
slug: "withholding-tax-rates"
category: "taxation"
subcategory: ["withholding-tax"]
summary: "Every Malaysian withholding tax rate in one table — payment type, ITA section, rate, form and remittance deadline."

tier: "4"
mode: "practical"
contentType: "data"
sensitivity: "none"

answer: "Malaysian withholding tax rates are set by Schedule 1 of the Income Tax Act 1967, not by the charging sections. Interest to a non-resident is 15 per cent, royalty 10 per cent, special classes of income under s.4A 10 per cent, paragraph 4(f) income 10 per cent, non-resident public entertainers 15 per cent, and non-resident contractors 10 per cent plus 3 per cent. Almost all of these must be remitted within one month of paying or crediting the payee."
keyTakeaways:
  - "The rate lives in Schedule 1, the obligation lives in the charging section — cite both"
  - "One month after paying or crediting is the standard remittance rule, and crediting can fall before payment"
  - "Section 107D is the exception — payment is due by the end of the following calendar month, not one month later"
  - "Section 107A carries two rates on the same payment: 10 per cent for the contractor, 3 per cent for its employees"
  - "A treaty rate is available only if you hold a certificate of residence from the payee's tax authority"
  - "Failure to withhold triggers a 10 per cent increase and disallowance of the underlying expense"
appliesTo: "Any Malaysian business, government body or resident person paying a non-resident, and any company paying resident agents, dealers or distributors."

faq:
  - q: "What is the standard withholding tax rate in Malaysia?"
    a: "There is no single standard rate. The rate depends on the class of income under Schedule 1 of the Income Tax Act 1967 — 15 per cent for interest, 10 per cent for royalty, 10 per cent for special classes of income under s.4A, and 10 per cent plus 3 per cent for non-resident contract payments. Treaty rates may reduce several of these."
  - q: "When must withholding tax be paid to LHDN?"
    a: "Within one month after paying or crediting the payee for ss.107A, 109, 109A, 109B and 109F. Section 107D is different — it is due not later than the end of the calendar month following the month of payment. If the due date falls on a weekend or public holiday, the next working day applies."
  - q: "Is withholding tax a final tax?"
    a: "For most non-resident income it is. LHDN treats withholding tax on interest, royalty, special classes of income, REIT distributions and paragraph 4(f) income as a final tax, so the non-resident has no further Malaysian filing obligation on that income. Section 107A is not final — it is an advance payment against the contractor's eventual assessment."
  - q: "Do I still withhold if the contract says the fee is net of tax?"
    a: "Yes. The obligation is on the payer regardless of what the contract says. Where the payer contractually bears the tax, LHDN confirmed in Public Ruling 10/2019 that from 5 December 2018 the s.109B tax is computed on the gross amount paid, with no regrossing — but the tax the payer bears is not deductible in its own accounts."

verificationNeeded:
  - "Form CP107D and its appendix CP107D(1) for the s.107D 2 per cent deduction could not be retrieved from any live hasil.gov.my path — the rate, threshold and remittance rule below come from the Act itself, not from the form"
  - "Treaty rates for specific countries are not reproduced here — check each agreement on the LHDN DTA page, as reduced rates vary by article and by country"

obligations:
  - what: "Remit withholding tax deducted from a payment to a non-resident"
    trigger: "event"
    direction: "after"
    event: "payment"
    withinDays: 30
    due: "within one month after paying or crediting the non-resident payee"
    authority: "LHDN"
    statute: "Income Tax Act 1967, ss.107A(1), 109(1), 109B(1), 109F(1)"
    consequence: "The unpaid amount is increased by 10 per cent and the expense is disallowed under s.39(1)(f), (i) or (j)"

lang: "en"
masterLanguage: "en"
translationStatus: "master"

status: "published"
aiAssisted: true
reviewer: null
reviewed: 2026-07-22
reviewDue: 2027-07-22
revision: 0
revisions:
  - revision: 0
    date: 2026-07-20
    change: "Approved and published."
    reviewer: null

updated: 2026-07-20
sources:
  - title: "Withholding Tax"
    url: "https://www.hasil.gov.my/en/perundangan/cukai-pegangan/"
    publisher: "LHDN"
  - title: "Income Tax Act 1967 (Act 53), reprint as at 21 May 2024 — Schedule 1 and ss.107A, 107D, 109, 109A, 109B, 109F"
    url: "https://www.hasil.gov.my/wp-content/uploads/20240521-akta-cukai-pendapatan-1967-akta-53.pdf"
    publisher: "LHDN"
    date: "2024-05-21"
  - title: "Public Ruling No. 10/2019 — Withholding Tax on Special Classes of Income"
    url: "https://www.hasil.gov.my/wp-content/uploads/PR_10_2019.pdf"
    publisher: "LHDN"
    date: "2019-12-10"
  - title: "Double Taxation Avoidance Agreement (DTA/DTAA)"
    url: "https://www.hasil.gov.my/en/antarabangsa/perjanjian-pengelakan-pencukaian-dua-kali-pppdk/"
    publisher: "LHDN"

entity: "Malaysian withholding tax rates"
relations:
  - { rel: "related-to", to: "income-tax-in-malaysia" }
  - { rel: "administered-by", to: "lhdn" }
  - { rel: "governs", to: "income-tax-act-1967" }
  - { rel: "explained-in", to: "withholding-tax-special-classes" }
related: ["income-tax-in-malaysia", "withholding-tax-special-classes", "withholding-tax-digital-services", "withholding-tax-non-compliance", "cp37-forms", "e-wht-electronic-withholding-tax"]
keywords: ["withholding tax rate Malaysia", "section 109B rate", "section 107A withholding tax", "CP37D", "withholding tax table Malaysia", "LHDN withholding tax"]
framework: data-reference
---

The rate you need is almost never in the section you are reading. Section 109B
tells you to withhold “at the rate applicable to such payments” and stops there —
the 10 per cent is in Part V of Schedule 1. Section 109 does the same. Get into
the habit of citing both, because an argument about rate is an argument about
Schedule 1.

## The full table

| Payment type | ITA section | Rate | Form | Remit by |
| --- | --- | --- | --- | --- |
| Contract payment to a non-resident contractor | s.107A, Sch 1 | 10% (contractor) + 3% (its employees) | CP37A | 1 month after paying or crediting |
| Payment to a resident agent, dealer or distributor | s.107D, Sch 1 | 2% | CP107D | End of the **following calendar month** |
| Interest to a non-resident | s.109, Sch 1 Pt II item 1 | 15% | CP37 | 1 month after paying or crediting |
| Royalty to a non-resident | s.109, Sch 1 Pt II item 2 | 10% | CP37 | 1 month after paying or crediting |
| Interest or royalty, small value | s.109, Sch 1 Pt II | 15% / 10% | CP37S | Half-yearly, 30 June or 31 December |
| Non-resident public entertainer | s.109A, Sch 1 Pt II item 3 | 15% | CP154 plus LHDN tax computation | 1 month after paying or crediting |
| Special classes of income under s.4A | s.109B, Sch 1 Pt V | 10% | CP37D | 1 month after paying or crediting |
| Special classes of income, small value | s.109B, Sch 1 Pt V | 10% | CP37DS | Half-yearly, 30 June or 31 December |
| Interest to a resident individual, paid by a bank or approved institution | s.109C, Sch 1 Pt VI | 5% | — | 1 month after paying or crediting |
| REIT or property trust distribution — non-resident company | s.109D, Sch 1 Pt X | 24% | CP37E | 1 month after paying or crediting |
| REIT or property trust distribution — foreign institutional investor | s.109D, Sch 1 Pt X | 10% | CP37E | 1 month after paying or crediting |
| REIT or property trust distribution — others, not a resident company | s.109D, Sch 1 Pt X | 10% | CP37E | 1 month after paying or crediting |
| Retail money market fund distribution to a non-individual unit holder | s.109DA, Sch 1 Pt XIX | 24% | CP37E(NR) / CP37E(R) | 1 month after paying or crediting |
| Family or takaful family fund distribution — non-resident company | s.109E, Sch 1 Pt XI | 25% | CP37E(T) | 1 month after paying or crediting |
| Family or takaful family fund distribution — others, not a resident company | s.109E, Sch 1 Pt XI | 8% | CP37E(T) | 1 month after paying or crediting |
| Paragraph 4(f) income to a non-resident | s.109F, Sch 1 Pt XIII | 10% | CP37F | 1 month after paying or crediting |
| Deferred annuity or PRS withdrawal before age 55 | s.109G, Sch 1 Pt XVI | 8% | CP37G | 1 month after paying or crediting |

## The three things this table hides

**“Paying or crediting” is not “paying”.** Public Ruling 10/2019 para 13.1
defines crediting as more than a journal entry or an accrual — the amount must be
available to or for the benefit of the payee. But a contra entry offsetting what
the non-resident owes you counts, and the clock starts on the contra date. A
company that never remits cash can still be a month late.

**Section 107D has a different clock.** Section 107D(1) requires payment “not
later than the end of the following calendar month”, not one month after. It also
only bites where the agent, dealer or distributor received more than RM100,000
from the payer in the immediately preceding basis year (s.107D(2)), and only where
that person is a resident individual (s.107D(6)).

**Treaty rates are conditional, not automatic.** LHDN requires written
confirmation from the payee's revenue authority verifying residence, retained for
compliance review. Public Ruling 10/2019 Example 16 applies a 5 per cent rate to a
Hong Kong service provider only once residence is confirmed. Without the
certificate you withhold at the domestic rate.

## Common mistakes

- **Quoting a rate without the Schedule.** “Section 109B is 10 per cent” is
  shorthand. The 10 per cent is Part V of Schedule 1, and Part V is what a treaty
  displaces.
- **Assuming the small-value forms are optional convenience.** CP37S and CP37DS
  have two cumulative conditions: the tax must not exceed RM500 per payment
  transaction, **and** small-value transactions must occur more than once in the
  relevant six-month window. A single RM400 payment in a half-year does not
  qualify for deferment.
- **Treating s.107A as a final tax.** It is not. Paragraph (a) is applied against
  the contractor's own assessment; paragraph (b), the 3 per cent, is refunded to
  the contractor under s.107A(3)(b) as the Director General sees fit.
- **Withholding on the gross where the payment is partly outside scope.** For
  s.4A(i) and (ii) income, only the portion attributable to services performed in
  Malaysia is taxable, apportioned on a fair and justifiable basis.

## What's next

The rate is the easy part. Two questions decide most real cases: whether the
payment is “derived from Malaysia” at all, and whether it is royalty under s.109
or a special class of income under s.109B. Read
[withholding-tax-special-classes](/en/taxation/withholding-tax-special-classes)
for the first and
[withholding-tax-digital-services](/en/taxation/withholding-tax-digital-services)
for the second.
