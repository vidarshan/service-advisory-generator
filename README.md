# Service Advisory Generator

A web app that helps an IT department announce outages and maintenance ("service alerts" and "advisories"): fill in a form, get a
correctly formatted Word document, send it through a review process, and notify the right people.

> Built during a co-op work term for a college IT department. This public version is **genericized**: the organization is
> fictional ("College") and no internal systems, URLs, people or data are included.

| Advisories dashboard | Advisory detail | Simulated inbox |
|---|---|---|
| ![Dashboard](docs/dashboard.jpg) | ![Detail](docs/advisory-detail.jpg) | ![Inbox](docs/inbox.jpg) |

**Guided tour** (starts on first visit, reopen from the *Guide* menu):

![Guided tour](docs/guided-tour.jpg)

## The problem
Issuing a service alert used to be manual: copy a Word template, fill it in by hand, email it around for review, and chase
people for approval. It was slow and easy to get wrong.

## The original project (co-op)
The co-op project automated the **first half** of that process:

- A web form (React) for writing employee and student announcements, with a rich-text editor and date/time pickers
- Pre-made templates for common alerts (Wi-Fi maintenance, power outage, and so on)
- A backend (FastAPI + `python-docx`) that fills the Word template and returns the finished `.docx`
- A file-naming convention that encodes the advisory's type, audience, approval path and review period

After the document was generated, the author still uploaded it by hand to the organization's document library, where a
workflow built by the IT team (outside this codebase) handled the review and email notifications.

## What was added afterwards
The review workflow lived in a private system that can't be shared. To make the whole process demonstrable, it was
**rebuilt from scratch inside this repo** and the project was prepared for public sharing:

| Area | What was added |
|---|---|
| **Review workflow** | Upload a document, required teams review it, the author does a final check, then approves or rejects. Every step is recorded in an activity timeline, and each revised document is kept as a version. |
| **Notifications** | Emails for: workflow started, review requested, overdue reminder, final check, decision. They appear in an in-app **Inbox** (or in a real mail catcher if you want). |
| **New screens** | Dashboard of all advisories, advisory detail page, inbox, and a demo "persona" switcher (Author, Service Desk, and so on) in place of real login. |
| **Hosting** | Docker image, Fly.io config, and protections for a public demo: rate limiting, upload checks, size caps, nightly data reset. |
| **Quality** | Automated tests (backend and frontend) and a CI pipeline. |
| **Privacy clean-up** | Removed all organization-specific names, links, logos and document metadata, and started a clean git history. |

## How the workflow works
```mermaid
flowchart LR
  A[Author submits document] --> B[Teams review in parallel]
  B -->|all teams done| C[Author's final check]
  C --> D[Approved]
  C --> E[Rejected]
  D --> F[Distribution lists notified]
```
Service Desk and Information Security always review; Communications joins when the notice is also for students.
If the author chooses to skip approval, the advisory goes straight to the final check.

## What is real and what is simulated
- **Real:** form, templates, Word generation, review logic, notifications, tests.
- **Simulated:** the original document library and email system are replaced by a small SQLite database and the in-app Inbox.
- **Not included:** real authentication. The persona switcher is a stand-in for the organization's single sign-on.

## Try it
You need Python 3.12+ and Node 20+.
```bash
# backend (from the repo root)
pip install -r backend/requirements.txt
ENV=development python3 -m uvicorn backend.main:app --reload
python3 -m backend.seed                  # adds 5 sample advisories

# frontend (new terminal)
cd frontend && cp .env.example .env && npm install --legacy-peer-deps && npm run dev
```
Open http://localhost:5173/servicealerts/. A short **guided tour** starts on your first visit; reopen it any time from the
**Guide** menu in the header, where you can also **run the whole scenario automatically** (an advisory moves through every
step while you watch) or **reset the demo data**. To try it by hand: click **New advisory**, fill in a title and description, turn off the
date section, choose **Submit for Review**, then switch persona to **IT Service Desk** and complete the review.

More detail (configuration, tests, Docker and hosting, project layout) is in [docs/development.md](docs/development.md).

## Built with
React, Vite, Mantine, TipTap, React Router · Python, FastAPI, python-docx, SQLite · pytest, Vitest, GitHub Actions, Docker
