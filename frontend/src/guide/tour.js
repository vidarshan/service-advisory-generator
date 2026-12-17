import { driver } from "driver.js";
import api from "../api";
import { waitFor } from "./wait";

export const TOUR_SEEN_KEY = "tourSeen";

/*
 * Spotlight tour across the app. Steps that change page navigate first, wait for the next target,
 * then advance. A missing target falls back to a centered popover instead of breaking the tour.
 */
export async function runTour({ navigate, setPersona, demoEnabled, onEnd }) {
  // use a real advisory for the detail-page steps (prefer one that is still in review)
  let detailPath = "/advisories";
  try {
    const { data } = await api.get("/advisories");
    // best case: an advisory still waiting on the Service Desk, so the review panel is visible
    const target =
      data.find((a) => a.status === "IN_REVIEW" && a.pending_teams.includes("service_desk")) ||
      data.find((a) => a.status === "IN_REVIEW") ||
      data[0];
    if (target) detailPath = `/advisories/${target.id}`;
  } catch {
    /* tour still works without it */
  }

  navigate("/");
  await waitFor('[data-tour="form-card"]');

  let d;
  const goTo = (path, selector, before) => async () => {
    before?.();
    navigate(path);
    await waitFor(selector);
    d.moveNext();
  };

  d = driver({
    showProgress: true,
    allowClose: true,
    overlayOpacity: 0.6,
    stagePadding: 6,
    showButtons: ["next", "close"], // no "previous": steps may be on different pages
    nextBtnText: "Next",
    doneBtnText: "Finish",
    steps: [
      {
        popover: {
          title: "Welcome to the Service Advisory demo",
          description:
            "This app turns a form into a Word advisory and runs it through a review workflow. The form and Word generation are the original co-op project; the review workflow, dashboard, inbox and hosting were added afterwards. This takes about a minute.",
        },
      },
      {
        element: '[data-tour="form-card"]',
        popover: {
          title: "1. Compose an advisory",
          description:
            "Start from scratch or pick a pre-made template. The review period and the audience (employees and/or students) decide who must review it and how fast.",
          side: "bottom",
        },
      },
      {
        element: '[data-tour="submit"]',
        popover: {
          title: "2. Download or submit",
          description:
            "Download the generated Word file, or <b>Submit for Review</b> to send it into the workflow. (Fill in the required fields first.)",
          side: "top",
          onNextClick: goTo("/advisories", '[data-tour="advisories-table"]'),
        },
      },
      {
        element: '[data-tour="advisories-table"]',
        popover: {
          title: "3. Track every advisory",
          description:
            "Each row shows where an advisory is in the workflow. Hover a status for its meaning. A green <b>Needs your action</b> badge appears when it is your turn.",
          side: "top",
        },
      },
      {
        element: '[data-tour="persona"]',
        popover: {
          title: "4. Switch roles",
          description:
            "There is no login in this demo. Pick a persona to act as the author, a reviewing team, or to read a mailing list. I'll switch you to <b>IT Service Desk</b> next.",
          side: "bottom",
          onNextClick: goTo(detailPath, '[data-tour="detail-stepper"]', () => setPersona("service_desk")),
        },
      },
      {
        element: '[data-tour="detail-stepper"]',
        popover: {
          title: "5. The workflow",
          description: "Submitted, then team review, then the author's final check, then approved or rejected.",
          side: "bottom",
        },
      },
      {
        element: '[data-tour="detail-action"]',
        popover: {
          title: "6. Act as a reviewer",
          description:
            "As the Service Desk you can comment, optionally upload your edited copy, and mark the review complete. The author gets the decision panel instead. If you don't see it here, the advisory is not waiting on this team.",
          side: "right",
        },
      },
      {
        element: '[data-tour="detail-teams"]',
        popover: {
          title: "7. Parallel team reviews",
          description:
            "Service Desk and Information Security always review; Communications joins when students are the audience. When every team is done, the author is notified.",
          side: "right",
        },
      },
      {
        element: '[data-tour="detail-activity"]',
        popover: {
          title: "8. Full audit trail",
          description:
            "Every submission, review, upload and decision is recorded, and each revised document is kept as a new version.",
          side: "left",
          onNextClick: goTo("/inbox", '[data-tour="inbox-list"]'),
        },
      },
      {
        element: '[data-tour="inbox-list"]',
        popover: {
          title: "9. Notifications",
          description:
            "Every email the workflow sends lands here (simulated, nothing leaves the app): workflow started, review requested, reminders, final check and the decision.",
          side: "right",
        },
      },
      {
        element: '[data-tour="inbox-preview"]',
        popover: {
          title: "Open an email",
          description: "Switch persona to read another mailbox, including the all-employees and all-students lists.",
          side: "left",
        },
      },
      {
        element: '[data-tour="guide"]',
        popover: {
          title: "That's the tour",
          description: demoEnabled
            ? "Reopen it any time from <b>Guide</b>. You can also <b>run the whole scenario automatically</b> and watch an advisory move through every step, or <b>reset the demo data</b>."
            : "Reopen it any time from <b>Guide</b>.",
          side: "bottom",
        },
      },
    ],
    onDestroyed: () => {
      localStorage.setItem(TOUR_SEEN_KEY, "1");
      onEnd?.();
    },
  });

  d.drive();
  return d;
}
