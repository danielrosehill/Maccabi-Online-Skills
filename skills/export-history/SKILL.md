---
name: export-history
description: 'Export a member''s full medical history from Maccabi Online as far back as the portal allows: visit summaries, lab results (values + flags), vaccinations, the complete medication purchase history, the assigned doctor, and the PDFs. Read only. Use for "export my Maccabi history", "pull all my visits and results", "get everything out of Maccabi", "full medication history".'
license: MIT
compatibility: Claude Code with Claude in Chrome and the member's own signed-in Maccabi Online session. Long run (~15 min of browsing, more with PDFs); see reference/session.md. Observed 2026-12-06.
---

# Export the full history

Run `reference/preflight.md` first, and before **every** section check the patient switcher. The header button reads
`הצג פרטים של`, and the current member's option says `מוצג כעת`. Output folder and memory/notes destination: the caller decides (a private overlay
skill usually wraps this one). Read only: never submit a form (the legacy pages include "send by email" and
"order medical file" forms).

## Before starting

- **Session:** install the keep-alive userscript (`reference/session.md`, via `userscript-development:install-userscript`).
  A redirect to `mac.maccabi4u.co.il/login` means stop and ask the member to sign in.
- **Downloads:** ask the member to allow *Automatic downloads* for `online.maccabi4u.co.il` (Chrome → Site settings).
  Without it, Chrome saves only the first scripted download and silently blocks the rest. Find out where Chrome saves
  downloads (it may be `~/Desktop`, not `~/Downloads`) and move the files from there.

## Sections and how far back they go (2026-12-06)

| Section | Route | Reaches back | Notes |
|---|---|---|---|
| Visit summaries | `/sonline/appointmentOrder/VisitSummary/Lobby/` | **1 year** (portal limit) | Cards `div[role=link][class*=TimeLineItem]` → `/VisitSummary/?v=<id>&f=visitsWithSummary`. Expand the `תרופות ומרשמים` and `הפניות` toggles (`aria-expanded`) before reading. PDF: `[aria-label*="PDF"]`. Back: `חזרה לרשימה` |
| Past visits | `/sonline/appointmentOrder/PastVisits/Lobby/` | 1 year | Includes visits with no summary (e.g. nurse) |
| Test results | `/sonline/testsResults/TestsResults/lobby/?quickAction=1` | as far back as the portal keeps them (2021 seen) | Lab page rows `[data-testid=LabResultRow]`: name `[class*=__bold500___]`, value `[class*=Scala-module__result___]`, range `__minvalue___`/`__maxvalue___`, unit `__unit___`. **The flag is class `outsidemax`/`outsidemin`** on the result. Imaging/ECG/echo/genetics are PDF-only (`לצפייה`) |
| Vaccinations | `/sonline/medicalfile/Vaccinations/Lobby/` (H1 `החיסונים שלי`) | no limit seen (2015) | Booklet PDF |
| Medications (new) | `/sonline/medicalfile/medications/MedicationsHistory/?purchased=true` | 2 years, misses fills | Use the legacy page instead |
| **Medications (legacy, full)** | `/online/medicalfile/patientdrugs/` | from 2015 | ASP.NET: set `#fromDate` (dd/mm/yyyy) **and** hidden `#fromDateIso` (yyyy-mm-dd, the one that counts), call `PurchasedDrugs.SearchByDate()`, then `getGridTableAll()` to drop paging. Columns: date, product, prescriber, units, pharmacy, price, member price |
| My doctor | `/sonline/MedicalFile/MyDoctor/` | n/a | Clinic, phones, hours |
| Hospital/ER summaries | `/online/medicalfile/mailingsfromhospitals/` | not yet explored | |

Lists are **lazy-loaded** (`[role=list]` of `[role=listitem]`, class `LazyLoading`): scroll the last item into view until the
count stops growing. Test cards are nested twice, so de-duplicate. Main content is `div#mainSection[role=main]`.

## PDFs

The PDF links call `window.open('/sonline/AppointmentOrderAPI/webapi/mac/v1/members/0/<member>/pdf?path=<token>')`. The URL is
same-origin and cookie-authenticated, so `fetch(url,{credentials:'include'})` from the page returns the PDF. Save it with an
anchor + `download` attribute (needs automatic downloads allowed). The portal's `*API/webapi` JSON endpoints return 401
without the app's bearer header, so read the DOM instead. PDFs contain the member ID in the body; keep IDs out of file names and notes.

## Not reachable without a request

Diagnoses aren't in visit summaries. The only route is the legacy `/online/medicalfile/summary/` → "הזמנת תיק רפואי"
(ordering the medical file from 2020-07, without sensitive sections). That is a **write**: it needs the member's explicit yes (`reference/write-actions.md`).

## Output

Per section: a Markdown table (newest first) and the PDFs (`YYYY-MM-DD - <Type> - <clinician> (<what>).pdf`). Lab values go to a CSV:
`date,test,value,units,ref_low,ref_high,flag,lab,source_file`. Report counts, date ranges, and what each limit cut off.
