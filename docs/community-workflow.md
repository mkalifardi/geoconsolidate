# Community feedback workflow

## Google Form
The [public responder link](https://docs.google.com/forms/d/e/1FAIpQLSd5Ks-ivQy-ykoz2Nkq74qACBIatBjNIwyQ0GKEnK9FL1Winw/viewform) is configured in the application. The form has already been created; do not rerun the setup script unless creating a replacement. Keep its edit URL and response spreadsheet private.

### Setup reference
Open script.google.com, create a new project, paste scripts/create-feedback-form.gs and run createGeoConsolidateFeedback once. Approve Forms and Sheets permissions. Use the execution log to open the form and private response spreadsheet. Publish the form with responder access set to anyone with the link. Keep sign-in requirements, file upload and response summaries disabled. Test in an incognito window. Do not publish the response spreadsheet. Review and sanitize feedback before manually creating a GitHub issue; only publish with permission. Record the issue URL in Triage.

## GitHub Projects
Create a user project named GeoConsolidate Development using Board layout, link the repository, and set the Status values: Backlog, Under review, In progress, Testing, Done. Add Priority (P0 critical, P1 high, P2 normal, P3 low) and Target version fields. Enable auto-add for repo:mkalifardi/geoconsolidate is:issue if available. New issues go to Backlog; review engineering-critical issues first. Link commits and pull requests, record test results, and close with a reason.

## Screenshots
Run the Capture beta screenshots workflow and download the geoconsolidate-beta-screenshots artifact. It renders the checked-out app with Chromium and synthetic data only. These are screenshots of the repository version, not a live Pages deployment check. Inspect the images before publication.
